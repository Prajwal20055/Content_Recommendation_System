from flask import request, jsonify
from bson import ObjectId
from bson.errors import InvalidId
from database.db import mongo
from models.quiz_model import make_quiz
from utils.helper import serialize_doc, serialize_docs

def get_quizzes():
    quizzes = list(mongo.db.quizzes.find())
    return jsonify(serialize_docs(quizzes)), 200

def get_quiz_by_id(quiz_id):
    try:
        quiz = mongo.db.quizzes.find_one({"_id": ObjectId(quiz_id)})
    except InvalidId:
        return jsonify({"error": "Invalid quiz ID format"}), 400

    if not quiz:
        return jsonify({"error": "Quiz not found"}), 404

    return jsonify(serialize_doc(quiz)), 200

def create_quiz():
    data = request.get_json()
    quiz_doc = make_quiz(
        title=data["title"],
        category=data["category"],
        difficulty=data["difficulty"],
        created_by=data["created_by"],
        questions=data.get("questions", [])
    )
    result = mongo.db.quizzes.insert_one(quiz_doc)
    return jsonify({
        "message": "Quiz created",
        "quiz_id": str(result.inserted_id)
    }), 201

def submit_quiz(quiz_id):
    data = request.get_json()
    user_id = data.get("user_id")
    
    # Fallback to Authorization header if not in payload
    if not user_id:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer mock-jwt-token-"):
            user_id = auth.replace("Bearer mock-jwt-token-", "")
            
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        quiz = mongo.db.quizzes.find_one({"_id": ObjectId(quiz_id)})
    except InvalidId:
        return jsonify({"error": "Invalid quiz ID format"}), 400

    if not quiz:
        return jsonify({"error": "Quiz not found"}), 404

    # Simulate a score (or take from data if provided by frontend)
    score = data.get("score", 50)  # Default to 50 if not provided
    
    from datetime import datetime
    attempt = {
        "user_id": user_id,
        "quiz_id": quiz_id,
        "quiz_title": quiz.get("title", "Unknown Quiz"),
        "topic": quiz.get("category", "General").lower(),
        "score": score,
        "answers": data.get("answers", {}),
        "created_at": datetime.utcnow()
    }
    
    mongo.db.quiz_attempts.insert_one(attempt)
    return jsonify({"message": "Quiz submitted", "score": score}), 200

def get_quiz_by_course(category):
    """Return the course-specific assessment quiz for adaptive recommendations."""
    quiz = mongo.db.quizzes.find_one({"course_category": category.lower()})
    if not quiz:
        # Fallback: try matching by category name
        quiz = mongo.db.quizzes.find_one({"category": {"$regex": category, "$options": "i"}})
    
    if not quiz:
        return jsonify({"error": f"No quiz found for course '{category}'"}), 404
    
    return jsonify(serialize_doc(quiz)), 200

def get_quiz_status_by_course(category):
    """Check if the user has already taken the quiz for a given course category."""
    auth = request.headers.get("Authorization", "")
    user_id = None
    if auth.startswith("Bearer mock-jwt-token-"):
        user_id = auth.replace("Bearer mock-jwt-token-", "")
    
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    attempt = mongo.db.quiz_attempts.find_one(
        {
            "user_id": user_id,
            "topic": category.lower()
        },
        sort=[("created_at", -1)]
    )

    if attempt:
        return jsonify({
            "taken": True,
            "score": attempt.get("score")
        }), 200
    
    return jsonify({"taken": False}), 200
