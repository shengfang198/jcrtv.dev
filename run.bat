@echo off
setlocal
cd /d "%~dp0"
title JCREATV portfolio

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 22 or newer, then run this again.
  pause
  exit /b 1
)

rem The contact API always uses port 8787, and Vite sends /api there.
rem If it is taken, the portfolio is most likely already running in another window.
netstat -ano | findstr /R /C:":8787 .*LISTENING" >nul
if not errorlevel 1 (
  echo Port 8787 is already in use. Close the window that is running the portfolio, then run this again.
  pause
  exit /b 1
)

rem Install when packages are missing or do not match package.json, such as after a pull.
call npm ls --depth=0 >nul 2>&1
if errorlevel 1 (
  echo Installing or updating packages...
  call npm install
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
)

echo Starting the site and the API. The browser opens when the site is ready.
echo Press Ctrl+C in this window to stop both.

rem Same as "npm run dev", but Vite opens the browser itself, on whichever port
rem it gets (5173, or the next free one when another project is using it).
call npx concurrently -k "node server/index.js" "vite --open"
endlocal
