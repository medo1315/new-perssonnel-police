@echo off
echo Stopping Scanner Bridge...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3500') do (
    taskkill /f /pid %%a
    echo Bridge stopped successfully.
)
pause
