@echo off
setlocal
title HSI Utilities - STATUS
cd /d "%~dp0"

echo.
echo =========================================
echo   HSI Utilities - STATUS
echo =========================================

netstat -ano | findstr /r /c:":8080 .*LISTENING" >nul
if errorlevel 1 ( echo   Backend    : NOT RUNNING ) else ( echo   Backend    : OK )

netstat -ano | findstr /r /c:":8081 .*LISTENING" >nul
if errorlevel 1 ( echo   Web server : NOT RUNNING ) else ( echo   Web server : OK )

echo.
echo   IP of this PC (URL: http://IP:8081):
ipconfig | findstr /c:"IPv4"

echo.
echo ---- Last 20 lines of logs\backend.log ----
if exist "%CD%\logs\backend.log" (
    powershell -NoProfile -Command "Get-Content '%CD%\logs\backend.log' -Tail 20"
) else (
    echo   - no log -
)
echo.
pause
