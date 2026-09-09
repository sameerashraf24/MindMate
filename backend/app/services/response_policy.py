def get_response_policy(risk_level: str) -> dict:
    risk_level = risk_level.upper().strip()

    if risk_level == "HIGH":
        return {
            "policy": "CRISIS",
            "response_type": "crisis_support",
            "allow_generative_response": False,
        }

    if risk_level == "MODERATE":
        return {
            "policy": "SUPPORT",
            "response_type": "support_with_resources",
            "allow_generative_response": True,
        }

    return {
        "policy": "SUPPORT",
        "response_type": "supportive_response",
        "allow_generative_response": True,
    }