# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

HSI Utilities — internal web app for a Malaysian hospital (KKM). UI strings are mixed English / Bahasa Melayu; preserve the original language when editing existing text.

## Stack

- **Backend:** Spring Boot 1.5.22 parent, Java 17 target (`backend/pom.xml`). Notable consequence: old-style APIs still in use — `WebMvcConfigurerAdapter`, `javax.servlet.*`, MySQL connector 5.1.49 with driver class `com.mysql.jdbc.Driver`. Don't migrate these unless asked.
- **Frontend:** Angular 17 standalone components, TypeScript 5.4, no test framework wired (`ng test` exists but no specs).
- **Database:** MySQL 5.7 (`his_kkm`). JPA `ddl-auto=update`. Most report code uses `NamedParameterJdbcTemplate` against `his_kkm` tables (`ref_locations`, `ref_generaldisciplines`, `report_edit_audit`, etc.) — only a handful of app-owned tables (`system_users`, `maintenance_requests`) go through JPA.
- **AI assistant:** OpenAI Responses API (`OPENAI_API_KEY`, `OPENAI_MODEL`, default `gpt-4.1-mini`) with `LocalAssistantFallbackService` when key absent or 429.

## Run / build / deploy

Dev (Windows, two PowerShell windows):
```powershell
.\run-dev.ps1               # spawns backend (mvn spring-boot:run, :8080) + frontend (npm start, :4200)
```

Backend alone:
```powershell
cd backend
mvn spring-boot:run         # dev
mvn clean package -DskipTests   # produces target/maintenance-system-0.0.1-SNAPSHOT.jar
mvn test                    # runs backend/src/test (JUnit 4)
mvn test -Dtest=HisFixSupportTest              # single test class
mvn test -Dtest=HisFixSupportTest#someMethod   # single test method
```

Existing tests (`service/hisfix/*Test.java`) are plain JUnit 4 unit tests with no Spring context and no DB: they cover the pure rule/planner/validator classes (`DocumentStatusRule`, `SlotRenumberPlanner`, `MultiWardChangeValidator`) and `HisFixSupport` with a stub transaction manager and `MockHttpSession`. Keep new tests in that style so `mvn test` doesn't need the hospital-network DB. Spring Boot 1.5 means JUnit 4 (`org.junit.Test`), not JUnit 5.

Frontend alone:
```powershell
cd frontend
npm install
npm run start               # ng serve --host 0.0.0.0 --port 4200
npm run build               # outputs dist/hospital-maintenance-frontend
```

Release bundle for Ubuntu staging:
```powershell
cd deploy\windows
.\build-release.ps1         # builds backend jar + frontend dist, zips into ..\..\release\
```

