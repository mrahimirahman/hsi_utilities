@echo off
setlocal
title HSI Utilities - STOP
cd /d "%~dp0"

echo.
echo Stopping HSI Utilities...

if exist "%CD%\nginx\nginx.exe" (
    pushd "%CD%\nginx"
    nginx.exe -s quit >nul 2>&1
    popd
    "%SystemRoot%\System32\timeout.exe" /t 2 /nobreak >nul
)

rem Kill any process still holding port 8081 (nginx) or 8080 (backend)
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":8081 .*LISTENING"') do taskkill /f /pid %%P >nul 2>&1
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":8080 .*LISTENING"') do taskkill /f /pid %%P >nul 2>&1

rem Also kill a backend still starting up (not yet on port 8080, e.g. stuck connecting to the DB)
rem and any leftover nginx from this folder
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"name='java.exe'\" | Where-Object { $_.CommandLine -like '*%CD%\app.jar*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
powershell -NoProfile -Command "Get-Process nginx -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '%CD%\nginx\*' } | Stop-Process -Force"

"%SystemRoot%\System32\timeout.exe" /t 1 /nobreak >nul
netstat -ano | findstr /r /c:":808[01] .*LISTENING" >nul
if errorlevel 1 (
    echo [OK] System stopped.
) else (
    echo [WARNING] Processes still on port 8080/8081:
    netstat -ano | findstr /r /c:":808[01] .*LISTENING"
)

if /i not "%~1"=="nopause" pause
