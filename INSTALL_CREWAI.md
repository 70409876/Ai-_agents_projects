# 🚀 Full CrewAI Installation Guide

## Step 1: Install Microsoft C++ Build Tools

### Download and Install

1. **Download** from: https://visualstudio.microsoft.com/visual-cpp-build-tools/
   - Click "Download Build Tools"
   - Run the downloaded `vs_BuildTools.exe`

2. **In the Visual Studio Installer:**
   - Select **"Desktop development with C++"**
   - On the right side, make sure these are checked:
     - MSVC v143 - VS 2022 C++ x64/x86 build tools
     - Windows 10/11 SDK
     - C++ CMake tools for Windows
   
3. **Click Install**
   - This will download ~6GB
   - Installation takes 10-15 minutes

4. **RESTART YOUR COMPUTER** after installation completes

---

## Step 2: Install Full CrewAI Dependencies

After restarting, open **Command Prompt** (not PowerShell to avoid execution policy issues):

```cmd
cd c:\Users\Aakhy\OneDrive\Desktop\data__lens\backend

REM Activate virtual environment
venv\Scripts\activate

REM Upgrade pip
python -m pip install --upgrade pip

REM Install setuptools (already done, but just in case)
pip install setuptools wheel

REM Install CrewAI and core dependencies
pip install crewai==0.11.2
pip install langchain==0.1.20
pip install langchain-community==0.0.38

REM Install ChromaDB (this will compile with C++ tools)
pip install chromadb==0.4.24

REM Install remaining dependencies
pip install -r requirements_basic.txt
```

---

## Step 3: Verify Installation

Check if ChromaDB installed successfully:

```cmd
python -c "import chromadb; print('ChromaDB installed successfully!')"
```

Check if CrewAI works:

```cmd
python -c "import crewai; print('CrewAI installed successfully!')"
```

---

## Step 4: Switch to Full API Server

1. **Stop the basic server** (Ctrl+C in the terminal running it)

2. **Start the full server:**
   ```cmd
   python api_server.py
   ```

3. **Check the startup message** - it should say:
   ```
   🚀 Starting DataLens API Server on http://localhost:8000
   ```

---

## Step 5: Test in Frontend

1. Make sure frontend is still running on http://localhost:3000
2. Upload a dataset
3. Ask a question like: "What are the key insights from this data?"
4. You should see the CrewAI agents working:
   ```
   🚀 Initializing RAG Crew...
   ✅ Crew initialized successfully!
   🔍 Analyzing query: ...
   ✅ Analysis complete!
   ```

---

## Troubleshooting

### ChromaDB compilation fails
- Make sure C++ Build Tools are fully installed
- Restart your computer
- Try installing just chromadb: `pip install chromadb==0.4.24`

### "No module named 'crewai'"
- Make sure virtual environment is activated (you should see `(venv)` in terminal)
- Reinstall: `pip install crewai==0.11.2`

### CrewAI initialization fails
- Check if Ollama is running
- Verify documents folder exists
- Check backend console for detailed error messages

---

## Quick Command Summary

```cmd
REM After installing C++ Build Tools and restarting:

cd c:\Users\Aakhy\OneDrive\Desktop\data__lens\backend
venv\Scripts\activate
pip install crewai==0.11.2 langchain==0.1.20 chromadb==0.4.24
python api_server.py
```

---

## What You'll Get

✅ **Full 6-Agent RAG System** - Multi-agent analysis  
✅ **AI-Powered Insights** - Intelligent data analysis  
✅ **Vector Store Search** - ChromaDB for document retrieval  
✅ **Ollama Integration** - Local LLM inference  
✅ **Advanced Reasoning** - CrewAI agent collaboration  

Good luck! 🎉
