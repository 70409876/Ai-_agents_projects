# DataLens - AI Analytics Platform

A full-stack application for data analysis with AI-powered insights.

## Project Structure

```
pythonAPP/
├── app/                    # Next.js App Router
│   ├── api/               # Next.js API routes (proxies to Python backend)
│   ├── layout.tsx
│   └── page.tsx
├── backend/               # Python FastAPI backend
│   ├── main.py            # FastAPI application
│   ├── data_io.py         # Data input/output
│   ├── agents.py          # AI agent logic
│   ├── viz.py             # Visualization data generation
│   ├── config.py          # Configuration
│   └── requirements.txt   # Python dependencies
├── components/            # React components
├── lib/                   # Utilities and API client
└── package.json           # Node.js dependencies
```

## Setup Instructions

### 1. Frontend Setup (Next.js)

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will run on `http://localhost:3000`

### 2. Backend Setup (Python)

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run FastAPI server
python main.py
# OR
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will run on `http://localhost:8000`

### 3. Environment Variables

Create `.env.local` in the root directory:

```env
PYTHON_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## API Endpoints

### Backend (Python FastAPI)

- `POST /api/upload` - Upload dataset file
- `POST /api/analyze` - Analyze data based on query
- `GET /` - Health check

### Frontend API Routes (Next.js)

- `POST /api/upload` - Proxy to Python backend
- `POST /api/analyze` - Proxy to Python backend

## Usage

1. Start both frontend and backend servers
2. Open `http://localhost:3000` in your browser
3. Upload a CSV or Excel file
4. Ask questions about your data
5. Get AI-powered insights with visualizations

## Development

### Frontend
- Uses Next.js 14 with App Router
- TypeScript for type safety
- TailwindCSS for styling
- Recharts for visualizations

### Backend
- FastAPI for REST API
- Pandas for data processing
- Modular architecture for easy extension

## Notes

- The backend uses in-memory storage for datasets (use a database in production)
- Update `agents.py` with your actual AI/LLM integration
- Customize `viz.py` for your visualization needs
- Add authentication and authorization as needed
