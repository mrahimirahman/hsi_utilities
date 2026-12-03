@echo off
cd /d "%~dp0"
call "%~dp0STOP-HSI.bat" nopause
call "%~dp0START-HSI.bat"
