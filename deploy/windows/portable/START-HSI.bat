@echo off
setlocal
title HSI Utilities - START
cd /d "%~dp0"
set "APP=%CD%"

echo.
echo =========================================
echo   HSI Utilities - START
echo =========================================
echo.

netstat -ano | findstr /r /c:":8081 .*LISTENING" >nul
if not errorlevel 1 (
    echo System is ALREADY running. No need to start again.
    goto :done
)

rem --- Check files ---------------------------------------------------------
if not exist "%APP%\app.jar"                   ( echo [FAILED] app.jar missing in %APP% & goto :fail )
if not exist "%APP%\hsi-utilities-backend.env" ( echo [FAILED] hsi-utilities-backend.env missing & goto :fail )
if not exist "%APP%\nginx\nginx.exe"           ( echo [FAILED] nginx\nginx.exe missing & goto :fail )
if not exist "%APP%\nginx\html\index.html"     ( echo [FAILED] nginx\html\index.html missing & goto :fail )

rem --- Find Java 17: bundled jre first, otherwise PATH -----------------
set "JAVA_EXE="
if exist "%APP%\jre\bin\java.exe" set "JAVA_EXE=%APP%\jre\bin\java.exe"
if not defined JAVA_EXE for /f "delims=" %%J in ('where java 2^>nul') do if not defined JAVA_EXE set "JAVA_EXE=%%J"
if not defined JAVA_EXE ( echo [FAILED] Java not found. Java 17 required. & goto :fail )
"%JAVA_EXE%" -version 2>&1 | findstr /r /c:"version .1\.[0-9]" >nul
if not errorlevel 1 ( echo [FAILED] Java too old: %JAVA_EXE%  Java 17 required. & goto :fail )
echo Java : %JAVA_EXE%

if not exist "%APP%\logs" mkdir "%APP%\logs"
if exist "%APP%\logs\backend.log" move /y "%APP%\logs\backend.log" "%APP%\logs\backend.prev.log" >nul

rem --- [1/2] Backend (hidden window, log to logs\backend.log) -------------
echo.
echo [1/2] Starting backend... (usually 30-60 seconds)
powershell -NoProfile -Command "Start-Process -WindowStyle Hidden -FilePath '%APP%\bin\run-backend.bat'"

set /a N=0
:wait_backend
"%SystemRoot%\System32\timeout.exe" /t 3 /nobreak >nul
netstat -ano | findstr /r /c:":8080 .*LISTENING" >nul
if not errorlevel 1 goto :backend_up
set /a N+=1
<nul set /p "=."
if %N% geq 60 goto :backend_fail
goto :wait_backend

:backend_up
echo.
echo       [OK] Backend running

rem --- [2/2] nginx (frontend + proxy /api) --------------------------------
echo [2/2] Starting web server (nginx)...
if not exist "%APP%\nginx\logs" mkdir "%APP%\nginx\logs"
if not exist "%APP%\nginx\temp" mkdir "%APP%\nginx\temp"
powershell -NoProfile -Command "Start-Process -WindowStyle Hidden -FilePath '%APP%\nginx\nginx.exe' -WorkingDirectory '%APP%\nginx'"
"%SystemRoot%\System32\timeout.exe" /t 2 /nobreak >nul
netstat -ano | findstr /r /c:":8081 .*LISTENING" >nul
if errorlevel 1 (
    echo [FAILED] nginx did not start. Check %APP%\nginx\logs\error.log
    goto :fail
)
echo       [OK] Web server running

:done
echo.
echo =========================================
echo   SYSTEM READY
echo =========================================
echo   This PC     : http://localhost:8081
echo   Other PCs   : http://^<IP of this PC^>:8081
echo.
echo   IP of this PC:
ipconfig | findstr /c:"IPv4"
echo.
echo   DO NOT log off / restart this PC. If the PC restarts, click START-HSI.bat again.
echo.
start "" http://localhost:8081
pause
exit /b 0

:backend_fail
echo.
echo [FAILED] Backend did not start within 3 minutes. Last 30 log lines:
echo -----------------------------------------
powershell -NoProfile -Command "Get-Content '%APP%\logs\backend.log' -Tail 30"
echo -----------------------------------------
call "%APP%\STOP-HSI.bat" nopause

:fail
echo.
echo Start FAILED. Take a screenshot of this screen and send it to the developer.
pause
exit /b 1
