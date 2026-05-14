from datetime import datetime
from bson import ObjectId

def serialize_doc(doc):
    """Convert a MongoDB document to a JSON-serializable dict."""
    if doc is None:
        return None
    doc = dict(doc)
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])
    # Convert any nested ObjectId fields
    for key, value in doc.items():
        if isinstance(value, ObjectId):
            doc[key] = str(value)
    return doc

def serialize_docs(docs):
    """Serialize a list of MongoDB documents."""
    return [serialize_doc(d) for d in docs]

def format_response(data, message="Success", status=200):
    """Standard API response formatter."""
    return {
        "status": status,
        "message": message,
        "data": data,
        "timestamp": datetime.utcnow().isoformat()
    }

def paginate_list(lst, page, per_page=10):
    """Simple list-based pagination."""
    start = (page - 1) * per_page
    return lst[start:start + per_page]