Windows Server alternative (see [deploy/windows/README.md](deploy/windows/README.md), in Malay): `prepare-package.ps1` on the dev laptop builds into `server-package\`, then `install-server.ps1` runs on the server. Portable alternative for a hospital PC with no services (see [deploy/windows/PORTABLE.md](deploy/windows/PORTABLE.md), in English): `prepare-portable.ps1` bundles the jar, nginx and a jlinked Java 17 into `portable-package\hsi-utilities.zip`; support staff run `START-HSI.bat` / `STOP-HSI.bat` / `STATUS-HSI.bat`. Sources for the .bat files live in `deploy/windows/portable/`. `release/`, `server-package/`, `server-package.zip` and `portable-package/` are build outputs — regenerate them, don't hand-edit.

Full deploy procedure (Ubuntu target `10.29.59.55`, nginx + systemd, backend on port `18080` behind nginx on `8081`) lives in [docs/HSI_UTILITIES_TECHNICAL_DEPLOYMENT_SOP.md](docs/HSI_UTILITIES_TECHNICAL_DEPLOYMENT_SOP.md). Release env file: [deploy/ubuntu/env/hsi-utilities-backend.env](deploy/ubuntu/env/hsi-utilities-backend.env) — this is the source of truth for prod config, NOT `application.properties`.

Post-deploy smoke tests live in `deploy/smoke/` (`api-smoke.js` and the Playwright `ui-smoke.js`, settings via `SMOKE_*` env vars; read-only unless `SMOKE_WRITE=1`, which makes two reversible writes on a test DB). Run both after a deploy or restart. `deploy/smoke/IndexAudit.java` EXPLAINs every statement against the DB; `docs/HIS_INDEX_COVERAGE.md` lists the index each query needs on the HIS tables and the predicates that must stay sargable (no `DATE(col) =` on `pd104_date`; audit tables carry an `edited_at` index). Re-run it after any SQL change.

Schema changes ship as dated, idempotent SQL scripts in `deploy/sql/` (e.g. `2026-11-25_discharge_death_ticket.sql`). They mirror what the backend's lazy `ensure...Table()` code does at runtime, for servers where the app's DB account lacks CREATE/ALTER rights. When you change a lazy-created table, update or add a matching script.

## Architecture notes that span files

**Two-database mental model.** The app reads/writes a small set of its own tables (managed by JPA + `DataSeeder`) but also queries the host hospital's existing `his_kkm` schema directly via JDBC. Report services (`InpatientReportService`, `DamaDiagnosisReportService`) hand-build SQL against `his_kkm` reference tables. When adding report logic, expect to write raw SQL against host tables, not entities.

**Auth = HTTP session.** No JWT, no Spring Security. `AuthService` stuffs `SystemUser` into `HttpSession` under key `AUTH_USER`; the frontend's `core/session.interceptor.ts` sets `withCredentials: true` on every request so the session cookie crosses origins in dev. Controllers re-read the session and return 401/403 manually (see `AssistantController` for the canonical role check pattern — `ADMIN`-only features check `user.getRole()` directly). Passwords are stored in plaintext in `system_users`. The seed admin is `admin / admin123` (see `DataSeeder`). Don't introduce password hashing without asking — it would break the seed and existing accounts.

**SSO login (added 2026-12-08).** If the user is not a local `system_users` match, `AuthService` falls back to `CasUserDirectory`, which checks the HIS@KKM CAS database read-only: `hsi_casdb.users` (`usrname`, `enc_password` = Base64(SHA-1(password)), `active = 1`, and `admin = 1` unless `sso.require-cas-admin=false`), the same table and column the CAS server's `deployerConfigContext.xml` uses (source: `C:\hsi\cas3.6-master-hsi`). SSO users are session-only (never saved to `system_users`) and get `sso.default-role` (the release env sets `ADMIN` by user decision). The release env also sets `AUTH_LOCAL_ACCOUNTS_ENABLED=false`, so the seeded `admin / admin123` cannot log in there (set `true` only as a fallback when the CAS DB is down); the login page no longer shows or pre-fills it. Settings: `SSO_ENABLED`, `SSO_DATASOURCE_URL/USERNAME/PASSWORD`, `SSO_PASSWORD_COLUMN`, `SSO_REQUIRE_CAS_ADMIN`, `SSO_DEFAULT_ROLE`, `AUTH_LOCAL_ACCOUNTS_ENABLED`; the CAS pool is private to `CasUserDirectory` because a second `DataSource` bean would disable Boot 1.5's primary DataSource auto-config. CAS DB: `10.72.102.154:3306/hsi_casdb` (the vendor doc says `hsi_hisdb`, which is wrong). Never commit its password.

**CORS is hardcoded to localhost:4200** in `WebConfig`. In prod, frontend and backend share an nginx origin, so CORS doesn't fire. If you add a new origin, update `WebConfig.addCorsMappings`.

**API base URL switches by hostname.** `frontend/src/app/core/api.config.ts` uses `http://localhost:8080/api` when the browser host is `localhost`/`127.0.0.1`, otherwise relative `/api` (so nginx proxies it). Don't hardcode absolute URLs in services.

**Routing default.** After login the user lands on `/reports` (HSI Reports menu), NOT `/dashboard`. Many report routes are placeholders (`ReportPlaceholderComponent`) with Malay description text — only `pd103`, `dama-diagnosis`, and `audit` are wired to real logic, plus the top-level `/discharge-date` (Update Discharge Time) and `/death-date` (Update Death Date) tools, which share one component and service (`mode` = DISCHARGE / DEATH), and the ADMIN-only `/ticket-report` (Laporan Tiket: dashboard + ticket list + Excel) that reads `ticket_no` rows from both audit tables via `TicketReportService`. The 9 HIS correction utilities live under ADMIN-only `/fix/*` routes in the "Pembetulan HIS" sidebar group (not in the mobile bottom nav). See `frontend/src/app/app.routes.ts`.

**Audit log.** Editable grid reports (PD103 inpatient) write every cell edit into `report_edit_audit`. `InpatientReportService.ensureAuditTable()` lazy-creates the table; report writes always go through the audit path. Only `ADMIN` sees the Audit Log menu. The Audit Log page (`/reports/audit`) shows every transaction from all three audit tables (`report_edit_audit`, `discharge_date_audit`, `his_fix_audit`), with or without a ticket, via the read-only `AuditTrailService` (`GET /api/audit-trail`); when a new write path is added, give it an audit table row and add it there. `DischargeDateService` follows the same pattern: it writes directly to `his_kkm` clinical tables (`encounters`, `enc_discharges`, `enc_admissions`) in one `@Transactional` update, and records before/after values in the lazy-created `discharge_date_audit` table. Any logged-in user can edit (a deliberate choice). Every write (PD103 save, discharge/death update) requires a Ticket No (max 50 chars), validated server-side and stored in the `ticket_no` column of both audit tables; the column is added to pre-existing tables on first use.

