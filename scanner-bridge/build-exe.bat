@echo off
setlocal

cd /d "%~dp0.."

echo Building Scanner Bridge EXE...
call npm.cmd run scanner:build-exe

if errorlevel 1 (
    echo.
    echo Build failed.
    exit /b 1
)

echo.
echo Done: scanner-bridge\dist\scanner-bridge-setup.exe
