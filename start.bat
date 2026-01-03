@echo off
title FILE RENAMER - Startup
cls

echo.
echo ================================
echo FILE RENAMER - STARTUP
echo ================================
echo.

REM Get the directory where this script is located
set SCRIPT_DIR=%~dp0

REM Start Backend Server
echo Starting Backend Server...
cd /d "%SCRIPT_DIR%backend"
start "Backend Server" cmd /k "%SCRIPT_DIR%backend\venv\Scripts\python.exe" run.py

REM Wait for backend to start
timeout /t 3 /nobreak

REM Start Frontend Server
echo Starting Frontend Server...
cd /d "%SCRIPT_DIR%frontend"
start "Frontend Server" cmd /k "python -m http.server 8000"

echo.
echo ================================
echo FILE RENAMER IS READY!
echo ================================
echo.
echo URLs:
echo   Backend API: http://localhost:5000/api
echo   Frontend: http://localhost:8000
echo.
echo Open your browser at http://localhost:8000
echo.
pause
