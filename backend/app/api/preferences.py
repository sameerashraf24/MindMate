from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.app.core.auth import verify_firebase_token
from backend.app.services.preferences_service import (
    get_user_preferences,
    save_user_preferences,
)


router = APIRouter(
    prefix="/preferences",
    tags=["Preferences"],
)


class UserPreferences(BaseModel):
    responseStyle: str | None = None
    supportStyle: str | None = None
    preferredTopics: list[str] | None = None


@router.get("/")
def get_preferences(
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Retrieve preferences for the authenticated user.
    """

    user_id = decoded_token["uid"]

    try:
        preferences = get_user_preferences(
            user_id=user_id
        )

        return {
            "preferences": preferences,
        }

    except Exception as exc:
        print(
            f"PREFERENCES GET ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve preferences.",
        )


@router.put("/")
def update_preferences(
    preferences: UserPreferences,
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Create or update preferences for the authenticated user.
    """

    user_id = decoded_token["uid"]

    # Remove fields that were not provided
    preferences_data = {
        key: value
        for key, value in preferences.model_dump().items()
        if value is not None
    }

    try:
        saved_preferences = save_user_preferences(
            user_id=user_id,
            preferences=preferences_data,
        )

        return {
            "message": "Preferences updated successfully.",
            "preferences": saved_preferences,
        }

    except Exception as exc:
        print(
            f"PREFERENCES UPDATE ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to update preferences.",
        )