from flask import request, jsonify
from bson import ObjectId
from database.db import mongo
from utils.helper import serialize_docs
import sys
import os

# Add the ml_model directory to sys.path so we can import the recommendation engine
ml_model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "Content_recommendation_system", "ml_model"))
if ml_model_path not in sys.path:
    sys.path.append(ml_model_path)

try:
    from recommendation_engine import get_recommendations as get_ml_recommendations  # type: ignore
except ImportError as e:
    print(f"ImportError: {e}")
    get_ml_recommendations = None


def normalize_difficulty_term(term):
    if not term:
        return None
    term = term.strip().lower()
    if term in ("easy", "beginner"):
        return "Beginner"
    if term in ("intermediate",):
        return "Intermediate"
    if term in ("expert", "advanced", "hard"):
        return "Advanced"
    return term.capitalize()


def map_score_to_difficulty(score):
    try:
        score = float(score)
    except (TypeError, ValueError):
        return "Intermediate"
    if score < 40:
        return "Beginner"
    if score < 70:
        return "Intermediate"
    return "Advanced"


def get_user_average_score(user_id):
    attempts = list(mongo.db.quiz_attempts.find({"user_id": str(user_id)}))
    if not attempts:
        return None
    scores = [att.get("score", 0) for att in attempts if isinstance(att.get("score", None), (int, float))]
    return sum(scores) / len(scores) if scores else None


def build_learning_resource_query(search_term=None, difficulty=None, content_type=None, subject=None):
    query = {}
    if difficulty:
        query["difficulty"] = {"$regex": f"^{difficulty}$", "$options": "i"}
    if content_type and content_type.lower() != "all":
        query["type"] = {"$regex": f"^{content_type}$", "$options": "i"}

    terms = []
    if search_term:
        pattern = {"$regex": search_term, "$options": "i"}
        terms.extend([
            {"title": pattern},
            {"tags": pattern},
            {"category": pattern},
            {"description": pattern}
        ])
    if subject:
        pattern = {"$regex": subject, "$options": "i"}
        terms.extend([
            {"category": pattern},
            {"tags": pattern}
        ])

    if terms:
        query["$or"] = terms

    return query


def search_learning_resources(user_id=None):
    search_term = (
        request.args.get("search")
        or request.args.get("q")
        or request.args.get("query")
    )
    difficulty_arg = request.args.get("difficulty")
    content_type = request.args.get("type")
    subject = request.args.get("subject")

    difficulty = normalize_difficulty_term(difficulty_arg)

    user = None
    if user_id:
        user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
    else:
        user = mongo.db.users.find_one()

    if not user:
        return jsonify({"error": "User not found"}), 404

    if not difficulty:
        # Dynamically filter resources based on the user's specific difficulty level per subject
        attempts = list(mongo.db.quiz_attempts.find({"user_id": str(user.get("_id"))}).sort("created_at", -1))
        diff_map = {}
        for att in attempts:
            topic = att.get("topic", "").lower()
            if topic and topic not in diff_map:
                diff_map[topic] = map_score_to_difficulty(att.get("score", 50))
                
        # Fetch raw resources matching the other criteria (search, type, subject)
        query = build_learning_resource_query(search_term, None, content_type, subject)
        raw_resources = list(mongo.db.learning_resources.find(query).limit(150))
        
        resources = []
        for r in raw_resources:
            cat = r.get("category", "").lower()
            allowed_diff = diff_map.get(cat, "Intermediate").lower()
            if r.get("difficulty", "").lower() == allowed_diff:
                resources.append(r)
                
        resources = resources[:30]
    else:
        query = build_learning_resource_query(search_term, difficulty, content_type, subject)
        resources = list(mongo.db.learning_resources.find(query).limit(30))

    if not resources and search_term:
        fallback_query = build_learning_resource_query(search_term, None, content_type, subject)
        resources = list(mongo.db.learning_resources.find(fallback_query).limit(30))

    return jsonify(serialize_docs(resources)), 200

def get_recommendations(user_id):
    # Always use the dynamic, subject-specific adaptive search logic
    return search_learning_resources(user_id=user_id)


