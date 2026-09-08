from firebase_admin import firestore

from backend.app.core.firestore import get_firestore_client


def create_user_profile(
    user_id: str,
    email: str,
    full_name: str,
):
    db = get_firestore_client()

    user_data = {
        "userId": user_id,
        "email": email,
        "fullName": full_name,
    }

    db.collection("users").document(user_id).set(user_data)

    return user_data