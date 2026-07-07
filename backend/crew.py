from crewai import Crew, Process, Agent
# from crewai_tools import CodeInterpreterTool
from rag_tools import DocumentProcessor
from agents import create_agents, create_manager_agent
from tasks import create_tasks, create_router_task
from config_loader import config
#
#
# class RAGCrew:
#     def __init__(self):
#         print("Initializing 6-Agent RAG Crew...")
#
#         # Create tools FIRST
#         self.processor = DocumentProcessor(
#             config.DOCS_PATH,
#             config.VECTOR_STORE_PATH
#         )
#         self.rag_tool = self.processor.create_rag_tool()
#         self.code_tool = CodeInterpreterTool()
#
#         # Pass TOOLS to agents
#         self.agents = create_agents(self.rag_tool, self.code_tool)
#         self.tasks = create_tasks(self.agents)
#
#         self.crew = Crew(
#             agents=self.agents,
#             tasks=self.tasks,
#             process=Process.sequential,
#             verbose=True,
#             max_rpm=config.MAX_RPM
#         )
#         print("Crew ready!")
#
#     def analyze(self, question):
#         return self.crew.kickoff(inputs={"question": question})

class RAGCrew:
    def __init__(self):
        print("Initializing 6-Agent RAG Crew...")
        processor = DocumentProcessor(config.DOCS_PATH, config.VECTOR_STORE_PATH)
        file_read_tool = processor.create_rag_tool()

        self.agents = create_agents(file_read_tool)
        self.tasks = create_tasks(self.agents)

        self.manager = create_manager_agent()
        self.router_task = create_router_task(self.manager)

        self.crew = Crew(
            agents=self.agents,
            tasks=[self.router_task],  # Start with the router task
            process=Process.hierarchical,  # Strategic routing
            manager_agent=self.manager,
            verbose=True,
            max_rpm=100,  # No RPM limits for local Ollama
            memory=False,  # Keep memory disabled to avoid OpenAI dependency
            cache=True,
        )
        print("[OK] Crew ready!")

    def analyze(self, question):
        """Run analysis on question with timeout"""
        print(f"[ANALYZING] Starting analysis for: {question}")
        try:
            result = self.crew.kickoff(inputs={"question": question})
            return result
        except Exception as e:
            print(f"[ERROR] Crew execution failed: {e}")
            raise
