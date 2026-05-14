from flask import request, jsonify
from bson import ObjectId
from bson.errors import InvalidId
from database.db import mongo
from utils.helper import serialize_doc

def get_profile(user_id):
    try:
        user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    except InvalidId:
        return jsonify({"error": "Invalid user ID format"}), 400

    if not user:
        return jsonify({"error": "User not found"}), 404

    user = serialize_doc(user)
    user.pop("password_hash", None)  # never expose the password hash
    return jsonify(user), 200

def update_profile(user_id):
    try:
        oid = ObjectId(user_id)
    except InvalidId:
        return jsonify({"error": "Invalid user ID format"}), 400

    data = request.get_json()
    updates = {}
    if "username" in data:
        updates["username"] = data["username"]
    if "email" in data:
        updates["email"] = data["email"]

    result = mongo.db.users.update_one({"_id": oid}, {"$set": updates})
    if result.matched_count == 0:
        return jsonify({"error": "User not found"}), 404

    return jsonify({"message": "Profile updated"}), 200

def get_user_history(user_id):
    history = list(mongo.db.quiz_attempts.find({"user_id": user_id}))
    from utils.helper import serialize_docs
    return jsonify({"user_id": user_id, "history": serialize_docs(history)}), 200
