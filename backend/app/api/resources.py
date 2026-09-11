from fastapi import APIRouter, Depends, HTTPException

from app.core.auth import verify_firebase_token
from app.services.resource_service import get_resources


router = APIRouter(
    prefix="/resources",
    tags=["Resources"],
)


@router.get("/")
def get_resources_endpoint(
    category: str | None = None,
    decoded_token: dict = Depends(verify_firebase_token),
):
    """
    Retrieve shared student wellness resources for the authenticated user.
    """
    try:
        resources = get_resources(category=category)

        return {
            "resources": resources,
        }

    except Exception as exc:
        print(
            f"RESOURCES ERROR: {type(exc).__name__}: {exc}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to load resources.",
        )
