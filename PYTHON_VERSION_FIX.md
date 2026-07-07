# 🔧 Python Version Fix Guide

## Problem

You have **Python 3.14.2**, but CrewAI 1.7.2 requires **Python 3.10-3.13**.

```
ERROR: Could not find a version that satisfies the requirement crewai==1.7.2
```

## Solution: Install Python 3.12

### Step 1: Download Python 3.12

1. Go to: https://www.python.org/downloads/
2. Download **Python 3.12.x** (latest 3.12 version)
3. Run the installer

### Step 2: Installation Options

**IMPORTANT:** During installation:
- ✅ **Check "Add Python 3.12 to PATH"**
- ✅ Choose "Customize installation"
- ✅ Install for all users (optional)
- ✅ Install to: `C:\Python312` (recommended)

### Step 3: Verify Installation

Open a **NEW** terminal and run:
```powershell
py -3.12 --version
```

You should see: `Python 3.12.x`

### Step 4: Clean Up and Retry

```powershell
cd c:\Users\Aakhy\OneDrive\Desktop\data__lens\backend

# Delete the old virtual environment
Remove-Item -Recurse -Force venv

# Create new venv with Python 3.12
py -3.12 -m venv venv

# Activate it
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Start the server
python api_server.py
```

---

## Alternative: Use Python Launcher

If you have multiple Python versions installed, use the Python Launcher:

```powershell
# Check available Python versions
py --list

# Use Python 3.12 specifically
py -3.12 -m venv venv
```

---

## Quick Commands

### Delete old venv and start fresh:
```powershell
cd backend
Remove-Item -Recurse -Force venv
py -3.12 -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python api_server.py
```

### Or use the updated startup script:
```powershell
cd backend
.\start_backend.ps1
```

The updated script now checks your Python version and gives helpful warnings!

---

## Verify Python Version in Virtual Environment

After activating the venv:
```powershell
python --version
```

Should show Python 3.10, 3.11, 3.12, or 3.13 (NOT 3.14)

---

## Still Having Issues?

### Option 1: Use Conda/Miniconda

```bash
# Install Miniconda from: https://docs.conda.io/en/latest/miniconda.html

# Create environment with Python 3.12
conda create -n datalens python=3.12
conda activate datalens
pip install -r requirements.txt
python api_server.py
```

### Option 2: Use pyenv-win

```powershell
# Install pyenv-win from: https://github.com/pyenv-win/pyenv-win

# Install Python 3.12
pyenv install 3.12.0
pyenv local 3.12.0

# Then proceed normally
python -m venv venv
```

---

## Summary

**The issue:** Python 3.14 is too new for CrewAI 1.7.2

**The fix:** Install Python 3.12 and use it to create your virtual environment

**Quick fix:**
1. Install Python 3.12
2. Delete `venv` folder
3. Run `py -3.12 -m venv venv`
4. Run the startup script

Need help? Check the error messages in the updated startup script for guidance!
