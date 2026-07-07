# DataLens Backend Startup Script (PowerShell) - Python 3.12 Compatible
# This script uses Python 3.12 specifically for CrewAI compatibility

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "DataLens Backend Setup and Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check Python version
Write-Host "Checking Python version..." -ForegroundColor Yellow
$pythonVersion = python --version 2>&1
Write-Host "Found: $pythonVersion" -ForegroundColor Cyan

# Extract version number
if ($pythonVersion -match "Python (\d+)\.(\d+)") {
    $majorVersion = [int]$matches[1]
    $minorVersion = [int]$matches[2]
    
    if ($majorVersion -eq 3 -and ($minorVersion -lt 10 -or $minorVersion -gt 13)) {
        Write-Host ""
        Write-Host "⚠️  WARNING: CrewAI requires Python 3.10-3.13" -ForegroundColor Red
        Write-Host "   Your Python version: $pythonVersion" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Please install Python 3.12 from:" -ForegroundColor Yellow
        Write-Host "   https://www.python.org/downloads/" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "After installing Python 3.12:" -ForegroundColor Yellow
        Write-Host "1. Make sure it's added to PATH" -ForegroundColor White
        Write-Host "2. You may need to use 'py -3.12' instead of 'python'" -ForegroundColor White
        Write-Host "3. Delete the 'venv' folder and run this script again" -ForegroundColor White
        Write-Host ""
        
        $continue = Read-Host "Continue anyway? (y/N)"
        if ($continue -ne "y" -and $continue -ne "Y") {
            exit 1
        }
    }
    else {
        Write-Host "✅ Python version is compatible!" -ForegroundColor Green
    }
}
Write-Host ""

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to create virtual environment" -ForegroundColor Red
        Write-Host "Please ensure Python 3.10-3.13 is installed" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "Virtual environment created successfully!" -ForegroundColor Green
    Write-Host ""
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow

try {
    & ".\venv\Scripts\Activate.ps1"
}
catch {
    Write-Host "PowerShell execution policy preventing activation." -ForegroundColor Yellow
    Write-Host "Attempting to bypass for this session..." -ForegroundColor Yellow
    
    try {
        Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
        & ".\venv\Scripts\Activate.ps1"
    }
    catch {
        Write-Host "ERROR: Could not activate virtual environment" -ForegroundColor Red
        Write-Host "Please run this script from Command Prompt instead:" -ForegroundColor Yellow
        Write-Host "  start_backend.bat" -ForegroundColor Cyan
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host "Virtual environment activated!" -ForegroundColor Green
Write-Host ""

# Check if dependencies are installed
Write-Host "Checking dependencies..." -ForegroundColor Yellow
$fastApiInstalled = python -c "import fastapi" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Installing dependencies from requirements.txt..." -ForegroundColor Yellow
    Write-Host "This may take several minutes..." -ForegroundColor Yellow
    Write-Host ""
    
    python -m pip install --upgrade pip --quiet
    python -m pip install -r requirements.txt
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host ""
        Write-Host "ERROR: Failed to install dependencies" -ForegroundColor Red
        Write-Host ""
        Write-Host "This is likely due to Python version incompatibility." -ForegroundColor Yellow
        Write-Host "CrewAI 1.7.2 requires Python 3.10-3.13" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Solutions:" -ForegroundColor Cyan
        Write-Host "1. Install Python 3.12 from https://www.python.org/downloads/" -ForegroundColor White
        Write-Host "2. Delete the 'venv' folder" -ForegroundColor White
        Write-Host "3. Run this script again" -ForegroundColor White
        Write-Host ""
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "Dependencies installed successfully!" -ForegroundColor Green
    Write-Host ""
}
else {
    Write-Host "Dependencies already installed!" -ForegroundColor Green
    Write-Host ""
}

# Create necessary directories
if (-not (Test-Path "datasets")) { New-Item -ItemType Directory -Path "datasets" | Out-Null }
if (-not (Test-Path "documents")) { New-Item -ItemType Directory -Path "documents" | Out-Null }
if (-not (Test-Path "chroma_db")) { New-Item -ItemType Directory -Path "chroma_db" | Out-Null }

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting DataLens API Server..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Server will be available at: http://localhost:8000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the server
python api_server.py
