from datetime import datetime

def make_recommendation(user_id, quiz_id, score=None):
    """Create a recommendation document for MongoDB insertion."""
    return {
        "user_id": user_id,   # string ObjectId of user
        "quiz_id": quiz_id,   # string ObjectId of quiz
        "score": score,
        "recommended_at": datetime.utcnow()
    }
