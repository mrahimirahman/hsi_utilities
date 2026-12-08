# HIS index coverage of every query

Status: static analysis done 2026-12-08; live `EXPLAIN` results pending (test DB unreachable from the dev
laptop at the time of writing; see "Live results" at the end).

The HIS fix design spec sets the rule: *every search must hit an indexed key … verify with `EXPLAIN`*,
because `document_detail` (3.4M rows), `document_detail_access` (4.4M) and `app_reservations` (838k)
cannot be scanned from a utility that shares the hospital's production database. This document maps every
statement in the SQL reference (one section per menu) to the index it needs, lists the predicates that can
never use an index as written, records the two fixes made in the app, and will hold the `EXPLAIN` output
from the test database.

How the live check runs: `deploy/smoke/IndexAudit.java` connects with the backend's env file, prints
`SHOW INDEX` and the row estimate for the 23 tables the app touches, then `EXPLAIN`s all 55 statements
with sample values. `EXPLAIN` never executes the statement, so the run is read-only.

```powershell
java -cp "$env:USERPROFILE\.m2\repository\mysql\mysql-connector-java\5.1.49\mysql-connector-java-5.1.49.jar" deploy\smoke\IndexAudit.java C:\path\to\hsi-utilities-backend.env > audit.txt
```

## 1. Index each HIS table must have

"Needed by" names the menu and step. The app account must not alter HIS tables; when the live check shows
an index missing, section 5 has the request text for the HIS DBA.

| Table | Column(s) the app filters or joins on | Needed by | Why it matters |
| --- | --- | --- | --- |
| `patients` | `patient_mrn` | every MRN search (Discharge, Death, all 9 fixes, DAMA join) | Entry point of every patient lookup; without it each search scans all patients. |
| `patients` | `patient_id` (PK), `person_id` | joins to `encounters` / `persons`; Renumber Slots `MIN(patient_mrn) … WHERE person_id = r.person_id`; Show/Hide by MRN | The Renumber Slots preview runs the `person_id` lookup once per reservation row. |
| `persons` | `person_id` (PK) | all joins, Birth Time update | PK, always present. |
| `encounters` | `patient_id` | Discharge/Death search, Encounter Active, Bed Class, Multi Ward, Unlock Document, Document Status | Patient → encounters step of every search. `domain_code` and `encounter_timestamp` are filtered on the few rows of one patient, so a single-column index is enough; `(patient_id, domain_code, encounter_timestamp)` would also serve the `ORDER BY … LIMIT 1/10/20`. |
| `encounters` | `encounter_id` (PK) | Discharge snapshot/lock/update, Encounter Active update, Multi Ward owner check, all joins | PK. |
| `enc_admissions` | `encounter_id` | `MAX(admission_id) … WHERE encounter_id = e.encounter_id` (Discharge/Death), Bed Class, Multi Ward, DAMA | Correlated subquery runs once per encounter; the Multi Ward lock also filters `admission_id IN (…) AND encounter_id = ?`. |
| `enc_admissions` | `admission_id` (PK) | Discharge update, Bed Class lock/update, Multi Ward lock/update, Complete Transfer destination join | PK. |
| `enc_discharges` | `encounter_id` | `MAX(discharge_id) …` subquery; `UPDATE enc_discharges … WHERE encounter_id = ?` (Discharge, Death); DAMA join | The two UPDATEs filter by `encounter_id` only, so they depend on this index entirely. |
| `enc_discharges` | `discharge_date` | DAMA report (`discharge_date >= … AND < …`) | Only range predicate in the DAMA query; without it the report scans every discharge in the hospital. |
| `enc_discharges` | `discharge_id` (PK), `admission_id` | subquery result join; DAMA join to `enc_admissions` | PK / FK. |
| `enc_transfers` | `encounter_id` | Complete Transfer search, Multi Ward transfers list and lock | `transfer_confirmed = 0` is filtered afterwards on that patient's few rows. |
| `enc_transfers` | `transfer_id` (PK) | Complete Transfer lock/update, Multi Ward lock/update | PK. |
| `enc_diagnosis` | `encounter_id` | DAMA report | One join per discharged encounter. |
| `document_detail` (3.4M) | `encounter_id` | Unlock Document search, Document Status search | **Critical.** Reached only through the patient's encounters; without the index each search scans 3.4M rows. |
| `document_detail` | `doc_detail_id` (PK), `template_id` | Document Status lock/update; join to `document_template` | PK / FK. |
| `document_detail_access` (4.4M) | `doc_detail_id` | Unlock Document search | **Critical.** `access_flag = 1` is filtered afterwards. |
| `document_detail_access` | `doc_detail_access_id` (PK) | Unlock Document lock/update (`IN (…)`, max 50 ids) | PK. |
| `document_template`, `ref_status`, `ref_discharge_type`, `ref_generaldisciplines`, `ref_entitlement_class` | their PKs | joins; Bed Class class list (`active_status = 1`, tiny table) | Reference tables, small. |
| `ref_locations` | `location_code` (PK/unique) | every ward-name join; `location_name LIKE 'Wa%'` (PD103 ward list) | Prefix `LIKE` can use an index on `location_name`; small table either way. |
| `pd104` | `ward_code`, `pd104_date` (ideally `(ward_code, pd104_date)` or `(ward_code, pd104_date, discipline_code)`) | PD103 grid, cell read, cell UPDATE | One ward-day = at most a few rows; the composite index makes all three statements a point lookup. See fix 2 below. |
| `app_schedules` | `schedule_code` (PK) | Renumber Slots lookups, Show/Hide lock/update/by-code | PK. Name search uses `LIKE '%text%'` (full scan of 331 rows, `LIMIT 100`): acceptable. |
| `app_resources` | `schedule_code` | Renumber Slots resource list | Small table. |
| `app_reservations` (838k) | `resource_code`, `reserve_date`, `schedule_code` (ideally one composite index starting with `resource_code` or `reserve_date`) | Renumber Slots preview, id read, lock | **Critical.** All three statements filter on exactly these three columns. |
| `app_reservations` | `person_id` | Show/Hide by MRN (`person_id IN (…) AND reserve_date >= CURDATE() - 30 DAY`) | Per-patient lookup on an 838k-row table. |
| `app_reservations` | `reserve_id` (PK) | Renumber Slots lock and per-row UPDATE | PK. |

