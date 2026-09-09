from fastapi import APIRouter

from backend.app.schemas.chat import ChatRequest, ChatResponse
from backend.app.services.intent_service import detect_intent
from backend.app.services.emotion_service import detect_emotion
from backend.app.services.risk_service import assess_risk


router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("/", response_model=ChatResponse)
def chat(request: ChatRequest):
    # Step 1: Detect intent
    intent = detect_intent(request.message)

    # Step 2: Detect emotion
    emotion_result = detect_emotion(request.message)

    # Step 3: Assess safety risk
    risk_result = assess_risk(request.message)

    return {
        "response": "Message analyzed successfully.",
        "conversationId": request.conversationId,
        "intent": intent,
        "emotion": emotion_result["emotion"],
        "emotionConfidence": emotion_result["confidence"],
        "riskLevel": risk_result["riskLevel"],
    }