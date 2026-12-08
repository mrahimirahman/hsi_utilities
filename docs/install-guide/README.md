# Ubuntu install guide

The guide itself is a Claude Docs page (English, for the infra/support team):
https://claude.ai/artifact/QmTndcbxgusESUnpDLS3LB

It was written from the first install on `10.72.101.24` (8 December 2026) and covers prerequisites,
the ten install steps with a check after each, day-to-day operations and troubleshooting.

`img/` keeps the screenshots used in the guide:

| File | Shows |
| --- | --- |
| `live-01-login.png` | Login page served by nginx on 10.72.101.24:8081 |
| `live-02-reports-menu.png` | HSI Reports menu after logging in as ADMIN |
| `live-04-fix-dry-run.png` | A HIS Corrections screen with the DRY RUN badge |
| `term-01-services.png` | `systemctl status` of the backend and nginx, plus listening ports |
| `term-02-api-smoke.png` | `api-smoke.js` output, 22/22 passed |

The live screenshots show only screens without patient rows (no report generated, no search run).
The two terminal images are real command output rendered as images.
