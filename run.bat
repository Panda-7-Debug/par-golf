@echo off
REM Par — one-click dev launcher.
REM Installs deps on first run, starts the dev server, and opens the browser.

setlocal
cd /d "%~dp0"

where pnpm >nul 2>&1
if errorlevel 1 (
  echo pnpm is not installed. Installing globally via npm...
  call npm install -g pnpm
  if errorlevel 1 (
    echo Failed to install pnpm. Install Node.js from https://nodejs.org first.
    pause
    exit /b 1
  )
)

if not exist "node_modules" (
  echo Installing dependencies ^(first run only^)...
  call pnpm install
  if errorlevel 1 (
    echo pnpm install failed.
    pause
    exit /b 1
  )
)

REM Open the browser after a short delay (so the server has time to start)
start "" cmd /c "timeout /t 4 >nul && start http://localhost:3000"

echo.
echo Starting Par dev server at http://localhost:3000
echo Press Ctrl+C to stop.
echo.
call pnpm dev

endlocal
