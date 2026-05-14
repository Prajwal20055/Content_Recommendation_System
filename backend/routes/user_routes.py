from flask import Blueprint
from controllers.user_controller import get_profile, update_profile, get_user_history

user_bp = Blueprint("user", __name__)

user_bp.route("/profile/<string:user_id>", methods=["GET"])(get_profile)
user_bp.route("/profile/<string:user_id>", methods=["PUT"])(update_profile)
user_bp.route("/history/<string:user_id>", methods=["GET"])(get_user_history)
