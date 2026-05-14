from flask import Blueprint
from controllers.courses_controller import get_all_courses, get_course_by_slug, get_course_resources, search_courses, get_courses_by_difficulty

courses_bp = Blueprint("courses", __name__)

# Routes
courses_bp.route("", methods=["GET"])(get_all_courses)
courses_bp.route("/search", methods=["GET"])(search_courses)
courses_bp.route("/difficulty/<string:difficulty>", methods=["GET"])(get_courses_by_difficulty)
courses_bp.route("/<string:slug>", methods=["GET"])(get_course_by_slug)
courses_bp.route("/<string:slug>/resources", methods=["GET"])(get_course_resources)
