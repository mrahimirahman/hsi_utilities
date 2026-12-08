# Smoke tests

Two scripts that check a deployed HSI Utilities instance end to end (nginx → backend → HIS database).
Run them after every deploy or restart. Both print one PASS/FAIL line per check and exit non-zero on any failure.

| Script | Needs | What it covers |
| --- | --- | --- |
| `api-smoke.js` | Node 20+ | Login/session, wards, PD103 grid, DAMA report + Excel, discharge/death searches, ticket dashboard/list/Excel, audit trail, all HIS fix searches and lookups, validation errors (400), missing session (401), non-admin access (403). |
| `ui-smoke.js` | Node 20+, `playwright-core`, Google Chrome | Logs in through the real screens: language toggle, manual PDF link, every page loads without an error banner or console error, PD103 generate, discharge search, all HIS fix searches, logout. |
| `IndexAudit.java` | Java 17+, the MySQL driver jar from the Maven cache | Read-only index check: `SHOW INDEX` and row estimates for the 23 tables the app touches, then `EXPLAIN` for every statement in the SQL reference. Run it after any SQL change; results and the per-query index requirements are in `docs/HIS_INDEX_COVERAGE.md`. |

## Settings (environment variables)

| Variable | Default | Meaning |
| --- | --- | --- |
| `SMOKE_BASE` | `http://localhost:8081` | Address of the deployed app (the nginx port). |
| `SMOKE_USER` / `SMOKE_PASS` | `admin` / `admin123` | Login. With a non-ADMIN account the admin-only checks are replaced by a 403 check. |
| `SMOKE_MRN` | (empty) | MRN of a patient on that database with at least one inpatient encounter. Without it the patient searches are skipped. |
| `SMOKE_FROM` | 30 days ago | Start date for the report/audit date ranges. |
| `SMOKE_WRITE` | off | `1` enables the reversible writes below. |
| `SMOKE_CHROME` | `C:\Program Files\Google\Chrome\Application\chrome.exe` | Chrome used by `ui-smoke.js`. |

## Reversible writes (`SMOKE_WRITE=1`)

Only use this on a test or staging database. Each script makes one change and immediately changes it back,
so the patient data ends as it started, but **audit rows remain** (tickets `SMOKE-<yyyymmdd>-API` and `SMOKE-<yyyymmdd>-UI`)
and they count in the Ticket Report.

- `api-smoke.js`: moves the discharge time of the patient's first inpatient encounter forward by one minute, then back.
- `ui-smoke.js`: changes the bed class of the patient's first admission to another active class, then back, through the Bed Class screen (which also proves HIS fixes save, i.e. `HISFIX_DRY_RUN` is off).

## Running

```powershell
cd deploy\smoke
npm install playwright-core          # once, for ui-smoke.js (creates node_modules here; not committed)
$env:SMOKE_BASE = 'http://10.29.59.55:8081'
$env:SMOKE_MRN  = '1113731'
node api-smoke.js
node ui-smoke.js
```

Add `$env:SMOKE_WRITE = '1'` for the reversible writes on a test database.

Index check (connects directly to the database with the backend's env file; needs network access to it):

```powershell
java -cp "$env:USERPROFILE\.m2\repository\mysql\mysql-connector-java\5.1.49\mysql-connector-java-5.1.49.jar" IndexAudit.java C:\hsi-utilities\hsi-utilities\hsi-utilities-backend.env > audit.txt
```

Typical first-run problem: `api-smoke.js` fails at login with a connection error. Check that nginx (`:8081`) and the
backend (`:8080`) are listening (`STATUS-HSI.bat` on a portable install) and that the backend can reach the database
(`logs\backend.log` shows "Communications link failure" when it cannot).
