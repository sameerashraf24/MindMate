from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.users import router as users_router
from app.api.chat import router as chat_router
from app.api.preferences import router as preferences_router
from app.api.resources import router as resources_router
from app.api.consent import router as consent_router
from app.api.recommendations import (
    router as recommendations_router,
)


app = FastAPI(
    title="MindMate API",
    description="Backend API for the MindMate student mental wellness support system.",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "https://mindmate-cc481.web.app",
        "https://mindmate-cc481.firebaseapp.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(users_router)
app.include_router(chat_router)
app.include_router(preferences_router)
app.include_router(resources_router)
app.include_router(consent_router)
app.include_router(recommendations_router)


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "MindMate API",
    }