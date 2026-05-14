from flask import jsonify, request
from database.db import mongo
from utils.helper import serialize_docs
from datetime import datetime

def get_all_courses():
    """Fetch all available courses"""
    courses = list(mongo.db.courses.find())
    return jsonify(serialize_docs(courses)), 200

def get_course_by_slug(slug):
    """Fetch a course by slug"""
    course = mongo.db.courses.find_one({"slug": slug})
    if not course:
        return jsonify({"error": "Course not found"}), 404
    return jsonify(serialize_docs([course])[0]), 200

def get_course_resources(slug):
    """Fetch learning resources for a specific course"""
    course = mongo.db.courses.find_one({"slug": slug})
    if not course:
        return jsonify({"error": "Course not found"}), 404
    
    # Get resources that match the course category/tags
    resources = list(mongo.db.learning_resources.find({
        "$or": [
            {"category": {"$regex": course.get("category", ""), "$options": "i"}},
            {"tags": {"$regex": slug, "$options": "i"}}
        ]
    }))
    
    return jsonify({
        "course": serialize_docs([course])[0],
        "resources": serialize_docs(resources)
    }), 200

def search_courses():
    """Search courses by name or keyword"""
    query = request.args.get("q") or request.args.get("search") or ""
    
    if not query:
        return get_all_courses()
    
    courses = list(mongo.db.courses.find({
        "$or": [
            {"name": {"$regex": query, "$options": "i"}},
            {"description": {"$regex": query, "$options": "i"}},
            {"tags": {"$regex": query, "$options": "i"}}
        ]
    }))
    
    return jsonify(serialize_docs(courses)), 200

def get_courses_by_difficulty(difficulty):
    """Fetch courses filtered by difficulty level"""
    courses = list(mongo.db.courses.find({
        "difficulty": {"$regex": f"^{difficulty}$", "$options": "i"}
    }))
    return jsonify(serialize_docs(courses)), 200
