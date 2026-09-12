from datetime import datetime, timezone

from app.core.firestore import get_firestore_client


def save_user_consent(
    user_id: str,
    ai_support_consent: bool,
    privacy_consent: bool,
) -> dict:
    """
    Save or update consent settings for the authenticated user.
    """

    db = get_firestore_client()

    now = datetime.now(timezone.utc)

    consent_data = {
        "userId": user_id,
        "aiSupportConsent": ai_support_consent,
        "privacyConsent": privacy_consent,
        "timestamp": now,
    }

    consent_ref = db.collection("consents").document(user_id)
    consent_ref.set(consent_data, merge=True)

    return consent_data


def get_user_consent(user_id: str) -> dict:
    """
    Retrieve the current consent record for the authenticated user.
    """

    db = get_firestore_client()

    consent_ref = db.collection("consents").document(user_id)
    consent_doc = consent_ref.get()

    if not consent_doc.exists:
        return {}

    consent = consent_doc.to_dict()

    consent.pop("userId", None)

    return consent