## 2. Predicates that cannot use an index as written

| Where | Predicate | Effect | Decision |
| --- | --- | --- | --- |
| PD103 grid, cell read, cell UPDATE | `DATE(pd104_date) = STR_TO_DATE(:reportDate, …)` | A function on the column disables any index on `pd104_date`; only `ward_code` could be used. | **Fixed** (see 3.2): now `pd104_date >= :day AND pd104_date < :day + 1 DAY`, same rows, index-friendly. |
| Document Status search | `TRIM(d.status_code) IN ('01','107')` | Not sargable, but it is applied after the encounter join on one patient's documents. | Keep: `status_code` is CHAR(3) and the TRIM protects against padded values. |
| DAMA report | `TRIM(d.discharge_type_code) = '4'` | Not sargable; applied after the `discharge_date` range. | Keep. The range on `discharge_date` must drive the query (table 1). |
| Show/Hide by name | `schedule_name LIKE '%text%'` | Leading wildcard: full scan of `app_schedules`. | Keep: 331 rows, `LIMIT 100`. |
| Birth Time / Bed Class / Encounter Active / Multi Ward / Show-Hide UPDATEs | `TRIM(COALESCE(col,''))` / `COALESCE(col, 0) = :expected` guards | Not sargable on their own. | Keep: every guard follows a primary-key equality, so the row is located by PK and the guard only re-checks it. |
| Discharge/Death search and snapshot | `m.admission_id = (SELECT MAX(m2.admission_id) … WHERE m2.encounter_id = e.encounter_id)` and the same for `enc_discharges` | Dependent subquery per encounter. | Keep: fine when `enc_admissions(encounter_id)` and `enc_discharges(encounter_id)` exist (table 1). |
| PD103 ward list | `location_name LIKE 'Wa%'` | Prefix match, index-capable. | Keep. |

