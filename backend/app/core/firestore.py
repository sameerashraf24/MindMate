from firebase_admin import firestore

from app.core.firebase import initialize_firebase


def get_firestore_client():
    initialize_firebase()
    return firestore.client()