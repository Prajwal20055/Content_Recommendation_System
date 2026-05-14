from datetime import datetime

def make_quiz(title, category, difficulty, created_by, questions=None):
    """Create a quiz document for MongoDB insertion."""
    if questions is None:
        questions = []
        
    return {
        "title": title,
        "category": category,
        "difficulty": difficulty,
        "created_by": created_by,  # stored as string ObjectId of user
        "questions": questions,    # list of dicts: {text, options, correctIndex, explanation}
        "created_at": datetime.utcnow()
    }
