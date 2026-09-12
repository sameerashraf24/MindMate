from datetime import datetime, timezone
from uuid import uuid4

from app.core.firestore import get_firestore_client


def get_or_create_conversation(
    user_id: str,
    conversation_id: str | None = None,
) -> str:
    """
    Get an existing conversation owned by the user,
    or create a new conversation.
    """

    db = get_firestore_client()

    # Create a new conversation ID if one was not provided
    if not conversation_id:
        conversation_id = str(uuid4())

        now = datetime.now(timezone.utc)

        db.collection("conversations").document(
            conversation_id
        ).set(
            {
                "conversationId": conversation_id,
                "userId": user_id,
                "createdAt": now,
                "updatedAt": now,
            }
        )

        return conversation_id

    # Check existing conversation
    conversation_ref = (
        db.collection("conversations")
        .document(conversation_id)
    )

    conversation_doc = conversation_ref.get()

    # If conversation does not exist, create it
    if not conversation_doc.exists:
        now = datetime.now(timezone.utc)

        conversation_ref.set(
            {
                "conversationId": conversation_id,
                "userId": user_id,
                "createdAt": now,
                "updatedAt": now,
            }
        )

        return conversation_id

    # Make sure the conversation belongs to this user
    conversation_data = conversation_doc.to_dict()

    if conversation_data.get("userId") != user_id:
        raise PermissionError(
            "Conversation does not belong to the authenticated user."
        )

    return conversation_id


def save_message(
    user_id: str,
    conversation_id: str,
    sender: str,
    content: str,
    intent: str | None = None,
    emotion: str | None = None,
    emotion_confidence: float | None = None,
    risk_level: str | None = None,
):
    """
    Save a chat message to Firestore.
    """

    db = get_firestore_client()

    message_id = str(uuid4())
    now = datetime.now(timezone.utc)

    message_data = {
        "messageId": message_id,
        "conversationId": conversation_id,
        "userId": user_id,
        "sender": sender,
        "content": content,
        "timestamp": now,
    }

    if intent is not None:
        message_data["intent"] = intent

    if emotion is not None:
        message_data["emotion"] = emotion

    if emotion_confidence is not None:
        message_data["emotionConfidence"] = emotion_confidence

    if risk_level is not None:
        message_data["riskLevel"] = risk_level

    db.collection("messages").document(
        message_id
    ).set(message_data)

    # Update conversation timestamp
    db.collection("conversations").document(
        conversation_id
    ).update(
        {
            "updatedAt": now,
        }
    )

    return message_data


def get_recent_messages(
    user_id: str,
    conversation_id: str,
    limit: int = 20,
):
    """
    Retrieve recent messages belonging to the authenticated user.
    """

    db = get_firestore_client()

    conversation_ref = (
        db.collection("conversations")
        .document(conversation_id)
    )

    conversation_doc = conversation_ref.get()

    if not conversation_doc.exists:
        return []

    conversation_data = conversation_doc.to_dict()

    if conversation_data.get("userId") != user_id:
        raise PermissionError(
            "Conversation does not belong to the authenticated user."
        )

    message_docs = (
        db.collection("messages")
        .where(
            "conversationId",
            "==",
            conversation_id,
        )
        .limit(limit)
        .stream()
    )

    messages = [
        document.to_dict()
        for document in message_docs
    ]

    messages.sort(
        key=lambda item: item.get("timestamp")
    )

    return messages


def get_user_conversations(
    user_id: str,
    limit: int = 20,
):
    """
    Retrieve recent conversations belonging to the authenticated user.
    """

    db = get_firestore_client()

    conversation_docs = (
        db.collection("conversations")
        .where(
            "userId",
            "==",
            user_id,
        )
        .limit(limit)
        .stream()
    )

    conversations = []

    for document in conversation_docs:
        conversation = document.to_dict()

        conversations.append(
            {
                "conversationId": conversation.get(
                    "conversationId",
                    document.id,
                ),
                "userId": conversation.get(
                    "userId"
                ),
                "createdAt": conversation.get(
                    "createdAt"
                ),
                "updatedAt": conversation.get(
                    "updatedAt"
                ),
            }
        )

    # Sort newest conversations first
    conversations.sort(
        key=lambda item: item.get("updatedAt")
        or datetime.min.replace(tzinfo=timezone.utc),
        reverse=True,
    )

    return conversations


def get_conversation_messages(
    user_id: str,
    conversation_id: str,
    limit: int = 50,
):
    """
    Retrieve messages for a specific conversation
    after verifying that the conversation belongs to the user.
    """

    db = get_firestore_client()

    conversation_ref = (
        db.collection("conversations")
        .document(conversation_id)
    )

    conversation_doc = conversation_ref.get()

    if not conversation_doc.exists:
        raise ValueError(
            "Conversation not found."
        )

    conversation_data = conversation_doc.to_dict()

    if conversation_data.get("userId") != user_id:
        raise PermissionError(
            "Conversation does not belong to the authenticated user."
        )

    message_docs = (
        db.collection("messages")
        .where(
            "conversationId",
            "==",
            conversation_id,
        )
        .limit(limit)
        .stream()
    )

    messages = [
        document.to_dict()
        for document in message_docs
    ]

    # Return messages in chronological order
    messages.sort(
        key=lambda item: item.get("timestamp")
    )

    return messages


def delete_conversation(user_id: str, conversation_id: str) -> bool:
    """
    Delete a conversation and all of its messages after verifying ownership.
    Returns True if deleted, otherwise False.
    """

    db = get_firestore_client()

    conversation_ref = (
        db.collection("conversations")
        .document(conversation_id)
    )

    conversation_doc = conversation_ref.get()

    if not conversation_doc.exists:
        return False

    conversation_data = conversation_doc.to_dict()

    if conversation_data.get("userId") != user_id:
        return False

    message_docs = (
        db.collection("messages")
        .where(
            "conversationId",
            "==",
            conversation_id,
        )
        .stream()
    )

    for message_doc in message_docs:
        db.collection("messages").document(
            message_doc.id
        ).delete()

    conversation_ref.delete()

    return True