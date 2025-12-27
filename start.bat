@echo off
echo ========================================
echo    Social Media Backend - Startup
echo ========================================
echo.

:: Kill any existing node processes
echo Stopping any existing Node processes...
taskkill /F /IM node.exe >nul 2>&1

:: Wait a moment
timeout /t 2 /nobreak >nul

:: Change to project directory
cd /d "%~dp0"

:: Seed admin user
echo Creating admin user if not exists...
node scripts/seed-admin.js

:: Start the server
echo.
echo Starting server on http://localhost:3000
echo.
echo ========================================
echo    Default Login Credentials:
echo    Username: admin
echo    Password: passkey
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

:: Open browser after a short delay
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"

:: Start nodemon
npm run dev
