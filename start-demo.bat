@echo off
rem Digital School demo - starts a local server and opens the browser. No internet needed.
cd /d "%~dp0"
title Digital School demo

if not exist "dist\index.html" (
  if exist "package.json" (
    echo Building the demo for the first time...
    call npm install || goto :fail
    call npm run build || goto :fail
  ) else (
    echo dist\index.html is missing.
    goto :fail
  )
)

where node >nul 2>nul
if %errorlevel%==0 (
  node scripts\serve-dist.mjs
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  echo Node.js not found - using Python instead.
  start "" http://localhost:4321/
  python -m http.server 4321 --bind 127.0.0.1 --directory dist
  goto :eof
)

echo Neither Node.js nor Python was found.
echo Install Node.js from nodejs.org, or serve the "dist" folder with any static web server.

:fail
pause
