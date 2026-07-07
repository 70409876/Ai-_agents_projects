from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class QuerySubtasks(BaseModel):
    subtasks: List[str] = Field(description="2-4 analysis subtasks")
    data_needed: List[str] = Field(description="Required columns/files")


class DocumentFindings(BaseModel):
    available_files: List[str] = Field(description="List of all files discovered in ./documents/")
    relevant_files: List[str] = Field(description="Files used for this specific analysis")

    # Switch from Any to a more descriptive structure to guide the LLM
    extracted_data_summary: str = Field(
        description="A concise 500-word summary of key data points, trends, and specific values found."
    )

    column_metadata: Dict[str, str] = Field(
        description="Map of { 'column_name': 'sample_value_and_type' } for technical mapping."
    )

    business_context: str = Field(
        description="The 'Why' behind this data. How does it relate to the user's business question?"
    )

    sources: List[str] = Field(
        default=[],
        description="Exact file paths or URLs used, for Perplexity-style inline citations [web:102]."
    )

class SchemaDict(BaseModel):
    data_schema: Dict[str, str] = Field(description="{'column': 'meaning (type)'}")
    relationships: Optional[List[str]] = None


class CodeOutput(BaseModel):
    code: str = Field(description="Complete executable Python code")
    requirements: List[str] = Field(default=["pandas", "plotly"])

class InsightsReport(BaseModel):
    summary: str
    recommendations: List[str]
    risks: List[str]
class CodeExecutionResult(BaseModel):
    status: str = Field(description="SUCCESS | ERROR | FIXED | RETRY_LIMIT")
    executed_code: str = Field(description="Final working code that ran")
    execution_output: str = Field(description="Console output, stats, insights")
    charts_generated: List[str] = Field(default=[], description="Chart titles/descriptions")
    errors_encountered: List[str] = Field(default=[], description="Error messages from failed attempts")
    key_metrics: Optional[dict] = Field(default=None, description="Extracted numbers: mean, max, trends")
    retry_count: int = Field(default=0, description="Number of fix attempts")
    ready_for_insights: bool = Field(default=True, description="True if analysis complete")