@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install LTS, then run this again.
  start "" https://nodejs.org
  pause
  exit /b 1
)
node start.mjs
pause
