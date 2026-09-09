import re


INTENT_KEYWORDS = {
    "academic_stress": [
        "exam",
        "exams",
        "marks",
        "grades",
        "college",
        "assignment",
        "assignments",
        "academic",
        "study pressure",
        "exam pressure",
    ],
    "study_problems": [
        "study",
        "studying",
        "concentrate",
        "concentration",
        "focus",
        "procrastinate",
        "procrastination",
        "can't study",
        "cannot study",
    ],
    "anxiety_related_support": [
        "anxious",
        "anxiety",
        "nervous",
        "panic",
        "worried",
        "worry",
        "overthinking",
    ],
    "loneliness": [
        "lonely",
        "loneliness",
        "alone",
        "no friends",
        "isolated",
        "isolation",
    ],
    "relationship_concerns": [
        "relationship",
        "boyfriend",
        "girlfriend",
        "breakup",
        "break up",
        "partner",
        "love",
    ],
    "sleep_related_concerns": [
        "sleep",
        "sleeping",
        "insomnia",
        "can't sleep",
        "cannot sleep",
        "sleepless",
    ],
    "emotional_support": [
        "sad",
        "sadness",
        "upset",
        "hurt",
        "crying",
        "cry",
        "emotion",
        "emotional",
    ],
    "self_improvement": [
        "improve",
        "self improvement",
        "motivation",
        "motivated",
        "confidence",
        "habit",
        "habits",
        "discipline",
    ],
}


def preprocess_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"\s+", " ", text)
    return text


def detect_intent(text: str) -> str:
    text = preprocess_text(text)

    for intent, keywords in INTENT_KEYWORDS.items():
        for keyword in keywords:
            if keyword in text:
                return intent

    return "general_conversation"