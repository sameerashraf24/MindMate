from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import verify_firebase_token
from app.services.consent_service import (
    get_user_consent,
    save_user_consent,
)


router = APIRouter(
    prefix="/consent",
    tags=["Consent"],
)


class ConsentRequest(BaseModel):
    aiSupportConsent: bool
    privacyConsent: bool


@router.post("/")
def save_consent(
    consent: ConsentRequest,
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Save or update consent for the authenticated user.
    """

    user_id = decoded_token["uid"]

    try:
        saved_consent = save_user_consent(
            user_id=user_id,
            ai_support_consent=consent.aiSupportConsent,
            privacy_consent=consent.privacyConsent,
        )

        return saved_consent

    except Exception as exc:
        print(
            f"CONSENT SAVE ERROR: {type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to save consent settings.",
        )


@router.get("/")
def get_consent(
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Retrieve the current consent record for the authenticated user.
    """

    user_id = decoded_token["uid"]

    try:
        consent = get_user_consent(user_id=user_id)
        return consent

    except Exception as exc:
        print(
            f"CONSENT GET ERROR: {type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve consent settings.",
        )
