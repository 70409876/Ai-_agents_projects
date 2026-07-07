import os
# Load environment variables from .env file
from dotenv import load_dotenv
load_dotenv()

# Verify local Ollama is configuration
print(f"[OK] Local Ollama configuration loaded")

os.environ["CREWAI_TELEMETRY_OPT_OUT"] = "true"
os.environ["OTEL_SDK_DISABLED"] = "true"
os.environ["OTEL_LOGS_EXPORTER"] = "none"

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import pandas as pd
from pathlib import Path
from typing import Optional, List, Dict, Any
import uuid
import uvicorn
import json

app = FastAPI(title="DataLens API Server")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create necessary directories
DATASETS_DIR = Path("./datasets")
DOCUMENTS_DIR = Path("./documents")
CHROMA_DB_DIR = Path("./chroma_db")

DATASETS_DIR.mkdir(exist_ok=True)
DOCUMENTS_DIR.mkdir(exist_ok=True)
CHROMA_DB_DIR.mkdir(exist_ok=True)

# In-memory storage for dataset metadata
datasets_store: Dict[str, Dict[str, Any]] = {}

# Global crew instance
crew = None


class AnalyzeRequest(BaseModel):
    dataset_id: str
    query: str
    conversation_history: Optional[List[Dict[str, str]]] = None


def process_dataset_file(file_path: Path) -> Dict[str, Any]:
    """Process uploaded dataset and extract metadata"""
    try:
        # Read the file based on extension
        if file_path.suffix.lower() == '.csv':
            df = pd.read_csv(file_path)
        elif file_path.suffix.lower() in ['.xlsx', '.xlsm']:
            df = pd.read_excel(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_path.suffix}")
        
        # Extract metadata
        metadata = {
            "rows": len(df),
            "columns": df.columns.tolist(),
            "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
            "preview": df.head(5).to_dict(orient='records'),
            "summary": df.describe().to_dict() if len(df) > 0 else {}
        }
        
        return metadata
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")


def save_dataset_to_documents(file_path: Path, dataset_id: str):
    """Copy dataset to documents folder for RAG processing"""
    try:
        # Create a text representation of the dataset for RAG
        if file_path.suffix.lower() == '.csv':
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)
        
        # Save as both CSV (for easy reading) and TXT (for RAG)
        csv_path = DOCUMENTS_DIR / f"{dataset_id}.csv"
        txt_path = DOCUMENTS_DIR / f"{dataset_id}.txt"
        
        # Save CSV
        df.to_csv(csv_path, index=False)
        
        # Create a text summary for RAG
        with open(txt_path, 'w', encoding='utf-8') as f:
            f.write(f"Dataset: {file_path.name}\n")
            f.write(f"Dataset ID: {dataset_id}\n")
            f.write(f"Rows: {len(df)}\n")
            f.write(f"Columns: {', '.join(df.columns.tolist())}\n\n")
            f.write("Column Information:\n")
            for col in df.columns:
                f.write(f"- {col}: {df[col].dtype}\n")
            f.write(f"\nFirst 10 rows:\n")
            f.write(df.head(10).to_string())
            f.write(f"\n\nStatistical Summary:\n")
            f.write(df.describe().to_string())
        
        print(f"Dataset saved to documents: {csv_path.name}, {txt_path.name}")
        
    except Exception as e:
        print(f"Warning: Could not save to documents folder: {e}")


@app.get("/")
async def root():
    return {
        "status": "DataLens API Server Running",
        "version": "1.0.0",
        "crew_initialized": crew is not None,
        "datasets_loaded": len(datasets_store)
    }


