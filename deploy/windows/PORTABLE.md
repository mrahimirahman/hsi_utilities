# HSI Utilities — Portable Deployment (.bat files)

Runs the system on any Windows PC at the hospital with no installation:
Java 17 and nginx are bundled in the folder. The support team starts and stops it
with double-click `.bat` files. No Windows services and no admin rights are needed,
except once to open the firewall.

```
Browser :8081  -->  nginx (frontend + /api proxy)  -->  Spring Boot 127.0.0.1:8080  -->  MySQL his_kkm
```

## 1. Build the package (developer laptop)

```powershell
cd C:\trae_ai\hsi_utilities
.\deploy\windows\prepare-portable.ps1
```

Options: `-SkipBuild` (reuse the existing jar/dist), `-SkipJre` (target PC already has Java 17),
`-Jdk17Home <path>` (when JDK 17 is not auto-detected).

Output: `portable-package\hsi-utilities.zip` (~90 MB) and the unzipped folder next to it.

## 2. Check the config BEFORE copying

Edit `portable-package\hsi-utilities\hsi-utilities-backend.env` (copied from
`deploy\ubuntu\env\hsi-utilities-backend.env`):

| Key | Check |
|---|---|
| `SPRING_DATASOURCE_URL` | DB host that the hospital PC can reach |
| `SPRING_DATASOURCE_USERNAME` / `PASSWORD` | DB account for that server |
| `HISFIX_DRY_RUN` | `true` = HIS fixes roll back (safe). Set `false` only after the staging dry-run sign-off |
| `OPENAI_API_KEY` | Optional. Leave unset to use the local assistant fallback |

If you edited the env after zipping, re-zip it, or edit the env on the target PC instead.

## 3. Install on the hospital PC

1. Copy `hsi-utilities.zip` to the PC (RDP, file share, or USB).
2. Extract it so the folder is exactly `C:\hsi-utilities\` (no spaces in the path).
3. Double-click `OPEN-FIREWALL.bat` once and click **Yes** to allow port 8081 for other PCs.
4. Double-click `START-HSI.bat` and wait for **SYSTEM READY**. The browser opens automatically.
5. From another PC, open `http://<IP of that PC>:8081`, log in, and check that reports load.

## 4. Daily use (support team)

| File | Purpose |
|---|---|
| `START-HSI.bat` | Start the system (backend hidden in the background + nginx) |
| `STOP-HSI.bat` | Stop the system |
| `RESTART-HSI.bat` | Stop + start |
| `STATUS-HSI.bat` | Shows whether it is running, the PC's IP, and the last log lines |
| `README.txt` | Support team guide (inside the folder) |

The system stops when the PC restarts or the user logs off. Click `START-HSI.bat` again.

## 5. Updating to a new version

1. On the laptop, run `prepare-portable.ps1` again.
2. On the hospital PC, run `STOP-HSI.bat`.
3. Replace `app.jar` and the `nginx\html\` folder with the new ones.
   Keep the PC's `hsi-utilities-backend.env`.
4. Run `START-HSI.bat`.

If the release adds a new table or column, run the matching dated script from
`deploy\sql\` first when the app's DB account lacks CREATE/ALTER rights.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Backend did not start within 3 minutes" | Usually the DB is unreachable. Check `logs\backend.log` and the `SPRING_DATASOURCE_URL` |
| Works on this PC but not on others | Run `OPEN-FIREWALL.bat` |
| "Port 8080/8081 is in use" | Run `STOP-HSI.bat`, then `START-HSI.bat`. If it persists, another app uses the port (`netstat -ano \| findstr :808`) |
| API calls return 502 | Backend is down. Run `STATUS-HSI.bat` and read the log |
