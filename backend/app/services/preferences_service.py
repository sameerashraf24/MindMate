from datetime import datetime, timezone

from backend.app.core.firestore import get_firestore_client


def get_user_preferences(user_id: str) -> dict:
    """
    Retrieve preferences for the authenticated user.
    """

    db = get_firestore_client()

    preferences_ref = (
        db.collection("preferences")
        .document(user_id)
    )

    preferences_doc = preferences_ref.get()

    if not preferences_doc.exists:
        return {}

    preferences = preferences_doc.to_dict()

    # Do not expose internal document metadata
    preferences.pop("userId", None)

    return preferences


def save_user_preferences(
    user_id: str,
    preferences: dict,
) -> dict:
    """
    Create or update preferences for the authenticated user.
    """

    db = get_firestore_client()

    now = datetime.now(timezone.utc)

    preferences_data = {
        **preferences,
        "userId": user_id,
        "updatedAt": now,
    }

    preferences_ref = (
        db.collection("preferences")
        .document(user_id)
    )

    preferences_ref.set(
        preferences_data,
        merge=True,
    )

    return preferences_data