"""
List available Google Gemini models
"""
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")

try:
    from google import genai
    
    client = genai.Client(api_key=api_key)
    
    print("Available Gemini models:")
    print("=" * 60)
    
    models = client.models.list()
    for model in models:
        print(f"- {model.name}")
        
except Exception as e:
    print(f"Error: {e}")
