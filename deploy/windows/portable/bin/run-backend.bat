@echo off
rem Called by START-HSI.bat (JAVA_EXE and APP already set). Do not run directly.
setlocal
cd /d "%APP%"

rem Load DB config etc. from .env as environment variables (Spring Boot reads SPRING_DATASOURCE_URL etc.)
for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%APP%\hsi-utilities-backend.env") do set "%%A=%%B"

rem Backend listens on localhost only; outside traffic comes in through nginx on port 8081
set "SERVER_ADDRESS=127.0.0.1"
set "SERVER_PORT=8080"

"%JAVA_EXE%" -Dfile.encoding=UTF-8 ^
  --add-opens java.base/java.lang=ALL-UNNAMED ^
  --add-opens java.base/java.util=ALL-UNNAMED ^
  --add-opens java.base/java.io=ALL-UNNAMED ^
  -jar "%APP%\app.jar" >> "%APP%\logs\backend.log" 2>&1
