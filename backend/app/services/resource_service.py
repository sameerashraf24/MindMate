from app.core.firestore import get_firestore_client


def get_resources(category: str | None = None) -> list[dict]:
    """
    Retrieve public wellness resources from Firestore.
    """
    db = get_firestore_client()

    resources_ref = db.collection("resources")

    if category is not None:
        resource_docs = resources_ref.where(
            "category",
            "==",
            category,
        ).stream()
    else:
        resource_docs = resources_ref.stream()

    resources = []

    for document in resource_docs:
        resource = document.to_dict()
        resource["id"] = document.id
        resources.append(resource)

    return resources
