from fastapi import APIRouter, Depends
from pydantic import BaseModel

from backend.app.core.auth import verify_firebase_token
from backend.app.services.user_service import create_user_profile


router = APIRouter(prefix="/users", tags=["Users"])


class UserProfile(BaseModel):
    fullName: str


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