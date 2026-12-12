@echo off
cd /d "%~dp0"
set PORT=3001
where node >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:3001/
  node server.mjs
) else (
  echo Node.js not found. Install it from https://nodejs.org and run this file again.
  pause
)