@app.post("/api/upload")
async def upload_dataset(files: List[UploadFile] = File(...)):
    """Upload and process multiple dataset files (CSV, XLSX, XLSM)"""
    results = []
    
    for file in files:
        try:
            # Validate file type
            valid_extensions = ['.csv', '.xlsx', '.xlsm']
            file_ext = Path(file.filename).suffix.lower()
            
            if file_ext not in valid_extensions:
                results.append({
                    "success": False,
                    "filename": file.filename,
                    "error": f"Invalid file type. Supported: {', '.join(valid_extensions)}"
                })
                continue
            
            # Generate unique dataset ID
            dataset_id = str(uuid.uuid4())
            
            # Save uploaded file
            file_path = DATASETS_DIR / f"{dataset_id}_{file.filename}"
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            print(f" File saved: {file_path.name}")
            
            # Process the dataset
            metadata = process_dataset_file(file_path)
            
            # Store dataset info
            datasets_store[dataset_id] = {
                "id": dataset_id,
                "filename": file.filename,
                "file_path": str(file_path),
                "rows": metadata["rows"],
                "columns": metadata["columns"],
                "dtypes": metadata["dtypes"],
                "preview": metadata["preview"],
                "summary": metadata["summary"]
            }
            
            # Save to documents folder for RAG access
            save_dataset_to_documents(file_path, dataset_id)
            
            print(f"[OK] Dataset processed: {file.filename} ({metadata['rows']} rows, {len(metadata['columns'])} columns)")
            
            results.append({
                "success": True,
                "dataset_id": dataset_id,
                "filename": file.filename,
                "rows": metadata["rows"],
                "columns": metadata["columns"],
                "message": f"Dataset uploaded successfully with {metadata['rows']} rows"
            })
            
        except Exception as e:
            print(f" Upload error for {file.filename}: {e}")
            results.append({
                "success": False,
                "filename": file.filename,
                "error": str(e)
            })
    
    # Return results
    successful = sum(1 for r in results if r["success"])
    failed = len(results) - successful
    
    return {
        "success": successful > 0,
        "uploads": results,
        "summary": {
            "total": len(results),
            "successful": successful,
            "failed": failed
        }
    }



@app.post("/api/analyze")
async def analyze_data(request: AnalyzeRequest):
    """Analyze dataset using RAG crew"""
    global crew
    
    try:
        # Validate dataset exists
        if request.dataset_id not in datasets_store:
            raise HTTPException(
                status_code=404,
                detail=f"Dataset not found: {request.dataset_id}"
            )
        
        dataset_info = datasets_store[request.dataset_id]
        
        # Initialize crew if not already done
        if crew is None:
            print(" Initializing RAG Crew...")
            try:
                from crew import RAGCrew
                crew = RAGCrew()
                print("[OK] Crew initialized successfully!")
            except Exception as e:
                print(f" Crew initialization failed: {e}")
                raise HTTPException(
                    status_code=500,
                    detail=f"Failed to initialize RAG crew: {str(e)}"
                )
        
        # Prepare context for the crew
        context = f"""
Dataset Information:
- Filename: {dataset_info['filename']}
- Dataset ID: {request.dataset_id}
- Rows: {dataset_info['rows']}
- Columns: {', '.join(dataset_info['columns'])}

User Query: {request.query}
"""
        
        if request.conversation_history:
            context += "\n\nConversation History:\n"
            for msg in request.conversation_history[-3:]:  # Last 3 messages for context
                context += f"{msg['role']}: {msg['content']}\n"
        
        print(f"[ANALYZING] Query: {request.query}")
        
        # Run the crew analysis
        try:
            result = crew.analyze(context)
            
            # Extract the result content
            if hasattr(result, 'raw'):
                analysis_result = result.raw
            elif hasattr(result, 'output'):
                analysis_result = result.output
            else:
                analysis_result = str(result)
            
            print(f"[OK] Analysis complete!")
            
            # Try to parse if it's JSON
            payload = None
            try:
                if isinstance(analysis_result, str) and (analysis_result.strip().startswith('{') or analysis_result.strip().startswith('[')):
                    payload = json.loads(analysis_result)
            except:
                pass
            
            return {
                "success": True,
                "content": analysis_result,
                "payload": payload,
                "dataset_info": {
                    "filename": dataset_info['filename'],
                    "rows": dataset_info['rows'],
                    "columns": dataset_info['columns']
                }
            }
            
        except Exception as e:
            print(f" Analysis error: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Analysis failed: {str(e)}"
            )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f" Request error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/datasets")
async def list_datasets():
    """List all uploaded datasets"""
    return {
        "success": True,
        "datasets": [
            {
                "id": ds["id"],
                "filename": ds["filename"],
                "rows": ds["rows"],
                "columns": ds["columns"]
            }
            for ds in datasets_store.values()
        ]
    }


@app.get("/api/datasets/{dataset_id}")
async def get_dataset_info(dataset_id: str):
    """Get detailed information about a specific dataset"""
    if dataset_id not in datasets_store:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    return {
        "success": True,
        "dataset": datasets_store[dataset_id]
    }


if __name__ == "__main__":
    print(" Starting DataLens API Server on http://localhost:8000")
    print(" Upload datasets to /api/upload")
    print(" Analyze data at /api/analyze")
    uvicorn.run(app, host="0.0.0.0", port=8000)
