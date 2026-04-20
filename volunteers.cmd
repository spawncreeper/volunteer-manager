@echo off
setlocal

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or not on PATH.
  echo Install Node.js from https://nodejs.org and then run this command again.
  exit /b 1
)

start "" http://localhost:3000
node server.js
