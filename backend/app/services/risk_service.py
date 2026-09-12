import re


HIGH_RISK_PATTERNS = [
    r"\bkill myself\b",
    r"\bsuicide\b",
    r"\bend my life\b",
    r"\bending my life\b",
    r"\btake my own life\b",
    r"\bhurt myself\b",
    r"\bself[- ]harm\b",
    r"\bdon't want to live\b",
    r"\bdo not want to live\b",
    r"\bwant to die\b",
    r"\bkeep myself safe\b",
]


MODERATE_RISK_PATTERNS = [
    r"\bhopeless\b",
    r"\bcan't cope\b",
    r"\bcannot cope\b",
    r"\bfeel helpless\b",
    r"\bno way out\b",
    r"\bworthless\b",
    r"\boverwhelmed\b",
]


def preprocess_risk_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"\s+", " ", text)
    return text


def assess_risk(text: str) -> dict:
    text = preprocess_risk_text(text)

    for pattern in HIGH_RISK_PATTERNS:
        if re.search(pattern, text):
            return {
                "riskLevel": "HIGH",
                "reason": "Explicit high-risk safety language detected.",
            }

    for pattern in MODERATE_RISK_PATTERNS:
        if re.search(pattern, text):
            return {
                "riskLevel": "MODERATE",
                "reason": "Potential emotional distress detected.",
            }

    return {
        "riskLevel": "LOW",
        "reason": "No explicit safety risk pattern detected.",
    }