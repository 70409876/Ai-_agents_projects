import yaml
from pathlib import Path
from types import SimpleNamespace
from functools import cached_property


class Config:
    def __init__(self, config_path="config.yaml"):
        with open(config_path, 'r') as f:
            self._data = yaml.safe_load(f)
        self.config = self._to_namespace(self._data)

    def _to_namespace(self, data):
        if isinstance(data, dict):
            return SimpleNamespace(**{k: self._to_namespace(v) for k, v in data.items()})
        elif isinstance(data, list):
            return [self._to_namespace(item) for item in data]
        else:
            return data

    def get(self, path: str, default=None):
        """🚀 MAGIC: config.get('llm.query_analyzer') → 'ollama/llama3.2:3b'"""
        keys = path.split('.')
        obj = self.config

        for key in keys:
            if isinstance(obj, SimpleNamespace) and hasattr(obj, key):
                obj = getattr(obj, key)
            elif isinstance(obj, dict) and key in obj:
                obj = obj[key]
            else:
                return default
        return obj

    def __getattr__(self, name):
        """Fallback: config.QUERY_ANALYZER_MODEL → searches YAML automatically"""
        # Try direct flat access first
        if hasattr(self.config, name):
            return getattr(self.config, name)

        # Auto-map common patterns
        mappings = {
            'QUERY_ANALYZER_MODEL': 'llm.query_analyzer',
            'RAG_MODEL': 'llm.rag_researcher',
            'SCHEMA_MODEL': 'llm.schema_extractor',
            'CODE_MODEL': 'llm.code_architect',
            'EXEC_MODEL': 'llm.code_validator',
            'INSIGHT_MODEL': 'llm.insight_synthesizer',
            'DOCS_PATH': 'system.docs_path',
            'VECTOR_STORE_PATH': 'system.vector_store_path',
            'MAX_RPM': 'system.max_rpm'
        }

        if name in mappings:
            return self.get(mappings[name])

        # Generic fallback
        return self.get(name.replace('_', '.'))


# Global instance
config = Config()
