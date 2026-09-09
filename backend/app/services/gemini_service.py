import os
from pathlib import Path
from typing import Any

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
    context: dict[str, Any] | None = None,
) -> str:
    """
    Generate a supportive response using Gemini and the
    context supplied by the Context Engine.
    """

    context = context or {}

    current_message = context.get(
        "current_message",
        message,
    )

    conversation_history = context.get(
        "conversation_history",
        [],
    )

    user_preferences = context.get(
        "user_preferences",
        {},
    )

    history_text = "\n".join(
        f"{item.get('sender', 'unknown')}: "
        f"{item.get('content', '')}"
        for item in conversation_history[-10:]
    )

    preferences_text = "\n".join(
        f"{key}: {value}"
        for key, value in user_preferences.items()
    )

    prompt = f"""
You are MindMate, an AI-powered student mental wellness
and support assistant.

The user is a college student seeking support.

Current user message:
{current_message}

Detected intent:
{intent}

Detected emotion:
{emotion}

Risk level:
{risk_level}

Recent conversation:
{history_text or "No previous conversation available."}

User preferences:
{preferences_text or "No user preferences available."}

Instructions:
- Provide a supportive, empathetic, and practical response.
- Use the recent conversation when it is relevant.
- Respect the user's preferences when provided.
- Adapt the response naturally to the conversation context.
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