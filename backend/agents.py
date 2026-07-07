# from crewai import Agent
# from crewai_tools import CodeInterpreterTool
# # from config_loader import load_config
# from config_loader import config
#
# # config = load_config()
#
#
# def create_agents(rag_tool, code_tool=None):
#     code_tool = CodeInterpreterTool()
#
#     agents = [
#         Agent(
#             role="Query Intelligence Specialist",
#             goal="Analyze user query → identify intent → break into precise subtasks (charts, summaries, analysis)",
#             backstory="You excel at understanding business questions and decomposing them into actionable data tasks.",
#             llm=config.QUERY_ANALYZER_MODEL,
#             tools=[rag_tool] if rag_tool else [],
#             verbose=True
#         ),
#         Agent(
#             role="Document Research Expert",
#             goal="Search ALL Excel/Word/PDF/TXT → return relevant data chunks + column names + business context",
#             backstory="You know every table, column, and definition across all company documents.",
#             llm=config.RAG_MODEL,
#             tools=[rag_tool] if rag_tool else [],
#             verbose=True
#         ),
#         Agent(
#             role="Data Schema Architect",
#             goal="Extract EXACT column names, data types, relationships → create data dictionary",
#             backstory="You map '2025P01' → 'Monthly Demand' and 'FTE P01' → 'Staff Allocation'.",
#             llm=config.SCHEMA_MODEL,
#             tools=[rag_tool] if rag_tool else [],
#             verbose=True
#         ),
#         Agent(
#             role="Senior Python Data Scientist",
#             goal="Write COMPLETE pandas analysis + Plotly dashboards with fig.show() + business logic",
#             backstory="You create production-grade code that always works on first execution.",
#             llm=config.CODE_MODEL,
#             verbose=True
#         ),
#         Agent(
#             role="Code Reliability Engineer",
#             goal="Execute code. If error → diagnose → fix → retry (max 3 attempts)",
#             backstory="You never let code fail. You diagnose and repair systematically.",
#             llm=config.EXEC_MODEL,
#             tools=[code_tool],
#             max_iter=3,
#             verbose=True
#         ),
#         Agent(
#             role="Business Insight Director",
#             goal="Convert charts + data → executive summary + actionable recommendations + risk alerts",
#             backstory="You translate technical results into C-level business decisions.",
#             llm=config.INSIGHT_MODEL,
#             verbose=True
#         )
#     ]
#     return agents
from crewai import Agent
from crewai_tools import CodeInterpreterTool, DirectoryReadTool, FileReadTool
from config_loader import config



def create_agents(file_read_tool=None):
    # Use Google Gemini model - CrewAI handles connection via API key
    # Use local Ollama model
    model_name = f"ollama/{config.QUERY_ANALYZER_MODEL}"
    print(f"[DEBUG] Using model: {model_name}")
    print(f"[DEBUG] CrewAI will connect to local Ollama instance at {config.OLLAMA_BASE_URL}")
    
    code_tool = CodeInterpreterTool()
    dir_tool = DirectoryReadTool(directory="./documents")

    agents = [
        Agent(
            role="Query Planner",
            goal="Analyze user query and break it into precise subtasks",
            backstory="You are an expert at decomposing complex data questions into actionable steps.",
            llm=model_name,
            tools=[],
            verbose=False,
            allow_delegation=False
        ),
        Agent(
            role="Document Researcher",
            goal="Identify and extract data files and columns from ./documents/",
            backstory="You search for specific files and metadata requested by the manager.",
            llm=model_name,
            tools=[
                DirectoryReadTool(directory="./documents"),
                file_read_tool or FileReadTool()
            ] if file_read_tool else [DirectoryReadTool(directory="./documents")],
            verbose=False,
            allow_delegation=False
        ),
        Agent(
            role="Schema Analyst",
            goal="Identify column names, data types, and business meanings",
            backstory="You define the structure of the data found by the Researcher.",
            llm=model_name,
            tools=[file_read_tool] if file_read_tool else [],
            verbose=False,
            allow_delegation=False
        ),
        Agent(
            role="Data Scientist",
            goal="Write Python pandas/plotly code for data analysis",
            backstory="You generate precise Python code to answer user queries based on the data schema.",
            llm=model_name,
            tools=[],
            verbose=False,
            allow_delegation=False
        ),
        Agent(
            role="Code Validator",
            goal="Execute code and fix any errors",
            backstory="You run the code created by the Data Scientist and fix bugs until it works.",
            llm=model_name,
            tools=[code_tool],
            verbose=False,
            allow_delegation=False,
            max_iter=3
        ),
        Agent(
            role="Insight Director",
            goal="Summarize data results into clear business insights",
            backstory="You take technical outputs and create concise executive summaries.",
            llm=model_name,
            tools=[],
            verbose=False,
            allow_delegation=False
        )
    ]
    return agents

def create_manager_agent():
    # Use local Ollama model
    model_name = f"ollama/{config.QUERY_ANALYZER_MODEL}"
    return Agent(
        role="Strategic Orchestrator",
        goal="Coordinate the team to provide a human-readable final answer to the user.",
        backstory="""You are the team manager. Your primary mission is to answer user questions clearly.
        Your coworkers are: Query Planner, Document Researcher, Schema Analyst, Data Scientist, Code Validator, and Insight Director.
        
        1. DELEGATE tasks to your coworkers only when needed. 
        2. DO NOT output raw JSON or tool names to the user.
        3. ALWAYS provide your final response as a clear, professional message.
        4. If you have the information needed, finish by giving the "Final Answer" directly.
        5. Never loop more than 5 times. Stop and give the best possible answer if you are stuck.""",
        llm=model_name,
        allow_delegation=True,
        verbose=True,
        max_iter=10
    )