## 3. Fixes made in the app (2026-12-08)

### 3.1 `edited_at` index on the three audit tables

The Audit Log (`GET /api/audit-trail`) and the Ticket Report filter `report_edit_audit`, `discharge_date_audit`
and `his_fix_audit` by a date range on `edited_at` and sort by it. The existing indexes all start with another
column (`edited_by`, `module`, `patient_mrn`, …), so those queries scanned the whole table. Each table now has
`idx_<table>_edited_at (edited_at)`:

- `InpatientReportService`, `DischargeDateService` and `HisFixSupport` add it in `CREATE TABLE` for new
  installs and, through `addAuditIndexIfMissing`, on existing tables at first use (checked in
  `information_schema.statistics`, so it runs once).
- `deploy/sql/2026-12-08_audit_edited_at_index.sql` does the same for servers where the app account has no
  ALTER right; the two 2026-11-25 scripts create the index on fresh tables.

### 3.2 PD103: sargable date filter on `pd104`

`InpatientReportService` (grid query, cell read, cell UPDATE) now filters
`pd104_date >= STR_TO_DATE(:reportDate, '%Y-%m-%d') AND pd104_date < DATE_ADD(…, INTERVAL 1 DAY)` instead of
`DATE(pd104_date) = …`. Same rows for a DATE or DATETIME column; an index on `(ward_code, pd104_date)` can now
serve the whole predicate.

## 4. The app's own tables

| Table | Indexes | Used by |
| --- | --- | --- |
| `system_users` | PK `id`, unique `username` | login |
| `report_edit_audit` | PK; `(report_code, ward_code, report_date)`; `(edited_by, edited_at)`; **`(edited_at)` new** | PD103 audit lookup; Ticket Report / Audit Log date range |
| `discharge_date_audit` | PK; `(encounter_id)`; `(patient_mrn)`; `(edited_by, edited_at)`; **`(edited_at)` new** | screen history by encounter or MRN; Ticket Report / Audit Log date range |
| `his_fix_audit` | PK; `(patient_mrn)`; `(encounter_id)`; `(ticket_no)`; `(module, edited_at)`; `(edited_by, edited_at)`; **`(edited_at)` new** | fix-screen history (`module` + `patient_mrn`); Show/Hide "opened today" (`module` + `edited_at`, exact match); Audit Log module filter (`module` + range); Ticket Report / Audit Log date range |

## 5. If the live check finds a HIS index missing

Request it from the HIS DBA with the statement below (adjust names to the DBA's convention); do not run it
from the application account.

```sql
CREATE INDEX idx_patients_mrn            ON patients (patient_mrn);
CREATE INDEX idx_encounters_patient      ON encounters (patient_id);
CREATE INDEX idx_enc_admissions_enc      ON enc_admissions (encounter_id);
CREATE INDEX idx_enc_discharges_enc      ON enc_discharges (encounter_id);
CREATE INDEX idx_enc_discharges_date     ON enc_discharges (discharge_date);
CREATE INDEX idx_enc_transfers_enc       ON enc_transfers (encounter_id);
CREATE INDEX idx_enc_diagnosis_enc       ON enc_diagnosis (encounter_id);
CREATE INDEX idx_document_detail_enc     ON document_detail (encounter_id);
CREATE INDEX idx_doc_detail_access_doc   ON document_detail_access (doc_detail_id);
CREATE INDEX idx_pd104_ward_date         ON pd104 (ward_code, pd104_date);
CREATE INDEX idx_app_reservations_slot   ON app_reservations (resource_code, reserve_date, schedule_code);
CREATE INDEX idx_app_reservations_person ON app_reservations (person_id, reserve_date);
CREATE INDEX idx_app_resources_schedule  ON app_resources (schedule_code);
```

Only the lines for indexes that the live check reports as absent are needed; most of these are foreign keys
that HIS@KKM already indexes.

## 6. Live results

Pending. To be appended from `audit.txt`: for each statement the access `type`, the `key` chosen and the
estimated `rows`, with any `type = ALL` on a table above 10,000 rows flagged.
