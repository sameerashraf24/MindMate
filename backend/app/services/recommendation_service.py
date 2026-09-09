from typing import Any


def generate_recommendations(
    intent: str,
    emotion: str,
    risk_level: str,
    user_preferences: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    """
    Generate simple, personalized recommendations based on:
    - detected intent
    - detected emotion
    - risk level
    - user preferences
    """

    user_preferences = user_preferences or {}

    recommendations = []

    # HIGH-risk users should receive crisis-oriented resources
    # instead of normal wellness recommendations.
    if risk_level == "HIGH":
        return [
            {
                "title": "Immediate Support",
                "description": (
                    "Consider reaching out to a trusted person "
                    "or an appropriate crisis support service."
                ),
                "type": "crisis",
            }
        ]

    # Intent-based recommendations
    intent_recommendations = {
        "Academic stress": [
            {
                "title": "Take a Short Study Break",
                "description": (
                    "Pause for a few minutes, breathe, and return "
                    "to your studies with a clearer mind."
                ),
                "type": "wellness",
            },
            {
                "title": "Break Your Work into Smaller Tasks",
                "description": (
                    "Divide your study work into manageable tasks "
                    "and focus on one task at a time."
                ),
                "type": "study",
            },
        ],
        "Study problems": [
            {
                "title": "Create a Simple Study Plan",
                "description": (
                    "Choose your most important topics and schedule "
                    "short, focused study sessions."
                ),
                "type": "study",
            }
        ],
        "Anxiety-related support": [
            {
                "title": "Try a Breathing Exercise",
                "description": (
                    "Take slow, comfortable breaths for a few minutes "
                    "to help you settle your thoughts."
                ),
                "type": "wellness",
            }
        ],
        "Loneliness": [
            {
                "title": "Connect with Someone You Trust",
                "description": (
                    "Consider talking with a friend, family member, "
                    "classmate, or another trusted person."
                ),
                "type": "social",
            }
        ],
        "Relationship concerns": [
            {
                "title": "Talk to Someone You Trust",
                "description": (
                    "Sharing your thoughts with someone you feel "
                    "comfortable with may provide useful support."
                ),
                "type": "support",
            }
        ],
        "Sleep-related concerns": [
            {
                "title": "Create a Consistent Sleep Routine",
                "description": (
                    "Try maintaining a regular bedtime and reducing "
                    "screen use before sleeping."
                ),
                "type": "wellness",
            }
        ],
        "Emotional support": [
            {
                "title": "Give Yourself Some Time to Pause",
                "description": (
                    "Take a quiet moment to recognize how you are "
                    "feeling and focus on one small next step."
                ),
                "type": "wellness",
            }
        ],
        "Self-improvement": [
            {
                "title": "Set One Small Goal",
                "description": (
                    "Choose one realistic goal and focus on completing "
                    "it before taking on something larger."
                ),
                "type": "self-improvement",
            }
        ],
        "General conversation": [
            {
                "title": "Keep Exploring",
                "description": (
                    "You can continue the conversation or explore "
                    "another topic that is important to you."
                ),
                "type": "general",
            }
        ],
    }

    recommendations.extend(
        intent_recommendations.get(
            intent,
            [
                {
                    "title": "Take a Short Pause",
                    "description": (
                        "Take a moment to pause and focus on "
                        "what would help you right now."
                    ),
                    "type": "wellness",
                }
            ],
        )
    )

    # Add emotion-aware support where appropriate.
    if emotion in {"Stress", "Anxiety", "Fear"}:
        recommendations.append(
            {
                "title": "Try a Brief Relaxation Exercise",
                "description": (
                    "Take a few slow breaths and give yourself "
                    "a short break before continuing."
                ),
                "type": "wellness",
            }
        )

    # Use preferred topics when available.
    preferred_topics = user_preferences.get(
        "preferredTopics",
        [],
    )

    if preferred_topics:
        recommendations.append(
            {
                "title": "Explore Your Preferred Topics",
                "description": (
                    "You can explore resources related to your "
                    f"preferred topics: {', '.join(preferred_topics)}."
                ),
                "type": "personalized",
            }
        )

    return recommendations