def generate_recommendations(user_id):
    if not get_ml_recommendations:
        return jsonify({"error": "ML model not available"}), 500

    try:
        user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        # 1. Fetch user's quiz attempts to determine dynamic weaknesses
        attempts = list(mongo.db.quiz_attempts.find({"user_id": str(user_id)}))
        
        weaknesses = []
        lowest_score = 100
        
        if attempts:
            # Group by topic and calculate average score
            topic_scores = {}
            for att in attempts:
                t = att.get("topic", "general")
                topic_scores.setdefault(t, []).append(att.get("score", 0))
                
            for t, scores in topic_scores.items():
                avg = sum(scores) / len(scores)
                if avg < lowest_score:
                    lowest_score = avg
                if avg < 60:
                    weaknesses.append(t)
        else:
            # Cold start: Use preferred subjects from profile
            preferred = user.get("preferred_subjects", [])
            if isinstance(preferred, list):
                weaknesses = [sub.lower() for sub in preferred]
            elif isinstance(preferred, str):
                weaknesses = [preferred.lower()]
            lowest_score = 50 # Default middle difficulty for new users
            
        # 2. Generate recommendations using dynamic weaknesses
        recommendations_df = get_ml_recommendations(weaknesses=weaknesses, lowest_score=lowest_score, num_recommendations=5)
        
        if isinstance(recommendations_df, str):  # Error message returned as string
            return jsonify({"error": recommendations_df}), 500
        
        # Convert DataFrame to list of dicts
        recs_list = recommendations_df.to_dict(orient="records")
        
        # Clear old recommendations for this user
        mongo.db.recommendations.delete_many({"user_id": str(user_id)})
        
        # Insert new recommendations (ONLY real data from ML model)
        docs_to_insert = []
        for rec in recs_list:
            doc = {
                "user_id": str(user_id),
                "title": rec["title"],
                "type": rec.get("type", "resource"),
                "tags": rec.get("tags", ""),
                "difficulty": rec.get("difficulty", "Intermediate")
            }
            docs_to_insert.append(doc)
            
        if docs_to_insert:
            mongo.db.recommendations.insert_many(docs_to_insert)
            
        # Return newly generated recommendations
        return get_recommendations(str(user_id))
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def get_course_recommendations(category):
    """Return learning resources for a course, filtered by difficulty based on quiz score or explicit parameter."""
    score_arg = request.args.get("score")
    diff_arg = request.args.get("difficulty")
    
    user_id = None
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer mock-jwt-token-"):
        user_id = auth.replace("Bearer mock-jwt-token-", "")
    
    # 1. Determine difficulty (Explicit param > Quiz score > Latest attempt > Default)
    if diff_arg:
        # Normalize: beginner -> Beginner
        difficulty = diff_arg.capitalize()
    elif score_arg is not None:
        difficulty = map_score_to_difficulty(score_arg)
    else:
        # Try to get from user's latest quiz attempt for this course
        if user_id:
            latest = mongo.db.quiz_attempts.find_one(
                {"user_id": user_id, "topic": {"$regex": category, "$options": "i"}},
                sort=[("created_at", -1)]
            )
            if latest:
                difficulty = map_score_to_difficulty(latest.get("score", 50))
            else:
                difficulty = "Intermediate"
        else:
            difficulty = "Intermediate"
    
    # Map category slug to actual category in resources
    category_map = {
        "java": "Java",
        "python": "Python",
        "computer-networks": "Computer Networks",
        "cn": "Computer Networks",
        "electronics": "Electronics",
        "mathematics": "Mathematics",
        "physics": "Physics",
        "chemistry": "Chemistry"
    }
    actual_category = category_map.get(category.lower(), category.capitalize())
    
    # Fetch resources for the specific difficulty (NO automatic level-up anymore)
    resources = list(mongo.db.learning_resources.find({
        "category": {"$regex": f"^{actual_category}$", "$options": "i"},
        "difficulty": {"$regex": f"^{difficulty}$", "$options": "i"}
    }))
    
    # If no exact difficulty match, return all resources for this category as fallback
    if not resources:
        resources = list(mongo.db.learning_resources.find({
            "category": {"$regex": f"^{actual_category}$", "$options": "i"}
        }))
    
    result = {
        "course": actual_category,
        "difficulty": difficulty,
        "score": int(score_arg) if score_arg else None,
        "resources": serialize_docs(resources),
        "total": len(resources)
    }
    
    return jsonify(result), 200
