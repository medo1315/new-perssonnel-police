@echo off
title Scanner Bridge Server
set "BRIDGE_DIR=%~dp0"
set "BRIDGE_EXE=%BRIDGE_DIR%dist\win-unpacked\Scanner Bridge.exe"
set "ELECTRON_RUN_AS_NODE="

echo Starting Scanner Bridge...
if exist "%BRIDGE_EXE%" (
    start "" "%BRIDGE_EXE%"
) else (
    node "%BRIDGE_DIR%server.js"
)
pause
