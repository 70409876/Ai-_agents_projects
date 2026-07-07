"""
Test script to verify Google Gemini API configuration
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

print("=" * 60)
print("Testing Google Gemini API Configuration")
print("=" * 60)

# Check API key
api_key = os.getenv("GOOGLE_API_KEY")
if api_key:
    print(f"[OK] API Key loaded: {api_key[:10]}...{api_key[-4:]}")
else:
    print("[ERROR] API Key not found!")
    exit(1)

# Test Google Gemini connection
print("\nTesting connection to Google Gemini API...")
try:
    from google import genai
    from google.genai import types
    
    # Configure the API
    client = genai.Client(api_key=api_key)
    
    # Send a test prompt - using correct model name
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents='Say "Hello from Google Gemini!" in one sentence.'
    )
    
    print(f"[OK] Google Gemini Response: {response.text}")
    print("\n" + "=" * 60)
    print("SUCCESS! Google Gemini API is working correctly!")
    print("=" * 60)
    
except ImportError:
    print("[ERROR] google-generativeai package not installed!")
    print("Install it with: pip install google-generativeai")
    exit(1)
except Exception as e:
    print(f"[ERROR] Google Gemini Error: {e}")
    print("\nTroubleshooting:")
    print("   1. Verify your API key is correct")
    print("   2. Check your internet connection")
    print("   3. Visit: https://aistudio.google.com/apikey")
    exit(1)
