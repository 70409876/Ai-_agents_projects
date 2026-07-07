# 🦙 Installing Ollama - Complete Guide

## Current Error
```
Model llama3.2:3b not found: 404 page not found
```

**Root Cause:** Ollama is not installed on your system.

---

## 📥 Step 1: Download Ollama

### Windows Installation

1. **Go to:** https://ollama.com/download
2. **Click:** "Download for Windows"
3. **Run:** `OllamaSetup.exe`
4. **Follow** the installation wizard

> ⏱️ **Installation takes ~2-3 minutes**

---

## ✅ Step 2: Verify Installation

After installation completes:

1. **Open a NEW terminal** (Command Prompt or PowerShell)
2. **Run:**
   ```cmd
   ollama --version
   ```
3. **Expected output:**
   ```
   ollama version 0.x.x
   ```

> ⚠️ **Important:** You MUST restart your terminal after installation!

---

## 📦 Step 3: Pull the AI Model

Download the Llama 3.2 model (required for CrewAI):

```cmd
ollama pull llama3.2:3b
```

**What this does:**
- Downloads ~2GB AI model
- Takes 5-10 minutes depending on internet speed
- Shows progress bar

**Expected output:**
```
pulling manifest
pulling 8eeb52dfb3bb... 100% ▕████████████████▏ 2.0 GB
pulling 73b313b5552d... 100% ▕████████████████▏  1.4 KB
pulling 0ba8f0e314b4... 100% ▕████████████████▏  12 KB
pulling 56bb8bd477a5... 100% ▕████████████████▏   96 B
pulling 1a4c3c319823... 100% ▕████████████████▏  485 B
verifying sha256 digest
writing manifest
success
```

---

## 🚀 Step 4: Start Ollama Server

Ollama usually starts automatically after installation. To verify:

```cmd
ollama list
```

**Expected output:**
```
NAME            ID              SIZE      MODIFIED
llama3.2:3b     8eeb52dfb3bb    2.0 GB    2 minutes ago
```

If Ollama is not running, start it manually:

```cmd
ollama serve
```

> 💡 **Tip:** Keep this terminal open while using the app

---

## 🧪 Step 5: Test Ollama

Test that Ollama works:

```cmd
ollama run llama3.2:3b "Hello, how are you?"
```

**Expected:** You should get an AI response!

---

## 🔄 Step 6: Restart Your Backend

Now that Ollama is ready:

1. **Stop your backend server** (Ctrl+C)
2. **Start it again:**
   ```cmd
   cd c:\Users\Aakhy\OneDrive\Desktop\data__lens\backend
   python api_server.py
   ```
3. **Upload a dataset** in the frontend
4. **Ask a question** - CrewAI will now work! 🎉

---

## 🐛 Troubleshooting

### "ollama: command not found"
- ✅ **Solution:** Restart your terminal after installation
- ✅ **Alternative:** Log out and log back into Windows

### "Model not found: 404"
- ✅ **Solution:** Run `ollama pull llama3.2:3b`
- ✅ **Verify:** Run `ollama list` to see installed models

### "Connection refused"
- ✅ **Solution:** Run `ollama serve` in a separate terminal
- ✅ **Check:** Ollama should be in your system tray

### Slow download
- ⏳ Model is 2GB - be patient!
- 📶 Check your internet connection
- 🔄 If interrupted, run `ollama pull llama3.2:3b` again

---

## 📋 Quick Checklist

- [ ] Download Ollama from https://ollama.com/download
- [ ] Install Ollama
- [ ] Restart terminal
- [ ] Run `ollama --version` to verify
- [ ] Run `ollama pull llama3.2:3b` to download model
- [ ] Run `ollama list` to confirm model is installed
- [ ] Restart backend server
- [ ] Test with a question in the frontend

---

## 🎯 Alternative Models (Optional)

If `llama3.2:3b` is too large or slow, you can try:

```cmd
# Smaller model (1.5GB)
ollama pull llama3.2:1b

# Larger, more capable model (4.7GB)
ollama pull llama3.2:7b
```

Then update `backend/config.yaml`:
```yaml
llm:
  default_model: "llama3.2:1b"  # or "llama3.2:7b"
```

---

## ✅ Success Indicators

You'll know it's working when:

1. ✅ `ollama list` shows `llama3.2:3b`
2. ✅ Backend starts without errors
3. ✅ You see "🚀 Initializing RAG Crew..." in backend logs
4. ✅ Questions get AI-powered responses (not basic pandas stats)
5. ✅ You see agent execution logs in the backend terminal

---

## 📞 Need Help?

If you're still stuck:
1. Share the exact error message
2. Show output of `ollama list`
3. Show output of `ollama --version`
