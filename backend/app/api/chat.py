from fastapi import APIRouter, Depends, HTTPException

from app.schemas.chat import ChatRequest, ChatResponse
from app.core.auth import verify_firebase_token

from app.services.intent_service import detect_intent
from app.services.emotion_service import detect_emotion
from app.services.risk_service import assess_risk
from app.services.response_policy import get_response_policy
from app.services.context_service import build_context
from app.services.gemini_service import generate_response
from app.services.safety_filter import apply_safety_filter

from app.services.conversation_service import (
    get_or_create_conversation,
    save_message,
    get_recent_messages,
    get_user_conversations,
    get_conversation_messages,
    delete_conversation,
)

from app.services.consent_service import get_user_consent

from app.services.preferences_service import (
    get_user_preferences,
)


router = APIRouter(
    prefix="/chat",
    tags=["Chat"],
)


CRISIS_RESPONSE = (
    "I'm really sorry you're feeling this distressed. "
    "Please stay with or contact a trusted person right now and ask for support. "
    "For immediate mental health support in India, call Tele-MANAS at 14416 or 1800-89-14416. "
    "If there is immediate danger, a risk of harm, or you feel unable to stay safe, "
    "contact local emergency services or seek immediate in-person help right away."
)


@router.post("/", response_model=ChatResponse)
def chat(
    request: ChatRequest,
    decoded_token: dict = Depends(verify_firebase_token),
):
    # Get authenticated Firebase user
    user_id = decoded_token["uid"]

    # Check whether the user has AI Support Consent before allowing chat.
    consent = get_user_consent(user_id)
    if not consent.get("aiSupportConsent", False):
        raise HTTPException(
            status_code=403,
            detail="AI Support Consent is required to use MindMate AI Chat.",
        )

    # Step 1: Get or create the conversation
    try:
        conversation_id = get_or_create_conversation(
            user_id=user_id,
            conversation_id=request.conversationId,
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=403,
            detail=str(exc),
        )

    # Step 2: Retrieve conversation history from Firestore
    try:
        previous_messages = get_recent_messages(
            user_id=user_id,
            conversation_id=conversation_id,
            limit=20,
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=403,
            detail=str(exc),
        )

    # Step 3: Detect intent
    intent = detect_intent(request.message)

    # Step 4: Detect emotion
    emotion_result = detect_emotion(request.message)

    # Step 5: Assess safety risk
    risk_result = assess_risk(request.message)

    # Step 6: Determine response policy
    response_policy = get_response_policy(
        risk_result["riskLevel"]
    )

    # Step 7: Load authenticated user's preferences from Firestore
    try:
        user_preferences = get_user_preferences(
            user_id=user_id,
        )
    except Exception as exc:
        print(
            f"PREFERENCES CHAT ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        # If preferences cannot be loaded,
        # continue with an empty preference set.
        user_preferences = {}

    # Step 8: Build context using conversation history
    # and authenticated user's preferences
    context = build_context(
        current_message=request.message,
        conversation_history=previous_messages,
        user_preferences=user_preferences,
    )

    # Step 9: Save user's message
    save_message(
        user_id=user_id,
        conversation_id=conversation_id,
        sender="user",
        content=request.message,
        intent=intent,
        emotion=emotion_result["emotion"],
        emotion_confidence=emotion_result["confidence"],
        risk_level=risk_result["riskLevel"],
    )

    # Step 10: Handle HIGH-risk messages without Gemini
    if not response_policy["allow_generative_response"]:
        response_text = CRISIS_RESPONSE

    # Step 11: Generate Gemini response
    else:
        generated_response = generate_response(
            message=request.message,
            intent=intent,
            emotion=emotion_result["emotion"],
            risk_level=risk_result["riskLevel"],
            context=context,
        )

        # Step 12: Validate Gemini output
        response_text = apply_safety_filter(
            generated_response
        )

    # Step 13: Save MindMate's response
    save_message(
        user_id=user_id,
        conversation_id=conversation_id,
        sender="assistant",
        content=response_text,
        intent=intent,
        emotion=emotion_result["emotion"],
        emotion_confidence=emotion_result["confidence"],
        risk_level=risk_result["riskLevel"],
    )

    # Step 14: Return response
    return {
        "response": response_text,
        "conversationId": conversation_id,
        "intent": intent,
        "emotion": emotion_result["emotion"],
        "emotionConfidence": emotion_result["confidence"],
        "riskLevel": risk_result["riskLevel"],
    }


@router.get("/conversations")
def get_conversations(
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Retrieve recent conversations for the authenticated user.
    """

    user_id = decoded_token["uid"]

    try:
        conversations = get_user_conversations(
            user_id=user_id,
            limit=20,
        )

        return {
            "conversations": conversations,
        }

    except Exception as exc:
        print(
            f"CONVERSATION LIST ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve conversations.",
        )

@router.delete("/conversations/{conversation_id}")
def delete_conversation_route(
    conversation_id: str,
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Delete a conversation belonging to the authenticated user.
    """

    user_id = decoded_token["uid"]

    deleted = delete_conversation(
        user_id=user_id,
        conversation_id=conversation_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found.",
        )

    return {
        "message": "Conversation deleted successfully.",
    }

@router.get("/conversations/{conversation_id}/messages")
def get_messages(
    conversation_id: str,
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Retrieve messages for a specific authenticated user's conversation.
    """

    user_id = decoded_token["uid"]

    try:
        messages = get_conversation_messages(
            user_id=user_id,
            conversation_id=conversation_id,
            limit=50,
        )

        return {
            "conversationId": conversation_id,
            "messages": messages,
        }

    except ValueError:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found.",
        )

    except PermissionError:
        raise HTTPException(
            status_code=403,
            detail="You do not have access to this conversation.",
        )

    except Exception as exc:
        print(
            f"CONVERSATION MESSAGE ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve conversation messages.",
        )