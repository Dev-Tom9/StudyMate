import json
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User

auth_bp = Blueprint("auth", __name__)

DEFAULT_PREFS = {
    "notifications": {"quiz_reminders": True, "study_streaks": True, "ai_tips": True},
    "appearance": {"theme": "light", "compact_sidebar": False},
    "chatbot": {"explanation_style": "balanced", "auto_cite": True},
}

def serialize_user(user: User):
    try:
        prefs = json.loads(user.preferences_json) if user.preferences_json else DEFAULT_PREFS
    except Exception:
        prefs = DEFAULT_PREFS
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "preferences": prefs,
    }

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already registered"}), 400

    user = User(
        full_name=data["full_name"],
        email=data["email"],
        password_hash=generate_password_hash(data["password"]),
        preferences_json=json.dumps(DEFAULT_PREFS),
    )
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": serialize_user(user)}), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data["email"]).first()
    if not user or not check_password_hash(user.password_hash, data["password"]):
        return jsonify({"error": "Invalid credentials"}), 401

    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": serialize_user(user)})

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_me():
    user = User.query.get(int(get_jwt_identity()))
    return jsonify(serialize_user(user))

@auth_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    user = User.query.get(int(get_jwt_identity()))
    data = request.get_json()

    if data.get("full_name"):
        user.full_name = data["full_name"].strip()
    if data.get("email") and data["email"].strip() != user.email:
        if User.query.filter_by(email=data["email"].strip()).first():
            return jsonify({"error": "Email already in use"}), 400
        user.email = data["email"].strip()

    db.session.commit()
    return jsonify({"message": "Profile updated", "user": serialize_user(user)})

@auth_bp.route("/password", methods=["PUT"])
@jwt_required()
def update_password():
    user = User.query.get(int(get_jwt_identity()))
    data = request.get_json()

    current_pw = data.get("current_password", "")
    new_pw = data.get("new_password", "")

    if not check_password_hash(user.password_hash, current_pw):
        return jsonify({"error": "Current password is incorrect"}), 400
    if len(new_pw) < 6:
        return jsonify({"error": "New password must be at least 6 characters"}), 400

    user.password_hash = generate_password_hash(new_pw)
    db.session.commit()
    return jsonify({"message": "Password updated successfully"})

@auth_bp.route("/preferences", methods=["PUT"])
@jwt_required()
def update_preferences():
    user = User.query.get(int(get_jwt_identity()))
    data = request.get_json()
    user.preferences_json = json.dumps(data.get("preferences", DEFAULT_PREFS))
    db.session.commit()
    return jsonify({"message": "Preferences saved", "user": serialize_user(user)})
