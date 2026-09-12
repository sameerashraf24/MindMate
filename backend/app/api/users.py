from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import verify_firebase_token
from app.services.user_service import (
    create_user_profile,
    get_user_profile,
)


router = APIRouter(prefix="/users", tags=["Users"])


class UserProfile(BaseModel):
    fullName: str


@router.get("/profile")
def get_profile(
    decoded_token: dict = Depends(verify_firebase_token),
):
    user_id = decoded_token["uid"]

    try:
        profile = get_user_profile(user_id=user_id)

        if profile is None:
            raise HTTPException(
                status_code=404,
                detail="User profile not found.",
            )

        return profile

    except HTTPException:
        raise
    except Exception as exc:
        print(
            f"USER PROFILE GET ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve user profile.",
        )


@router.post("/profile")
def create_profile(
    profile: UserProfile,
    decoded_token: dict = Depends(verify_firebase_token),
):
    user_id = decoded_token["uid"]
    email = decoded_token.get("email", "")

    return create_user_profile(
        user_id=user_id,
        email=email,
        full_name=profile.fullName,
    )