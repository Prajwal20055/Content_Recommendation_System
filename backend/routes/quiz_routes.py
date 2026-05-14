from flask import Blueprint
from controllers.quiz_controller import get_quizzes, get_quiz_by_id, create_quiz, submit_quiz, get_quiz_by_course, get_quiz_status_by_course

quiz_bp = Blueprint("quiz", __name__)

quiz_bp.route("/", methods=["GET"])(get_quizzes)
quiz_bp.route("/<string:quiz_id>", methods=["GET"])(get_quiz_by_id)
quiz_bp.route("/create", methods=["POST"])(create_quiz)
quiz_bp.route("/<string:quiz_id>/submit", methods=["POST"])(submit_quiz)
quiz_bp.route("/course/<string:category>", methods=["GET"])(get_quiz_by_course)
quiz_bp.route("/course/<string:category>/status", methods=["GET"])(get_quiz_status_by_course)
