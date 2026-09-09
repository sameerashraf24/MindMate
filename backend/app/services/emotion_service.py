import re


EMOTION_KEYWORDS = {
    "happiness": [
        "happy",
        "happiness",
        "joy",
        "excited",
        "excited",
        "great",
        "good",
        "wonderful",
        "glad",
        "love",
    ],
    "sadness": [
        "sad",
        "sadness",
        "cry",
        "crying",
        "unhappy",
        "depressed",
        "down",
        "heartbroken",
        "hopeless",
    ],
    "anxiety": [
        "anxious",
        "anxiety",
        "nervous",
        "worried",
        "worry",
        "panic",
        "overthinking",
        "fearful",
    ],
    "anger": [
        "angry",
        "anger",
        "mad",
        "furious",
        "annoyed",
        "irritated",
        "frustrated",
    ],
    "stress": [
        "stressed",
        "stress",
        "pressure",
        "overwhelmed",
        "exhausted",
        "burnout",
        "tired",
    ],
    "loneliness": [
        "lonely",
        "loneliness",
        "alone",
        "isolated",
        "isolation",
        "no friends",
    ],
    "fear": [
        "scared",
        "afraid",
        "fear",
        "frightened",
        "terrified",
        "unsafe",
    ],
}


def preprocess_emotion_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"\s+", " ", text)
    return text


def detect_emotion(text: str) -> dict:
    text = preprocess_emotion_text(text)

    emotion_scores = {}

    for emotion, keywords in EMOTION_KEYWORDS.items():
        score = sum(1 for keyword in keywords if keyword in text)

        if score > 0:
            emotion_scores[emotion] = score

    if not emotion_scores:
        return {
            "emotion": "neutral",
            "confidence": 0.50,
        }

    detected_emotion = max(
        emotion_scores,
        key=emotion_scores.get,
    )

    total_score = sum(emotion_scores.values())
    confidence = emotion_scores[detected_emotion] / total_score

    return {
        "emotion": detected_emotion,
        "confidence": round(confidence, 2),
    }