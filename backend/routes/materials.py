import os
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Material
from services.ai_service import extract_text_from_file

materials_bp = Blueprint("materials", __name__)

@materials_bp.route("/", methods=["POST"])
@jwt_required()
def upload_material():
    user_id = int(get_jwt_identity())
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    title = request.form.get("title", file.filename)
    subject = request.form.get("subject", "General")

    filename = secure_filename(f"{user_id}_{file.filename}")
    file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
    file.save(file_path)

    extracted_text = extract_text_from_file(file_path)

    material = Material(
        user_id=user_id,
        title=title,
        subject=subject,
        file_path=file_path,
        extracted_text=extracted_text
    )
    db.session.add(material)
    db.session.commit()

    return jsonify({"id": material.id, "title": material.title, "subject": material.subject}), 201

@materials_bp.route("/", methods=["GET"])
@jwt_required()
def list_materials():
    user_id = int(get_jwt_identity())
    materials = Material.query.filter_by(user_id=user_id).order_by(Material.uploaded_at.desc()).all()
    return jsonify([
        {"id": m.id, "title": m.title, "subject": m.subject, "uploaded_at": m.uploaded_at.isoformat()}
        for m in materials
    ])

@materials_bp.route("/<int:material_id>", methods=["DELETE"])
@jwt_required()
def delete_material(material_id):
    user_id = int(get_jwt_identity())
    material = Material.query.filter_by(id=material_id, user_id=user_id).first_or_404()
    if os.path.exists(material.file_path):
        os.remove(material.file_path)
    db.session.delete(material)
    db.session.commit()
    return jsonify({"message": "Deleted"})
