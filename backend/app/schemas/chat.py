from pydantic import BaseModel


class ChatRequest(BaseModel):
    message: str
    conversationId: str | None = None


class ChatResponse(BaseModel):
    response: str
    conversationId: str | None = None
    intent: str
    emotion: str
    emotionConfidence: float
    riskLevel: str