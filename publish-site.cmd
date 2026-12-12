@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -STA -File "%~dp0publish-site.ps1"
set "EXIT_CODE=%ERRORLEVEL%"
if not "%EXIT_CODE%"=="0" echo Publishing did not complete successfully.
pause
exit /b %EXIT_CODE%
