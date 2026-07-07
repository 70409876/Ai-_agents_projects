
# rag_tools.py - BACK TO SIMPLE
from crewai_tools import FileReadTool
from pathlib import Path

class DocumentProcessor:
    def __init__(self, docs_path: str, vector_store_path: str):
        self.docs_path = Path(docs_path)

    def create_rag_tool(self):
        print(" Using raw FileReadTool - agent instructions handle safety")
        return FileReadTool()

# from pathlib import Path
# from crewai_tools import RagTool
#
#
# class DocumentProcessor:
#     def __init__(self, docs_path: str, vector_store_path: str):
#         self.docs_path = Path(docs_path)
#
#     def create_rag_tool(self):
#         rag_tool = RagTool()
#
#         for file_path in self.docs_path.rglob("*"):
#             if file_path.suffix.lower() in ['.xlsx', '.docx', '.pdf', '.txt']:
#                 try:
#                     print(f"Adding: {file_path.name}")
#                     rag_tool.add(data_type="file", path=str(file_path))
#                 except UnicodeDecodeError:
#                     print(f" Skipped {file_path.name} (encoding issue)")
#                     continue
#                 except Exception as e:
#                     print(f" Error adding {file_path.name}: {e}")
#                     continue
#
#         print(f" RAG Tool ready with {len(rag_tool.files)} files")
#         return rag_tool
#
# from crewai_tools import FileReadTool,tool
# from pathlib import Path
# from typing import Optional
#
#
# class DocumentProcessor:
#     def __init__(self, docs_path: str, vector_store_path: str):
#         self.docs_path = Path(docs_path)
#
#     def create_rag_tool(self):
#         print(" Creating SAFE FileReadTool - inherits BaseTool")
#
#         class SafeDocumentTool(BaseTool):
#             name: str = "Safe Document Reader"
#             description: str = """Reads ONLY ./documents/ files for analysis.
#             Args: file_path="./documents/filename.xlsx", start_line=1, line_count=None"""
#
#             def _run(self, file_path: str, start_line: int = 1, line_count: Optional[int] = None) -> str:
#                 self.docs_dir = Path("./documents")
#                 available_files = [f.name for f in self.docs_dir.glob("*") if f.is_file()]
#
#                 if not available_files:
#                     return " NO FILES in ./documents/. Upload via /upload endpoint first."
#
#                 # Block web URLs
#                 if not str(file_path).startswith("./documents/"):
#                     return f" LOCAL FILES ONLY. Available: {available_files[:3]}"
#
#                 if not Path(file_path).exists():
#                     return f" File not found: {file_path}\nAvailable: {available_files}"
#
#                 # Safe execution
#                 try:
#                     tool = FileReadTool()
#                     return tool._run(
#                         file_path=str(file_path),
#                         start_line=int(start_line),
#                         line_count=line_count
#                     )
#                 except Exception as e:
#                     return f" Read error: {str(e)[:100]}\nTry: {available_files[0] if available_files else 'Upload files'}"
#
#         return SafeDocumentTool()