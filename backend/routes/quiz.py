from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, QuizResult, Material, ChatMessage
from services.ai_service import generate_quiz_json

quiz_bp = Blueprint("quiz", __name__)

@quiz_bp.route("/generate", methods=["POST"])
@jwt_required()
def create_quiz():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    topic = data.get("topic", "General Knowledge")
    material_id = data.get("material_id")

    context = None
    if material_id:
        material = Material.query.filter_by(id=material_id, user_id=user_id).first()
        if material:
            context = material.extracted_text
            topic = material.title

    questions = generate_quiz_json(topic, context)
    return jsonify({"topic": topic, "questions": questions})

@quiz_bp.route("/submit", methods=["POST"])
@jwt_required()
def submit_quiz():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    result = QuizResult(
        user_id=user_id,
        topic=data["topic"],
        score=data["score"],
        total_questions=data["total_questions"]
    )
    db.session.add(result)
    db.session.commit()
    return jsonify({"id": result.id, "score": result.score, "total": result.total_questions}), 201

@quiz_bp.route("/progress", methods=["GET"])
@jwt_required()
def get_progress():
    user_id = int(get_jwt_identity())
    quizzes = QuizResult.query.filter_by(user_id=user_id).order_by(QuizResult.completed_at.desc()).all()
    materials_count = Material.query.filter_by(user_id=user_id).count()
    chats_count = ChatMessage.query.filter_by(user_id=user_id, role="user").count()

    avg_score = 0
    if quizzes:
        avg_score = round(sum((q.score / q.total_questions) * 100 for q in quizzes) / len(quizzes), 1)

    return jsonify({
        "stats": {
            "materials_uploaded": materials_count,
            "questions_asked": chats_count,
            "quizzes_taken": len(quizzes),
            "average_score": avg_score
        },
        "quiz_history": [
            {
                "id": q.id,
                "topic": q.topic,
                "score": q.score,
                "total_questions": q.total_questions,
                "completed_at": q.completed_at.isoformat()
            }
            for q in quizzes
        ]
    })
