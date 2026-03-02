@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: Set the current directory to the script's directory
cd /d "%~dp0"

:: Set Title
title Police Personnel Management System Launcher

echo ===================================================
echo     Starting Police Personnel Management System
echo ===================================================

:: Check for node_modules
if not exist "node_modules" (
    echo [ERROR] node_modules not found!
    echo Please run 'npm install' first to install dependencies.
    pause
    exit /b 1
)

echo [1/2] Starting Frontend Service (Vite)...
:: Start Vite in a new minimized window
start "PPM_Vite_Server" /min cmd /c "npm run dev"

:: Wait a few seconds for Vite to initialize
timeout /t 5 /nobreak >nul

echo [2/2] Launching Application Interface...
echo       (This will also start the Backend Server automatically)
echo.

:: Start Electron (which starts Laravel/PHP internally)
call npm run electron

:: Cleanup: Try to close the Vite server window when the app closes
taskkill /fi "windowtitle eq PPM_Vite_Server" /f >nul 2>&1

echo.
echo ===================================================
echo            Application Terminated
echo ===================================================
pause
