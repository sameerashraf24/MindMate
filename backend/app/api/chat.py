from fastapi import APIRouter

from backend.app.schemas.chat import ChatRequest, ChatResponse
from backend.app.services.intent_service import detect_intent
from backend.app.services.emotion_service import detect_emotion
from backend.app.services.risk_service import assess_risk
from backend.app.services.response_policy import get_response_policy
from backend.app.services.gemini_service import generate_response
from backend.app.services.safety_filter import apply_safety_filter


router = APIRouter(prefix="/chat", tags=["Chat"])


CRISIS_RESPONSE = (
    "I'm really sorry you're going through this. "
    "You don't have to handle this alone. "
    "Please reach out to someone you trust and stay with them if possible. "
    "If you feel you may hurt yourself or are in immediate danger, "
    "please contact your local emergency services or a crisis helpline now."
)


@router.post("/", response_model=ChatResponse)
def chat(request: ChatRequest):
    # Step 1: Detect intent
    intent = detect_intent(request.message)

    # Step 2: Detect emotion
    emotion_result = detect_emotion(request.message)

    # Step 3: Assess safety risk
    risk_result = assess_risk(request.message)

    # Step 4: Determine response policy
    response_policy = get_response_policy(
        risk_result["riskLevel"]
    )

    # Step 5: Handle HIGH-risk messages without Gemini
    if not response_policy["allow_generative_response"]:
        response_text = CRISIS_RESPONSE

    # Step 6: Generate Gemini response for LOW/MODERATE risk
    else:
        generated_response = generate_response(
            message=request.message,
            intent=intent,
            emotion=emotion_result["emotion"],
            risk_level=risk_result["riskLevel"],
        )

        # Step 7: Validate Gemini output
        response_text = apply_safety_filter(
            generated_response
        )

    return {
        "response": response_text,
        "conversationId": request.conversationId,
        "intent": intent,
        "emotion": emotion_result["emotion"],
        "emotionConfidence": emotion_result["confidence"],
        "riskLevel": risk_result["riskLevel"],
    }