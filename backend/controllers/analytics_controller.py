from flask import request, jsonify
from database.db import mongo
from bson import ObjectId
from datetime import datetime, timedelta

def _get_user_id_from_request():
    """Extract user_id from Authorization header (mock-jwt-token-<user_id>)."""
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer mock-jwt-token-"):
        return auth.replace("Bearer mock-jwt-token-", "")
    return None

def get_dashboard_stats():
    user_id = _get_user_id_from_request()
    
    if not user_id:
        # Return zeroed stats if no user
        stats = {
            "stats": [
                { "icon": "🧪", "value": "0",  "label": "Quizzes Completed", "change": "Take your first quiz!", "changeType": "up", "variant": "purple" },
                { "icon": "⭐", "value": "0%", "label": "Avg. Score",        "change": "No data yet", "changeType": "up", "variant": "cyan" },
                { "icon": "🔥", "value": "0",  "label": "Day Streak",        "change": "Start today!", "changeType": "up", "variant": "gold" },
                { "icon": "📚", "value": "0",  "label": "Resources Viewed",  "change": "Explore resources", "changeType": "up", "variant": "pink" },
            ]
        }
        return jsonify(stats), 200
    
    # Count quiz attempts for this user
    attempts = list(mongo.db.quiz_attempts.find({"user_id": user_id}))
    total_quizzes = len(attempts)
    
    # Calculate average score
    if total_quizzes > 0:
        avg_score = round(sum(a.get("score", 0) for a in attempts) / total_quizzes)
    else:
        avg_score = 0
    
    # Count ongoing and completed resources for this user
    ongoing_count = mongo.db.user_resources.count_documents({"user_id": user_id, "status": "ongoing"})
    completed_count = mongo.db.user_resources.count_documents({"user_id": user_id, "status": "completed"})
    
    stats = {
        "stats": [
            { "icon": "🧪", "value": str(total_quizzes), "label": "Quizzes Completed", "change": f"{total_quizzes} total",              "changeType": "up",                              "variant": "purple" },
            { "icon": "⭐", "value": f"{avg_score}%",    "label": "Avg. Score",         "change": f"Across {total_quizzes} quizzes",    "changeType": "up" if avg_score >= 60 else "down", "variant": "cyan"   },
            { "icon": "🎓", "value": str(completed_count), "label": "Courses Completed",  "change": f"{completed_count} resources done",  "changeType": "up",                              "variant": "gold"   },
            { "icon": "📖", "value": str(ongoing_count),   "label": "Ongoing Courses",    "change": f"{ongoing_count} in progress",       "changeType": "up",                              "variant": "pink"   },
        ]
    }
    return jsonify(stats), 200

def get_weekly_progress():
    user_id = _get_user_id_from_request()
    
    if not user_id:
        return jsonify({"weekly": [], "subjects": []}), 200
    
    # Get quiz attempts for this user
    attempts = list(mongo.db.quiz_attempts.find({"user_id": user_id}))
    
    # --- Weekly Activity (last 7 days) ---
    day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    today = datetime.utcnow()
    weekly = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_label = day_names[day.weekday()]
        # Count quizzes taken on this day
        quiz_count = 0
        total_score = 0
        for att in attempts:
            created = att.get("created_at")
            if isinstance(created, datetime) and created.date() == day.date():
                quiz_count += 1
                total_score += att.get("score", 0)
        avg = round(total_score / quiz_count) if quiz_count > 0 else 0
        weekly.append({"day": day_label, "quizzes": quiz_count, "avgScore": avg})
    
    # --- Subject Mastery ---
    topic_scores = {}
    for att in attempts:
        topic = att.get("topic", "general").capitalize()
        topic_scores.setdefault(topic, []).append(att.get("score", 0))
    
    subjects = []
    for topic, scores in topic_scores.items():
        subjects.append({"subject": topic, "score": round(sum(scores) / len(scores))})
    
    return jsonify({"weekly": weekly, "subjects": subjects}), 200

def get_activity_feed():
    user_id = _get_user_id_from_request()
    
    if not user_id:
        return jsonify({"activities": []}), 200
    
    # Get recent quiz attempts as activity
    attempts = list(mongo.db.quiz_attempts.find({"user_id": user_id}).sort("_id", -1).limit(10))
    
    activities = []
    for att in attempts:
        title = att.get("quiz_title", att.get("topic", "General").capitalize())
        activities.append({
            "id": str(att["_id"]),
            "type": "quiz",
            "title": f'Completed "{title}" quiz',
            "score": att.get("score", 0),
            "time": att.get("created_at", datetime.utcnow()).isoformat() if isinstance(att.get("created_at"), datetime) else datetime.utcnow().isoformat()
        })
    
    return jsonify({"activities": activities}), 200

