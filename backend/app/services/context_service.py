from typing import Any


def build_context(
    current_message: str,
    conversation_history: list[dict[str, Any]] | None = None,
    user_preferences: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Build the context that can be supplied to the response-generation layer.

    Context includes:
    - Current conversation
    - Conversation history
    - User preferences
    """

    return {
        "current_message": current_message,
        "conversation_history": conversation_history or [],
        "user_preferences": user_preferences or {},
    }


def format_context_for_prompt(context: dict[str, Any]) -> str:
    """
    Convert the context into a concise text block for Gemini.
    """

    current_message = context.get("current_message", "")
    conversation_history = context.get("conversation_history", [])
    user_preferences = context.get("user_preferences", {})

    history_text = "\n".join(
        f"{item.get('sender', 'unknown')}: {item.get('content', '')}"
        for item in conversation_history[-10:]
    )

    preferences_text = "\n".join(
        f"{key}: {value}"
        for key, value in user_preferences.items()
    )

    return f"""
Current message:
{current_message}

Recent conversation:
{history_text or "No previous conversation available."}

User preferences:
{preferences_text or "No user preferences available."}
""".strip()