import os
os.environ["OPENAI_API_KEY"] = "not-needed-for-ollama"  # Dummy key bypass
os.environ["CREWAI_TELEMETRY_OPT_OUT"] = "true"        # CrewAI-specific telemetry disable
os.environ["OTEL_SDK_DISABLED"] = "true"               # Disables ALL OpenTelemetry globally
os.environ["OTEL_LOGS_EXPORTER"] = "none"             # Stops OpenTelemetry log exports

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import shutil
from pathlib import Path
import uvicorn


app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# Create directories
os.makedirs("./documents", exist_ok=True)
os.makedirs("./chroma_db", exist_ok=True)

crew = None


@app.get("/")
async def root():
    return {"status": "6-Agent RAG Ready", "crew": crew is not None}


@app.post("/upload")
async def upload_docs(file: UploadFile = File(...)):
    file_path = Path("./documents") / file.filename
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"status": "success", "path": str(file_path)}


@app.post("/analyze")
async def analyze_query(question: str = Form(...)):
    global crew
    try:
        if crew is None:
            print("Initializing 6-Agent RAG Crew...")
            from crew import RAGCrew
            crew = RAGCrew()
            print("Crew ready!")

        print(f" Analyzing: {question}")
        result = crew.analyze(question)
        print(" Analysis complete!")
        return {"status": "success", "result": str(result)}
    except Exception as e:
        print(f" Error: {e}")
        return {"status": "error", "detail": str(e)}


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8001)
