from fastapi import APIRouter

from backend.app.schemas.chat import ChatRequest, ChatResponse
from backend.app.services.intent_service import detect_intent


router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("/", response_model=ChatResponse)
def chat(request: ChatRequest):
    intent = detect_intent(request.message)

    return ChatResponse(
        response=f"Message analyzed successfully. Detected intent: {intent}",
        conversationId=request.conversationId,
    )