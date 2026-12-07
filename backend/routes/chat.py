import json
from flask import Blueprint, request, jsonify, Response, stream_with_context
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, ChatMessage, Material, User
from services.ai_service import stream_chat_response

chat_bp = Blueprint("chat", __name__)

@chat_bp.route("/stream", methods=["POST"])
@jwt_required()
def chat_stream():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    prompt = data.get("message", "")
    material_id = data.get("material_id")

    user = User.query.get(user_id)
    chatbot_prefs = {}
    if user and user.preferences_json:
        try:
            chatbot_prefs = json.loads(user.preferences_json).get("chatbot", {})
        except Exception:
            chatbot_prefs = {}

    context = None
    if material_id:
        material = Material.query.filter_by(id=material_id, user_id=user_id).first()
        if material:
            context = material.extracted_text

    # Save user prompt immediately
    db.session.add(ChatMessage(
        user_id=user_id,
        role="user",
        content=prompt,
        material_id=material_id
    ))
    db.session.commit()

    def generate():
        full_reply = []
        try:
            for chunk in stream_chat_response(prompt, context, chatbot_prefs):
                full_reply.append(chunk)
                yield f"data: {json.dumps({'text': chunk})}\n\n"

            # Save full AI reply after streaming finishes
            db.session.add(ChatMessage(
                user_id=user_id,
                role="assistant",
                content="".join(full_reply),
                material_id=material_id
            ))
            db.session.commit()
        except Exception as e:
            err_msg = f"⚠️ AI Error: {str(e)}"
            yield f"data: {json.dumps({'text': err_msg})}\n\n"
        finally:
            yield "data: [DONE]\n\n"

    return Response(stream_with_context(generate()), mimetype="text/event-stream")

@chat_bp.route("/history", methods=["GET"])
@jwt_required()
def get_history():
    user_id = int(get_jwt_identity())
    messages = ChatMessage.query.filter_by(user_id=user_id).order_by(ChatMessage.timestamp.asc()).all()
    return jsonify([
        {
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "timestamp": m.timestamp.isoformat()
        }
        for m in messages
    ])
