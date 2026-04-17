@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: Title
title Police Personnel System Launcher

echo ==========================================================
echo    Starting Police Personnel Management System (Full)
echo ==========================================================

:: 1. Attempt to start WAMP Manager (GUI)
echo [1/5] Starting WAMP Manager...
set "WAMP_PATH="
if exist "C:\wamp64\wampmanager.exe" set "WAMP_PATH=C:\wamp64\wampmanager.exe"
if exist "C:\wamp\wampmanager.exe" set "WAMP_PATH=C:\wamp\wampmanager.exe"

if defined WAMP_PATH (
    echo       Found WAMP at: !WAMP_PATH!
    start "" "!WAMP_PATH!"
    :: Wait longer after power outage for MySQL InnoDB to complete crash recovery
    echo       Waiting for MySQL to initialize (10s)...
    timeout /t 10 /nobreak >nul
) else (
    echo       WAMP Manager not found in C:\wamp64 or C:\wamp.
    echo       Trying to start MySQL service directly...
    net start wampmysqld64 >nul 2>&1
    if !errorlevel! equ 0 (
        echo       Service 'wampmysqld64' started successfully.
        timeout /t 8 /nobreak >nul
    ) else (
        echo       Service start failed. Ensure WAMP is running manually.
    )
)

:: 2. Repair after power outage (clear sessions/cache that may be corrupted)
echo.
echo [2/5] Repairing Session and Cache (Power Outage Recovery)...
:: Delete old session files (file-based sessions stored here)
if exist "storage\framework\sessions\*" (
    del /q "storage\framework\sessions\*" >nul 2>&1
)
call php artisan cache:clear >nul 2>&1
call php artisan config:clear >nul 2>&1
call php artisan view:clear >nul 2>&1
echo       Done.

:: 3. Check Notifications
echo.
echo [3/5] Checking Notifications...
call php artisan app:check-notifications

:: 4. Start Background Services
echo.
echo [4/5] Starting Backend Services...

:: Start Laravel Server
echo       - Starting PHP Artisan Serve...
start "PPM_Laravel_Server" /min php artisan serve

:: Start Scheduler
echo       - Starting Schedule Worker...
start "PPM_Scheduler" /min php artisan schedule:work

:: 5. Launch Application
echo.
echo [5/5] Launching Executable...

:: Check for the unpacked executable
set "EXE_PATH="

if exist "Target_Build\win-unpacked\Police Personnel System.exe" (
    set "EXE_PATH=Target_Build\win-unpacked\Police Personnel System.exe"
) else (
    if exist "Target_Build\win-unpacked\electron.exe" (
        set "EXE_PATH=Target_Build\win-unpacked\electron.exe"
    )
)

if defined EXE_PATH (
    echo       Launching: !EXE_PATH!
    start "" "!EXE_PATH!"
) else (
    echo [ERROR] Could not find executable in Target_Build\win-unpacked.
    echo Please make sure you have built the application using 'npm run electron:build'
    pause
)

echo.
echo ==========================================================
echo      System Running. Close this window to keep services.
echo ==========================================================
timeout /t 5
