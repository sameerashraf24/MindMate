import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types


# Load backend/.env explicitly
BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_FILE)


GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is not configured."
    )


client = genai.Client(
    api_key=GEMINI_API_KEY
)


def generate_response(
    message: str,
    intent: str,
    emotion: str,
    risk_level: str,
) -> str:
    prompt = f"""
You are MindMate, an AI-powered student mental wellness
and support assistant.

The user is a college student seeking support.

User message:
{message}

Detected intent:
{intent}

Detected emotion:
{emotion}

Risk level:
{risk_level}

Instructions:
- Provide a supportive, empathetic, and practical response.
- Do not diagnose mental health conditions.
- Do not claim to be a doctor, therapist, or emergency service.
- Focus on appropriate student wellness support.
- Keep the response clear and concise.
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            automatic_function_calling=types.AutomaticFunctionCallingConfig(
                disable=True
            )
        ),
    )

    return response.text