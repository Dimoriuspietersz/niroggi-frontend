@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 18 or newer and add it to PATH.
  pause
  exit /b 1
)

if not defined FRONTEND_PORT set "FRONTEND_PORT=3000"
echo Starting Niroggi frontend on http://localhost:%FRONTEND_PORT%
node server.js

if errorlevel 1 pause
