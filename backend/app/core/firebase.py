import os
from pathlib import Path

import firebase_admin
from dotenv import load_dotenv
from firebase_admin import credentials


# Load backend/.env explicitly
BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_FILE, override=True)


def initialize_firebase():
    if firebase_admin._apps:
        return firebase_admin.get_app()

    credential_path = os.getenv("FIREBASE_SERVICE_ACCOUNT")

    if not credential_path:
        raise RuntimeError(
            "FIREBASE_SERVICE_ACCOUNT environment variable is not configured."
        )

    cred = credentials.Certificate(credential_path)

    return firebase_admin.initialize_app(cred)