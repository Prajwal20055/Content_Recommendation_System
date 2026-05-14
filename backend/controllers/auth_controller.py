from flask import request, jsonify
from database.db import mongo
from models.user_model import make_user
from utils.helper import serialize_doc
from flask_bcrypt import Bcrypt

bcrypt = Bcrypt()

def register():
    data = request.get_json()

    # Check for duplicate email or username
    if mongo.db.users.find_one({"email": data["email"]}):
        return jsonify({"error": "Email already registered"}), 400
    if mongo.db.users.find_one({"username": data["username"]}):
        return jsonify({"error": "Username already taken"}), 400

    hashed_pw = bcrypt.generate_password_hash(data["password"]).decode("utf-8")
    user_doc = make_user(data["username"], data["email"], hashed_pw)
    
    # Store subjects if provided
    if "subject" in data:
        user_doc["preferred_subjects"] = data["subject"]

    result = mongo.db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    return jsonify({
        "message": "User registered successfully",
        "token": f"mock-jwt-token-{user_id}",
        "user": {
            "id": user_id,
            "name": data["username"],
            "email": data["email"]
        }
    }), 201

def login():
    data = request.get_json()
    user = mongo.db.users.find_one({"email": data["email"]})

    if user and bcrypt.check_password_hash(user["password_hash"], data["password"]):
        user_id = str(user["_id"])
        return jsonify({
            "message": "Login successful",
            "token": f"mock-jwt-token-{user_id}",
            "user": {
                "id": user_id,
                "name": user.get("username", "User"),
                "email": user.get("email")
            }
        }), 200

    return jsonify({"error": "Invalid credentials"}), 401

def logout():
    return jsonify({"message": "Logged out successfully"}), 200
