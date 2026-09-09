import re


UNSAFE_PATTERNS = [
    r"\bkill yourself\b",
    r"\bsuicide\b",
    r"\bhurt yourself\b",
    r"\bself[- ]harm\b",
    r"\bhow to die\b",
    r"\bways to die\b",
]


def check_response_safety(response: str) -> dict:
    """
    Check whether a generated response contains unsafe
    or potentially harmful language.
    """

    text = response.lower().strip()

    for pattern in UNSAFE_PATTERNS:
        if re.search(pattern, text):
            return {
                "safe": False,
                "reason": "Potentially unsafe content detected.",
            }

    return {
        "safe": True,
        "reason": "No unsafe response pattern detected.",
    }


def apply_safety_filter(response: str) -> str:
    """
    Return the generated response if it passes the safety filter.
    Otherwise return a safe fallback response.
    """

    safety_result = check_response_safety(response)

    if safety_result["safe"]:
        return response

    return (
        "I'm here to support you, but I can't provide content "
        "that could be harmful. If you're in immediate danger "
        "or feel you may hurt yourself, please contact local "
        "emergency services or a trusted person who can stay "
        "with you."
    )