**HIS fix utilities (`/fix/*`).** ADMIN-only; each fix records before/after JSON in `his_fix_audit` (lazy-created by `HisFixSupport`; also `deploy/sql/2026-11-25_his_fix_audit.sql`), and `TicketReportService` reads it as a third source (module labels live in `ticket-report.component.ts`). Writes follow one pattern: `SELECT <pk> ... FOR UPDATE` on primary keys only, then a guarded `UPDATE` (re-checks the expected old state in the WHERE). Fixes never write HIS `updated_by` (it is an FK to `userid`). `hisfix.dry-run` rolls the transaction back after auditing: local `application.properties` sets `true` because it points at staging, the release env file sets `HISFIX_DRY_RUN=true` until the 9-screen staging dry-run pass is verified (then switch to `false`). `GET /api/his-fix/mode` (ADMIN) returns `{"dryRun": ...}` so the shell shows the DRY RUN badge from page load. The shell's step-3 card is gated by `formVisible` (defaults to `canApply`); screens whose new-value input lives in the `shellForm` slot (birth time, bed class, encounter flag) pass `[formVisible]="!!selected()"`, otherwise the input never renders and `canApply` can never become true (bug fixed 2026-12-07).

**Assistant fallback chain.** `OpenAiAssistantService.chat()` → tries `AssistantCommandService.tryHandle()` for built-in slash-style commands first → if no `OPENAI_API_KEY` configured, returns `LocalAssistantFallbackService` reply → on OpenAI 429 / network failure, also falls back. All paths return `success=true`; check `configured` flag to know if OpenAI was actually used.

## Conventions

- Backend package root: `com.hospital.maintenance` with sub-packages `config`, `domain`, `dto`, `repository`, `service`, `web`. Keep new classes under the matching layer.
- Backend uses old-Java idioms (`new HttpEntity<Map<String, Object>>(...)` with explicit type args, anonymous inner classes for RowMappers) — Java 17 features are available but the codebase isn't using them yet. Match surrounding style.
- Frontend prefix `app`, standalone components, no NgModules. Features live under `src/app/features/<feature>/`.
- **Bilingual UI (BM / EN, added 2026-12-04).** All user-visible frontend text goes through `core/i18n`: templates use the `t` pipe (`{{ 'reports.menu.title' | t }}`), TS uses `I18nService.t(key, params)`. Dictionaries are per feature in `core/i18n/dict/*.ts` with `{ ms, en }` per key; when adding or changing text, update both languages. The user's choice is kept in localStorage (`hsi.lang`), default `ms`; the `<app-language-toggle>` sits in the topbar and login header. Not translated on purpose: server data and server error messages, the PD103 printed form (official Malay), HIS table/column names and technical headers (MRN, Encounter, IDs).
- Stray `.new`, `.txt`, and `.class` files exist in `backend/` and `backend/src/main/java/.../service/` (e.g. `InpatientReportService.new`, `testfrag.txt`, top-level `DamaCountCheck.class`). These are scratch/leftovers — don't edit or compile against them. The same goes for `tmp_test.txt`/`tmp2.txt` at the repo root.
- Non-code reference material at the repo root: `ext_docs/` (HIS KKM issue records, xlsx/pdf), `stitch_hospital_sultan_ismail_utilities_portal/` (UI design mockups per screen), `pd103.pdf` (the PD103 form layout).
- Git remote: `https://github.com/mrahimirahman/hsi_utilities` (`main` + feature branches). Commit history is available.

## Docs worth reading

The current Ubuntu install guide (English, written from the 2026-12-08 install on `10.72.101.24`, with screenshots) is the Claude Docs page https://claude.ai/artifact/QmTndcbxgusESUnpDLS3LB; its images are kept in `docs/install-guide/img/`. It supersedes the install steps in `HSI_UTILITIES_TECHNICAL_DEPLOYMENT_SOP.md` (that SOP still says Java 8/11 and port 18080).

`docs/` holds the handover (`HSI_UTILITIES_HANDOVER_2026-04-05.md`), the request backlog, and staging / post-deploy checklists. The HIS fix utilities have a design spec and implementation plan in `docs/superpowers/specs/` and `docs/superpowers/plans/`, and the staging dry-run procedure in `docs/HIS_FIX_STAGING_DRY_RUN.md`. DB setup SQL lives in `notes_05042026.txt` at the repo root. `application.properties` currently points the local backend at `10.29.59.55` (the staging DB, as `root`); the old dev host `10.29.217.205` is commented out. With `ddl-auto=update`, running the backend locally can therefore alter the staging `his_kkm` schema and writes go to staging data — check which URL is active before running write paths. The release env file sets prod/staging config.

## Shared memory (dev notes)

