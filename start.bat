@echo off
title Raghebati - Setup & Run
cd /d "%~dp0"

echo ============================================
echo  Raghebati - install, database, run
echo ============================================

echo.
echo [1/3] Installing dependencies...
call npm install
if errorlevel 1 goto :error

echo.
echo [2/3] Setting up the database...
call npm run db:setup
if errorlevel 1 goto :error

echo.
echo [3/3] Starting the app...
start "Raghebati Dev Server" cmd /k "npm run dev"

echo Waiting for the server to start...
:waitloop
powershell -NoProfile -Command "try { $null = Invoke-WebRequest -Uri 'http://localhost:3000' -UseBasicParsing -TimeoutSec 2; exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
    timeout /t 2 /nobreak >nul
    goto waitloop
)

echo Server is ready. Opening http://localhost:3000
start http://localhost:3000
goto :eof

:error
echo.
echo Setup failed. Check the error message above.
pause
