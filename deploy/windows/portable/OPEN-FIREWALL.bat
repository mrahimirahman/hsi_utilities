@echo off
rem Run once: open port 8081 so other PCs can access the system. Requires Administrator.
net session >nul 2>&1
if errorlevel 1 (
    echo Requesting Administrator permission...
    powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'"
    exit /b
)

netsh advfirewall firewall delete rule name="HSI Utilities 8081" >nul 2>&1
netsh advfirewall firewall add rule name="HSI Utilities 8081" dir=in action=allow protocol=TCP localport=8081
if errorlevel 1 ( echo [FAILED] Could not add firewall rule. ) else ( echo [OK] Port 8081 opened. )
pause
