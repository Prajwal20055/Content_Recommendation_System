from flask import Blueprint
from controllers.analytics_controller import get_dashboard_stats, get_weekly_progress, get_activity_feed, get_contributions, track_resource_open, mark_resource_complete, get_user_resources

analytics_bp = Blueprint("analytics", __name__)

analytics_bp.route("/dashboard", methods=["GET"])(get_dashboard_stats)
analytics_bp.route("/weekly-progress", methods=["GET"])(get_weekly_progress)
analytics_bp.route("/activity", methods=["GET"])(get_activity_feed)
analytics_bp.route("/contributions", methods=["GET"])(get_contributions)
analytics_bp.route("/resources/track", methods=["POST"])(track_resource_open)
analytics_bp.route("/resources/complete", methods=["PUT"])(mark_resource_complete)
analytics_bp.route("/resources", methods=["GET"])(get_user_resources)
