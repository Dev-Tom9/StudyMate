import os
from datetime import timedelta
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
from models import db
from routes.auth import auth_bp
from routes.materials import materials_bp
from routes.chat import chat_bp
from routes.quiz import quiz_bp

load_dotenv()

app = Flask(__name__)

raw_db = os.getenv("DATABASE_URL", "").strip()
if raw_db:
    clean_db = (
        raw_db.split("?")[0]
        .replace("postgres://", "postgresql+pg8000://")
        .replace("postgresql://", "postgresql+pg8000://")
    )
    app.config["SQLALCHEMY_DATABASE_URI"] = clean_db
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
        "pool_pre_ping": True,
        "pool_recycle": 280,
        "connect_args": {"ssl_context": True},
    }
else:
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///studymate.db"

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "dev-secret-key")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=30)
app.config["UPLOAD_FOLDER"] = (
    "/tmp/uploads" if os.getenv("VERCEL") else os.path.join(os.getcwd(), "uploads")
)

os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
)
db.init_app(app)
JWTManager(app)

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(materials_bp, url_prefix="/api/materials")
app.register_blueprint(chat_bp, url_prefix="/api/chat")
app.register_blueprint(quiz_bp, url_prefix="/api/quiz")

with app.app_context():
    db.create_all()

@app.route("/api/health")
def health():
    return {"status": "StudyMate API running"}

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5001)