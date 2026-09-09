from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth

from backend.app.core.firebase import initialize_firebase


security = HTTPBearer(
    auto_error=False,
)


def verify_firebase_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
):
    """
    Verify the Firebase ID token from the Authorization header.
    """

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authorization header is missing.",
        )

    if credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization scheme.",
        )

    id_token = credentials.credentials.strip()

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
            f"FIREBASE VERIFICATION ERROR: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=401,
            detail=(
                "Firebase verification failed: "
                f"{type(exc).__name__}: {exc}"
            ),
        )