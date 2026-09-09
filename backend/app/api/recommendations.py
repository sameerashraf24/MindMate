from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import verify_firebase_token
from app.services.preferences_service import (
    get_user_preferences,
)
from app.services.recommendation_service import (
    generate_recommendations,
)


router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"],
)


class RecommendationRequest(BaseModel):
    intent: str
    emotion: str
    riskLevel: str


@router.get("/")
def get_recommendations(
    decoded_token: dict = Depends(verify_firebase_token),
    request: RecommendationRequest | None = None,
):
    """
    Generate personalized recommendations for
    the authenticated user.
    """

    if request is None:
        request = RecommendationRequest(
            intent="General conversation",
            emotion="Neutral",
            riskLevel="LOW",
        )

    user_id = decoded_token["uid"]

    try:
        # Load the user's saved preferences.
        user_preferences = get_user_preferences(
            user_id=user_id,
        )

        # Generate recommendations using the
        # detected intent, emotion, risk level,
        # and user preferences.
        recommendations = generate_recommendations(
            intent=request.intent,
            emotion=request.emotion,
            risk_level=request.riskLevel,
            user_preferences=user_preferences,
        )

        return {
            "recommendations": recommendations,
        }

    except Exception as exc:
        print(
            f"RECOMMENDATIONS ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate recommendations.",
        )