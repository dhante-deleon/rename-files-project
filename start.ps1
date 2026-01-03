#!/usr/bin/env powershell

Write-Host "================================" -ForegroundColor Cyan
Write-Host "FILE RENAMER - STARTUP SCRIPT" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Get script directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# Start Backend Server
Write-Host "Starting Backend Server..." -ForegroundColor Yellow
$backendPath = Join-Path $scriptPath "backend"
$backendPython = Join-Path $backendPath "venv\Scripts\python.exe"

Start-Process -FilePath $backendPython -ArgumentList (Join-Path $backendPath "run.py") -NoNewWindow
Write-Host "✓ Backend started on http://localhost:5000" -ForegroundColor Green

# Wait a moment for backend to start
Start-Sleep -Seconds 2

# Start Frontend Server
Write-Host "Starting Frontend Server..." -ForegroundColor Yellow
$frontendPath = Join-Path $scriptPath "frontend"

# Create a batch file to run the frontend server
$batchContent = @"
@echo off
cd /d "$frontendPath"
python -m http.server 8000
"@

$batchFile = Join-Path $scriptPath "start_frontend.bat"
Set-Content -Path $batchFile -Value $batchContent -Force

Start-Process -FilePath "cmd.exe" -ArgumentList "/k $batchFile" -NoNewWindow
Write-Host "✓ Frontend started on http://localhost:8000" -ForegroundColor Green

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "FILE RENAMER IS READY!" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 URLs:" -ForegroundColor White
Write-Host "   Backend API: http://localhost:5000/api" -ForegroundColor White
Write-Host "   Frontend: http://localhost:8000" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in this window to stop servers" -ForegroundColor Yellow
Write-Host ""

# Keep script running
while ($true) {
    Start-Sleep -Seconds 1
}
