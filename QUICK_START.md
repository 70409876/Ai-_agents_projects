# 🚀 Quick Start Guide - DataLens

## Choose Your Method

### Method 1: PowerShell (Recommended for Windows 10/11)

**Backend:**
```powershell
cd backend
.\start_backend.ps1
```

**Frontend (in a new terminal):**
```powershell
cd frontend
.\start_frontend.ps1
```

### Method 2: Command Prompt (If PowerShell has issues)

**Backend:**
```cmd
cd backend
start_backend.bat
```

**Frontend (in a new terminal):**
```cmd
cd frontend
start_frontend.bat
```

### Method 3: Double-Click (Easiest!)

1. Navigate to `backend` folder
2. Double-click `start_backend.bat` or `start_backend.ps1`
3. Navigate to `frontend` folder
4. Double-click `start_frontend.bat` or `start_frontend.ps1`

---

## If You Get "Execution Policy" Error in PowerShell

Run PowerShell as Administrator and execute:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then try running the `.ps1` scripts again.

**OR** just use the `.bat` files instead - they work without any special permissions!

---

## What Each Script Does

### Backend Scripts
- ✅ Creates Python virtual environment (if needed)
- ✅ Activates the virtual environment
- ✅ Installs all Python dependencies
- ✅ Creates necessary folders (datasets, documents, chroma_db)
- ✅ Starts the API server on http://localhost:8000

### Frontend Scripts
- ✅ Installs npm dependencies (if needed)
- ✅ Starts Next.js dev server on http://localhost:3000

---

## Access the Application

Once both servers are running:
1. Open your browser
2. Go to: **http://localhost:3000**
3. Upload a CSV or Excel file
4. Start asking questions about your data!

---

## Troubleshooting

### "python is not recognized"
- Install Python from https://www.python.org/downloads/
- Make sure to check "Add Python to PATH" during installation

### "npm is not recognized"
- Install Node.js from https://nodejs.org/
- Restart your terminal after installation

### Port already in use
- **Backend (8000)**: Close any other apps using port 8000
- **Frontend (3000)**: Close any other Next.js apps

### Virtual environment issues
- Delete the `venv` folder and run the script again
- It will recreate the virtual environment from scratch

---

## Need More Help?

Check the detailed guides:
- `INTEGRATION_GUIDE.md` - Complete setup and API documentation
- `walkthrough.md` - Step-by-step integration walkthrough

Enjoy using DataLens! 🎉
