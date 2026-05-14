from flask import Flask, jsonify
from config.config import Config
from database.db import init_db
from routes.auth_routes import auth_bp
from routes.quiz_routes import quiz_bp
from routes.recommendation_routes import recommendation_bp
from routes.user_routes import user_bp
from routes.courses_routes import courses_bp

app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for the frontend
from flask_cors import CORS
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Initialize MongoDB
init_db(app)

# Register blueprints
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(quiz_bp, url_prefix="/api/quiz")
app.register_blueprint(recommendation_bp, url_prefix="/api/recommendations")
app.register_blueprint(user_bp, url_prefix="/api/user")
app.register_blueprint(courses_bp, url_prefix="/api/courses")
from routes.analytics_routes import analytics_bp
app.register_blueprint(analytics_bp, url_prefix="/api/analytics")

@app.route("/")
def health_check():
    return jsonify({
        "status": "ok",
        "message": "Quicz Recommendation API is running",
        "database": "MongoDB",
        "endpoints": {
            "auth":            "/api/auth/register | /api/auth/login | /api/auth/logout",
            "quiz":            "/api/quiz/ | /api/quiz/<id> | /api/quiz/create | /api/quiz/<id>/submit",
            "recommendations": "/api/recommendations/<user_id> | /api/recommendations/generate/<user_id>",
            "courses":         "/api/courses/ | /api/courses/<slug> | /api/courses/<slug>/resources",
            "user":            "/api/user/profile/<user_id> | /api/user/history/<user_id>"
        }
    }), 200

if __name__ == "__main__":
    app.run(debug=app.config["DEBUG"])

