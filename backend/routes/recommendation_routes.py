from flask import Blueprint, request
from controllers.recommendation_controller import get_recommendations, generate_recommendations, search_learning_resources, get_course_recommendations

recommendation_bp = Blueprint("recommendation", __name__)

recommendation_bp.route("/<string:user_id>", methods=["GET"])(get_recommendations)
recommendation_bp.route("/generate/<string:user_id>", methods=["POST"])(generate_recommendations)
recommendation_bp.route("/search", methods=["GET"])(search_learning_resources)
recommendation_bp.route("/course/<string:category>", methods=["GET"])(get_course_recommendations)

# Helper route for the frontend which calls /recommendations directly
@recommendation_bp.route("", methods=["GET"])
def default_recommendations():
    if (
        request.args.get("search")
        or request.args.get("q")
        or request.args.get("query")
        or request.args.get("subject")
        or request.args.get("difficulty")
        or request.args.get("type")
    ):
        return search_learning_resources()

    # Since auth is mock, we will fetch the first user from the DB and use their ID.
    from database.db import mongo
    user = mongo.db.users.find_one()
    if not user:
        return {"error": "No users found in database"}, 404
    
    # We will generate ML recommendations for this user and return them
    return generate_recommendations(str(user["_id"]))
