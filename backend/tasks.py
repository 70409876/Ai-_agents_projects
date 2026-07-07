from crewai import Task
from models import QuerySubtasks, DocumentFindings, SchemaDict, CodeOutput, CodeExecutionResult, InsightsReport


def create_tasks(agents):
    planner, researcher, schema, scientist, validator, insights = agents

    query_analysis = Task(
        description="Plan the necessary analysis steps for: '{question}'.",
        agent=planner,
        expected_output="A list of specific data tasks to be performed.",
        name="query_analysis"
    )

    document_research = Task(
        description="Find exactly which files and columns in ./documents/ relate to: '{question}'.",
        agent=researcher,
        expected_output="Metadata about relevant files and columns.",
        name="document_research"
    )

    schema_extraction = Task(
        description="Identify data types and business meanings for the found columns for: '{question}'.",
        agent=schema,
        expected_output="A clear data schema definition.",
        name="schema_extraction"
    )

    code_generation = Task(
        description="Write Python code using pandas and plotly to analyze the data for: '{question}'.",
        agent=scientist,
        expected_output="Executable Python code snippet.",
        name="code_generation"
    )

    code_execution = Task(
        description="Execute the generated code and capture the results or fix errors.",
        agent=validator,
        expected_output="Raw data results or a successful execution status.",
        name="code_execution"
    )

    insight_synthesis = Task(
        description="Synthesize all findings into a concise, professional answer for: '{question}'.",
        agent=insights,
        expected_output="A final executive summary for the user.",
        name="insight_synthesis"
    )

    return [query_analysis, document_research, schema_extraction, code_generation, code_execution, insight_synthesis]

def create_router_task(manager_agent):
    return Task(
        description="""
        Your Goal: Deliver a complete, human-readable final answer for the query: '{question}'
        1. Coordinate with your specialists (Query Planner, Document Researcher, etc.) if internal data is needed.
        2. If you are showing columns or rows, format them as a clear table or list.
        3. NEVER show raw JSON or code snippets as your final answer to the user.
        4. When you have the data, synthesize it and output a simple, professional final response.
        """,
        agent=manager_agent,
        expected_output="A polished, human-friendly response that answers the user's question perfectly.",
        name="master_routing_task"
    )
