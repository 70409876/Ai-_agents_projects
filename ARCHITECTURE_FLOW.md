# DataLens: End-to-End Architecture Flow

This document maps the complete journey from a user's data upload to the final AI-generated insights.

## 🗺️ Master Project Flow Chart

The following chart illustrates the logic shared between the **Frontend (Next.js)** and **Backend (FastAPI + CrewAI)**.

```mermaid
flowchart TD
    %% User Entry
    Start(["User Interaction"]) --> UploadNode{"Upload Data?"}
    
    %% Upload Path
    UploadNode -- Yes --> FE_Select["Frontend: Select CSV/Excel"]
    FE_Select --> BE_Proxy["Frontend Proxy: POST /api/upload"]
    BE_Proxy --> BE_Save["Backend: Save to /datasets"]
    BE_Save --> BE_Meta["Backend: Extract Schema via Pandas"]
    BE_Meta --> BE_Docs["Backend: Save RAG Text to /documents"]
    BE_Docs --> FE_Confirm["Frontend: Show Data Preview"]
    
    %% Analysis Path
    UploadNode -- No (Analyze) --> FE_Input["Frontend: User Types Query"]
    FE_Input --> BE_Analyze["Backend: POST /api/analyze"]
    
    %% Agent Orchestration Zone
    subgraph "AI Agent Orchestration (CrewAI)"
        BE_Analyze --> Manager["Strategic Orchestrator"]
        Manager --> Researcher["Researcher: Find Files/Columns"]
        Researcher --> Schema["Schema Analyst: Map Meanings"]
        Schema --> Scientist["Data Scientist: Write Python"]
        Scientist --> Validator["Validator: Run Code"]
        
        %% Loop for errors
        Validator -- "Error Found" --> Scientist
        
        Validator -- "Success" --> Insights["Insight Director: Business Summary"]
        Insights --> Manager
    end
    
    %% Response Path
    Manager --> BE_Resp["Backend: Return JSON Response"]
    BE_Resp --> FE_Render["Frontend: Render Charts & Text"]
    FE_Render --> End(["Goal Achieved"])

    %% Styling
    classDef frontend fill:#E3F2FD,stroke:#2196F3,stroke-width:2px;
    classDef backend fill:#FFF3E0,stroke:#FF9800,stroke-width:2px;
    classDef agent fill:#F3E5F5,stroke:#9C27B0,stroke-width:2px;
    
    class FE_Select,FE_Input,FE_Render,FE_Confirm frontend;
    class BE_Proxy,BE_Save,BE_Meta,BE_Docs,BE_Analyze,BE_Resp backend;
    class Manager,Researcher,Schema,Scientist,Validator,Insights agent;
```

---

## 💻 Frontend Flow: Query to Output

This diagram details the React state management and UI lifecycle during an analysis request.

```mermaid
flowchart LR
    subgraph "app/page.tsx"
        Input["User Input"] --> SetLoading["Set Loading: true"]
        SetLoading --> API_Ref["Call lib/api.ts"]
        API_Ref --> Wait{"Wait for Response"}
        Wait --> Success["On Success"]
        Wait --> Error["On Error"]
        
        Success --> SetState["Update Conversation State"]
        SetState --> Render["Render MessageBubble / ChartCard"]
        Render --> SetLoadingFalse["Set Loading: false"]
        
        Error --> ShowToast["Show Error Notification"]
        ShowToast --> SetLoadingFalse
    end
```

---

## ⚙️ Backend Flow: Process Logic

This diagram focuses on how the FastAPI server orchestrates the analysis internally.

```mermaid
flowchart TD
    subgraph "api_server.py"
        Req["Receive POST /api/analyze"] --> Valid{"Validate dataset_id"}
        Valid -- No --> Err404["Return 404"]
        Valid -- Yes --> GetMeta["Retrieve Dataset Metadata"]
        GetMeta --> InitCrew["Initialize/Get RAGCrew Instance"]
    end
    
    subgraph "crew.py"
        InitCrew --> Context["Prepare String Context"]
        Context --> Kickoff["crew.kickoff"]
        
        subgraph "Hierarchical Loop"
            Kickoff --> Manager["Strategic Orchestrator"]
            Manager <--> Agents["Specialized Agents"]
        end
        
        Agents --> Result["Capture Final Output"]
    end
    
    Result --> Format["Format JSON Response"]
    Format --> Resp["Send Response back to Frontend"]
```

## 🛠️ System Components

### 1. Frontend Layer (Next.js)
- **UI Components**: `ChartCard.tsx`, `TableCard.tsx`, `ChatArea.tsx`.
- **API Communication**: Uses `lib/api-client.ts` to talk to the Python backend.

### 2. Backend Layer (FastAPI)
- **API Server**: `api_server.py` handles the primary HTTP requests.
- **Storage**: 
    - `/datasets`: Raw original files.
    - `/documents`: Cleaned text versions for AI RAG processing.
    - `/chroma_db`: Vector database for intelligent search.

### 3. Intelligence Layer (CrewAI + Ollama)
- **Agents**: Defined in `backend/agents.py`.
- **Tasks**: Orchestrated in `backend/tasks.py`.
- **Execution**: The `Data Scientist` agent writes code which is run in a secure sandbox by the `Code Validator`.

---

## 💡 How to View
If you don't see the diagrams above, ensure your markdown viewer supports **Mermaid**. 
- In VS Code, install the **Markdown Preview Mermaid Support** extension.
- On GitHub, these diagrams render automatically.
