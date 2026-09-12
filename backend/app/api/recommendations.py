from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import verify_firebase_token
from app.services.conversation_service import (
    get_recent_messages,
    get_user_conversations,
)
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


@router.get("/")
def get_recommendations(
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Generate personalized recommendations for
    the authenticated user.
    """

    user_id = decoded_token["uid"]

    intent = "General conversation"
    emotion = "Neutral"
    risk_level = "LOW"

    try:
        # Load the user's saved preferences.
        user_preferences = get_user_preferences(
            user_id=user_id,
        )

        # Use the user's most recent conversation context when available.
        try:
            conversations = get_user_conversations(
                user_id=user_id,
                limit=20,
            )

            if conversations:
                latest_conversation = conversations[0]
                conversation_id = latest_conversation.get(
                    "conversationId"
                )

                if conversation_id:
                    recent_messages = get_recent_messages(
                        user_id=user_id,
                        conversation_id=conversation_id,
                        limit=20,
                    )

                    for message in reversed(recent_messages):
                        if message.get("sender") != "user":
                            continue

                        message_intent = message.get("intent")
                        message_emotion = message.get("emotion")
                        message_risk_level = message.get("riskLevel")

                        if (
                            message_intent is not None
                            or message_emotion is not None
                            or message_risk_level is not None
                        ):
                            intent = (
                                message_intent
                                or intent
                                or "General conversation"
                            )
                            emotion = (
                                message_emotion
                                or emotion
                                or "Neutral"
                            )
                            risk_level = (
                                message_risk_level
                                or risk_level
                                or "LOW"
                            )
                            break
        except Exception as exc:
            print(
                f"RECOMMENDATIONS CONTEXT ERROR: "
                f"{type(exc).__name__}: {exc}",
                flush=True,
            )

        # Generate recommendations using the
        # detected intent, emotion, risk level,
        # and user preferences.
        recommendations = generate_recommendations(
            intent=intent,
            emotion=emotion,
            risk_level=risk_level,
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