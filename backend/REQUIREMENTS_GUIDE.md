# Requirements Installation Guide

## Quick Start

Install all dependencies with:

```bash
pip install -r requirements.txt
```

## What's Included

This `requirements.txt` contains **all dependencies** needed to run the DataLens backend with full CrewAI RAG functionality.

### Core Components:

- **FastAPI** - Web framework
- **CrewAI 1.9.3** - Multi-agent AI system
- **Ollama Integration** - Local LLM via langchain-ollama
- **ChromaDB** - Vector database for RAG
- **Pandas** - Data processing
- **Document Processing** - PDF, DOCX, Excel support

### Total Dependencies: ~100 packages

## Installation Steps

### 1. Prerequisites

- Python 3.12+
- Ollama installed and running
- Microsoft C++ Build Tools (for ChromaDB)

### 2. Create Virtual Environment (Recommended)

```bash
python -m venv venv
venv\Scripts\activate  # Windows
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

**Note:** Installation may take 5-10 minutes due to large packages like ChromaDB and PyTorch dependencies.

### 4. Verify Installation

```bash
python -c "import crewai; import chromadb; import langchain_ollama; print('All imports successful!')"
```

## Troubleshooting

### ChromaDB Installation Fails

**Error:** `error: Microsoft Visual C++ 14.0 or greater is required`

**Solution:** Install [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)

### Ollama Not Found

**Error:** `Model llama3.2:3b not found: 404`

**Solution:**
```bash
ollama pull llama3.2:3b
```

### Version Conflicts

If you see dependency conflicts, they are usually warnings and can be ignored if the server runs successfully.

## Production Deployment

For production, you may want to:

1. **Remove development tools:**
   - Remove `watchfiles` (only needed for auto-reload)
   - Remove `docker` and `kubernetes` if not using containers

2. **Pin all versions:**
   - Current file already has all versions pinned for reproducibility

3. **Use pip-compile:**
   ```bash
   pip install pip-tools
   pip-compile requirements.txt
   ```

## Old Requirements Files

Previous requirement files have been moved to `old_requirements/` folder:
- `requirements_basic.txt`
- `requirements_minimal.txt`
- `requirements_simple.txt`

These are kept as backup but are no longer needed.

## Updating Dependencies

To update a specific package:

```bash
pip install --upgrade package-name
pip freeze > requirements.txt
```

**Warning:** Be careful updating CrewAI, LangChain, or ChromaDB as they have specific version requirements.

## Minimal Installation (Not Recommended)

If you want to install only core dependencies without optional features:

```bash
# Core only (no Docker, Kubernetes, monitoring)
pip install fastapi uvicorn crewai crewai-tools chromadb pandas openpyxl python-multipart
```

**Note:** This minimal install may break some features.
