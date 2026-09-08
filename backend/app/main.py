from fastapi import FastAPI

app = FastAPI(
    title="MindMate API",
    description="Backend API for the MindMate student mental wellness support system.",
    version="1.0.0",
)


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "MindMate API",
    }