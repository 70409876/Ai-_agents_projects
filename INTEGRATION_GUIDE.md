# DataLens - Backend & Frontend Integration Guide

## 🚀 Quick Start

### Prerequisites
- Python 3.8+ with all dependencies installed
- Node.js 18+ and npm
- Ollama running locally (for RAG crew)

### Starting the Application

#### 1. Start Backend Server
```bash
cd backend
python api_server.py
```
The backend will start on **http://localhost:8000**

#### 2. Start Frontend Server
```bash
cd frontend
npm run dev
```
The frontend will start on **http://localhost:3000**

#### 3. Access the Application
Open your browser and navigate to: **http://localhost:3000**

---

## 📊 How It Works

### Upload Flow
1. Click the upload button in the frontend
2. Select a CSV, XLSX, or XLSM file (max 50MB)
3. Frontend sends file to `/api/upload`
4. Backend processes the file with pandas
5. Dataset is saved and metadata extracted
6. Dataset is added to RAG documents folder
7. Frontend displays dataset info and ready for queries

### Analysis Flow
1. Type your question in the chat input
2. Frontend sends query + dataset_id to `/api/analyze`
3. Backend initializes RAG crew (if needed)
4. Crew analyzes the query using RAG tools and agents
5. Backend returns analysis results
6. Frontend displays the response

---

## 🔧 API Endpoints

### `POST /api/upload`
Upload a dataset file

**Request:**
- `file`: multipart/form-data file upload

**Response:**
```json
{
  "success": true,
  "dataset_id": "uuid-string",
  "filename": "data.csv",
  "rows": 1000,
  "columns": ["col1", "col2", "col3"],
  "message": "Dataset uploaded successfully"
}
```

### `POST /api/analyze`
Analyze data using RAG crew

**Request:**
```json
{
  "dataset_id": "uuid-string",
  "query": "What are the key insights?",
  "conversation_history": [
    {"role": "user", "content": "previous question"},
    {"role": "assistant", "content": "previous answer"}
  ]
}
```

**Response:**
```json
{
  "success": true,
  "content": "Analysis results...",
  "payload": { /* optional structured data */ },
  "dataset_info": {
    "filename": "data.csv",
    "rows": 1000,
    "columns": ["col1", "col2"]
  }
}
```

### `GET /api/datasets`
List all uploaded datasets

### `GET /api/datasets/{dataset_id}`
Get detailed info about a specific dataset

---

## 📁 Directory Structure

```
data__lens/
├── backend/
│   ├── api_server.py          # Main API server (NEW)
│   ├── crew.py                # RAG crew configuration
│   ├── agents.py              # Agent definitions
│   ├── tasks.py               # Task definitions
│   ├── rag_tools.py           # RAG tools
│   ├── config.yaml            # Configuration
│   ├── datasets/              # Uploaded datasets (created automatically)
│   ├── documents/             # RAG documents (created automatically)
│   └── chroma_db/             # Vector store (created automatically)
│
└── frontend/
    ├── app/
    │   ├── page.tsx           # Main application
    │   └── api/
    │       ├── upload/        # Upload proxy endpoint
    │       └── analyze/       # Analysis proxy endpoint
    ├── components/            # React components
    ├── lib/
    │   ├── api.ts            # API client
    │   └── api-client.ts     # API wrapper
    └── .env.local            # Environment config (NEW)
```

---

## 🐛 Troubleshooting

### Backend won't start
- Ensure all Python dependencies are installed: `pip install -r requirements.txt`
- Check if port 8000 is available
- Verify Ollama is running

### Frontend can't connect to backend
- Ensure backend is running on port 8000
- Check `.env.local` has correct `PYTHON_BACKEND_URL`
- Restart frontend dev server after changing `.env.local`

### Upload fails
- Check file format (CSV, XLSX, XLSM only)
- Verify file size is under 50MB
- Check backend console for detailed errors

### Analysis fails
- Ensure dataset was uploaded successfully
- Check if RAG crew initialized properly
- Verify Ollama is running and accessible
- Check backend logs for crew errors

---

## 🔐 Environment Variables

### Frontend (.env.local)
```bash
PYTHON_BACKEND_URL=http://localhost:8000
```

### Backend (.env)
```bash
OPENAI_API_KEY=not-needed-for-ollama
```

---

## 📝 Notes

- The backend uses Ollama for local LLM inference
- Datasets are stored in `backend/datasets/` directory
- RAG documents are stored in `backend/documents/` directory
- Vector embeddings are stored in `backend/chroma_db/` directory
- All telemetry and tracking is disabled for privacy

---

## 🎯 Next Steps

1. Upload your first dataset
2. Ask questions about your data
3. Explore different types of analysis queries
4. Check the RAG crew's multi-agent workflow in action

Enjoy analyzing your data with DataLens! 🎉
