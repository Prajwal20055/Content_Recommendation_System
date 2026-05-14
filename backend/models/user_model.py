from datetime import datetime

def make_user(username, email, password_hash):
    """Create a user document for MongoDB insertion."""
    return {
        "username": username,
        "email": email,
        "password_hash": password_hash,
        "created_at": datetime.utcnow()
    }
