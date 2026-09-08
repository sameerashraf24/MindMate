from fastapi import Header, HTTPException
from firebase_admin import auth

from backend.app.core.firebase import initialize_firebase


def verify_firebase_token(authorization: str = Header(...)):
    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Authorization header is missing.",
        )

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization header.",
        )

    id_token = authorization.replace("Bearer ", "", 1).strip()

    if not id_token:
        raise HTTPException(
            status_code=401,
            detail="Missing Firebase ID token.",
        )

    try:
        initialize_firebase()

        decoded_token = auth.verify_id_token(id_token)

        return decoded_token

    except Exception as exc:
        print(
            f"FIREBASE VERIFICATION ERROR: {type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=401,
            detail=f"Firebase verification failed: {type(exc).__name__}: {exc}",
        )