def get_contributions():
    user_id = _get_user_id_from_request()
    
    if not user_id:
        return jsonify({"contributions": {}, "total": 0, "streak": 0}), 200
    
    # Get all quiz attempts for this user
    attempts = list(mongo.db.quiz_attempts.find({"user_id": user_id}))
    
    # Build a daily contribution map for the last 90 days
    today = datetime.utcnow().date()
    contributions = {}
    
    for i in range(90):
        day = today - timedelta(days=i)
        day_str = day.isoformat()
        
        # Count quizzes on this day
        day_quizzes = []
        for att in attempts:
            created = att.get("created_at")
            if isinstance(created, datetime) and created.date() == day:
                day_quizzes.append({
                    "type": "quiz",
                    "title": att.get("quiz_title", att.get("topic", "General").capitalize()),
                    "score": att.get("score", 0)
                })
        
        if day_quizzes:
            contributions[day_str] = {
                "count": len(day_quizzes),
                "details": day_quizzes
            }
    
    # Calculate current streak
    streak = 0
    for i in range(90):
        day = today - timedelta(days=i)
        day_str = day.isoformat()
        if day_str in contributions:
            streak += 1
        else:
            if i == 0:
                continue  # Today might not have activity yet
            break
    
    total = sum(c["count"] for c in contributions.values())
    
    return jsonify({"contributions": contributions, "total": total, "streak": streak}), 200

def track_resource_open():
    """Track when a user opens a resource — marks it as 'ongoing'."""
    user_id = _get_user_id_from_request()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401
    
    data = request.get_json()
    resource_id = data.get("resource_id")
    title = data.get("title", "Unknown Resource")
    category = data.get("category", "")
    difficulty = data.get("difficulty", "")
    url = data.get("url", "")
    
    if not resource_id:
        return jsonify({"error": "resource_id is required"}), 400
    
    # Check if already tracked
    existing = mongo.db.user_resources.find_one({"user_id": user_id, "resource_id": resource_id})
    if existing:
        return jsonify({"message": "Already tracked", "status": existing.get("status")}), 200
    
    doc = {
        "user_id": user_id,
        "resource_id": resource_id,
        "title": title,
        "category": category,
        "difficulty": difficulty,
        "url": url,
        "status": "ongoing",
        "opened_at": datetime.utcnow(),
        "completed_at": None,
    }
    mongo.db.user_resources.insert_one(doc)
    return jsonify({"message": "Resource tracked as ongoing", "status": "ongoing"}), 201

def mark_resource_complete():
    """Mark a tracked resource as completed."""
    user_id = _get_user_id_from_request()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401
    
    data = request.get_json()
    resource_id = data.get("resource_id")
    
    if not resource_id:
        return jsonify({"error": "resource_id is required"}), 400
    
    result = mongo.db.user_resources.update_one(
        {"user_id": user_id, "resource_id": resource_id},
        {"$set": {"status": "completed", "completed_at": datetime.utcnow()}}
    )
    
    if result.matched_count == 0:
        return jsonify({"error": "Resource not found in your list"}), 404
    
    return jsonify({"message": "Resource marked as completed", "status": "completed"}), 200

def get_user_resources():
    """Get all tracked resources for a user, optionally filtered by status."""
    user_id = _get_user_id_from_request()
    if not user_id:
        return jsonify({"ongoing": [], "completed": []}), 200
    
    status_filter = request.args.get("status")  # "ongoing" or "completed" or None for all
    
    query = {"user_id": user_id}
    if status_filter:
        query["status"] = status_filter
    
    resources = list(mongo.db.user_resources.find(query).sort("opened_at", -1))
    
    # Serialize
    for r in resources:
        r["_id"] = str(r["_id"])
        if r.get("opened_at"):
            r["opened_at"] = r["opened_at"].isoformat()
        if r.get("completed_at"):
            r["completed_at"] = r["completed_at"].isoformat()
    
    if status_filter:
        return jsonify({"resources": resources}), 200
    
    ongoing = [r for r in resources if r.get("status") == "ongoing"]
    completed = [r for r in resources if r.get("status") == "completed"]
    return jsonify({"ongoing": ongoing, "completed": completed}), 200
