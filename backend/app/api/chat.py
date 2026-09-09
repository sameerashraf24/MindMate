from fastapi import APIRouter

from backend.app.schemas.chat import ChatRequest, ChatResponse


router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("/", response_model=ChatResponse)
def chat(request: ChatRequest):
    return ChatResponse(
        response=f"MindMate received your message: {request.message}",
        conversationId=request.conversationId,
    )