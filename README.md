# StudyMate — AI-Powered Student Learning Assistant

StudyMate is a full-stack academic workspace that turns lecture PDFs and study notes into an interactive AI tutor. Students can upload course documents, stream real-time explanations grounded in their materials, generate auto-graded practice quizzes, and track subject mastery over time.

---

## Core Features

- **Smart Study Vault:** Upload `.pdf` and `.txt` lecture notes organized by course with automatic text extraction.
- **Real-Time AI Tutor:** Context-aware streaming chat powered by Google Gemini (`gemini-3.5-flash-lite`), including quick document attachment (`+`) directly inside the chat bar.
- **Adaptive Quiz Studio:** Auto-generates 5-question multiple-choice assessments from custom topics or uploaded files with instant grading and explanations.
- **Analytics & Mastery Tracking:** Live dashboard and progress reports tracking uploaded materials, AI sessions, quiz history, and average accuracy.
- **Personalized Preferences & Auth:** JWT-authenticated student accounts with customizable AI explanation styles (`concise`, `balanced`, `detailed`), citation toggles, and persistent database storage.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons |
| **Backend** | Python, Flask, Flask-SQLAlchemy, Flask-JWT-Extended, Flask-CORS, Gunicorn |
| **AI & Parsing** | Google GenAI SDK (`gemini-3.5-flash-lite`), `pypdf` |
| **Database** | PostgreSQL (`pg8000` + SSL on Neon) in production / SQLite locally |
| **Deployment** | Vercel (Frontend & Serverless Flask API) |

---

## Project Structure

```text
StudyMate/
├── backend/
│   ├── app.py                  # Flask application entrypoint & database setup
│   ├── models.py               # SQLAlchemy models (User, Material, ChatMessage, QuizResult)
│   ├── requirements.txt        # Python dependencies
│   ├── routes/
│   │   ├── auth.py             # Registration, login, profile & preferences endpoints
│   │   ├── materials.py        # File upload, PDF/TXT text extraction & management
│   │   ├── chat.py             # Server-Sent Events (SSE) streaming AI tutor & history
│   │   └── quiz.py             # AI quiz generation, submission & analytics
│   └── services/
│       └── ai_service.py       # Gemini API integration & text extraction helpers
└── frontend/
    ├── app/                    # Next.js pages (Landing, Login, Register, Dashboard, Materials, Chatbot, Quiz, Progress, Settings)
    ├── components/             # Reusable UI components (Logo, Sidebar)
    ├── lib/                    # API client & SSE stream helper
    └── types/                  # TypeScript interfaces
```

---

## Running Locally

### Prerequisites
- **Node.js** (v18 or newer)
- **Python** (v3.10 or newer)
- A **Google Gemini API Key** from [Google AI Studio](https://google.com)

### 1. Clone the Repository
```bash
git clone https://github.com
cd StudyMate
```

### 2. Start the Backend (`backend/`)
1. Create a `.env` file inside `backend/`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   JWT_SECRET_KEY=studymate_secret_key_2026
   # Optional: leave blank to use local SQLite automatically
   # DATABASE_URL=postgresql://...
   ```
2. Create a virtual environment, install dependencies, and start Flask:
   ```bash
   cd backend
   python -m venv venv
   # Windows PowerShell:
   .\venv\Scripts\Activate.ps1
   # macOS / Linux:
   # source venv/bin/activate

   pip install -r requirements.txt
   python app.py
   ```
   The API will run at `http://localhost:5001`.

### 3. Start the Frontend (`frontend/`)
Open a second terminal window:
1. Create a `.env.local` file inside `frontend/`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5001/api
   ```
2. Install packages and launch the Next.js development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.