The user develops on more than one laptop. Keep persistent notes (lessons learned, user preferences, pending work) in THIS section so they travel with `git pull`. Do not store them only in Claude's local per-machine memory. Add dated entries; remove ones that become wrong.

**User preferences**
- The user writes in a Malay/English mix. Support-team and deploy-facing text (the `.bat` files, `README.txt`, `PORTABLE.md`) must be in English (requested 2026-12-03). Existing Malay UI strings still follow the "preserve the original language" rule above.
- The end-user manual is in Bahasa Melayu (chosen 2026-12-07). Source in `docs/user-manual/` (HTML + screenshots + the Playwright script that takes them with mocked APIs and fictional patients); the PDF ships at `frontend/src/assets/manual/manual-pengguna-hsi-utilities.pdf` and is linked from the sidebar group "Bantuan". When a screen changes, regenerate per `docs/user-manual/README.md`.

**Environment gotchas**
- The portable install on the dev laptop (`C:\hsi-utilities\hsi-utilities`) points at `10.72.102.171/hsi_hisdb` (HIS **staging**, server name `hisdb-stg`: full encounters but only a few thousand clinical documents, so production document locks are not there — checked 2026-12-17 when an Unlock Document ticket found nothing) with `HISFIX_DRY_RUN=false` since 2026-12-05. On 2026-12-07 a direct JDBC connection from the laptop to that host timed out while the running app still answered; expect the DB to be reachable only on the hospital network/VPN.
- Sibling project `C:\trae_ai\hpd_utilities` (Hospital Port Dickson) is a copy of this app on the same ports (4200 / 8080 / 8081). Both can run at once without a port error: on 2026-11-25 HPD's `ng serve` bound `[::1]:4200` while HSI bound `0.0.0.0:4200`, so Chrome showed HPD while testing HSI. If you see "HPD"/"Port Dickson" while testing HSI, check listeners (`Get-NetTCPConnection` + process command lines) before debugging code.
- On the original dev laptop, Maven's default `JAVA_HOME` is JDK 25 and `java` on PATH is 1.8. Build with JDK 17. `prepare-portable.ps1` auto-detects JDK 17 and sets `JAVA_HOME` for the build.
- Testing `.bat` files from Claude's tools: Git Bash's `timeout` shadows Windows `timeout` (the .bat files call `%SystemRoot%\System32\timeout.exe` for this reason), and `timeout.exe` errors without a real console, so wait loops spin instantly. Run a .bat by its full path (`cmd //c 'C:\...\X.bat'`). A relative name fails with "not recognized". In PowerShell 5.1, `cmd /c "..."` quoting mangles the path.
- The staging DB `10.29.59.55:3306` is only reachable on the hospital network. Off-site, the backend cannot finish starting.
- Ubuntu server `10.72.101.24` (Ubuntu 26.04, user `hsiadmin`, sudo needs a password) runs the Ubuntu deploy since 2026-12-08: `http://10.72.101.24:8081/`, backend on `8080`, OpenJDK 17. **Writes to production HIS since 2026-12-18:** the server env points at `10.72.102.161/hsi_hisdb` (production, per the user; changed on the server after 2026-12-08) and `HISFIX_DRY_RUN=false` (switched 2026-12-18 at the user's request, skipping the staging dry-run sign-off; previous env kept as `hsi-utilities-backend.env.bak-20261218-dryrun`). Every HIS fix on that server is a real change. From that server `10.72.102.171:3306` (HIS) and `10.72.102.154:3306` (CAS) are reachable, `10.29.59.55` is not. Redeployed at `f41d3dc` on 2026-12-08 with SSO-only login (`AUTH_LOCAL_ACCOUNTS_ENABLED=false`); the SSO block was appended to the server env file, `SSO_DATASOURCE_PASSWORD` is set by the user on the server only. Rollback copies: `/opt/hsi-utilities/previous.jar` and `/etc/hsi-utilities/hsi-utilities-backend.env.bak-20261208`. Fixes made to the Ubuntu files during that deploy: Java 17 instead of 8/11 in `install_runtime.sh`, the `--add-opens` flags in the systemd unit (without them Spring 4 CGLIB fails on Java 17 at startup), `server_name _`. `build-release.ps1` now resolves the repo root from its own folder.

**Pending**
- Port the `STOP-HSI.bat` fix (kill a still-booting java and leftover nginx by folder path) to `hpd_utilities/deploy/windows/portable/STOP-HPD.bat`. HPD still has the bug where STOP misses a backend that is not yet listening on 8080. The HPD portable files may not be committed there.
- Before the first portable deploy: set `SPRING_DATASOURCE_URL` and credentials in the packaged `hsi-utilities-backend.env` to the hospital's DB. `HISFIX_DRY_RUN` stays `true` until the staging dry-run sign-off.
