import os
import json
from dotenv import load_dotenv
from pypdf import PdfReader
from google import genai
from google.genai import types

load_dotenv()
MODEL_ID = "gemini-3.5-flash-lite"


def get_client():
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing in backend/.env")
    return genai.Client(api_key=api_key)


def extract_text_from_file(file_path: str) -> str:
    if file_path.lower().endswith(".pdf"):
        reader = PdfReader(file_path)
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()


def stream_chat_response(prompt: str, context: str = None, chatbot_prefs: dict = None):
    client = get_client()
    prefs = chatbot_prefs or {}
    style = prefs.get("explanation_style", "balanced")
    auto_cite = prefs.get("auto_cite", True)

    style_map = {
        "concise": "Keep explanations brief, well-structured, and straight to the core takeaway.",
        "balanced": "Explain academic topics clearly with helpful examples and clean, readable paragraphs.",
        "detailed": "Provide deep, step-by-step academic explanations with clear examples and formulas.",
    }

    system_instruction = (
        f"You are StudyMate, a focused AI student learning assistant. "
        f"{style_map.get(style, style_map['balanced'])} "
        "CRITICAL RULES: "
        "1. Answer the user's question directly. Do NOT repeat greetings like 'Hello! I am StudyMate' or 'How can I help you today' on every reply. "
        "2. Do NOT use raw Markdown symbols such as asterisks (** or *), hashtags (###), or backticks. "
        "3. Write in clean, well-typed plain text using numbered lists (1., 2., 3.) and neat spacing between paragraphs."
    )
    if context:
        cite_note = " Reference specific sections or concepts from the study material." if auto_cite else ""
        system_instruction += f"\n\nBase your answer on this study material:{cite_note}\n{context[:15000]}"

    response = client.models.generate_content_stream(
        model=MODEL_ID,
        contents=prompt,
        config=types.GenerateContentConfig(system_instruction=system_instruction),
    )
    for chunk in response:
        if chunk.text:
            yield chunk.text


def generate_quiz_json(topic: str, context: str = None, num_questions: int = 5):
    client = get_client()
    prompt = f"Generate {num_questions} multiple-choice questions about: {topic}."
    if context:
        prompt += f"\nUse this study material:\n{context[:15000]}"

    prompt += """
    Return ONLY a valid JSON array with this exact structure:
    [
      {
        "question": "Question text?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct_index": 0,
        "explanation": "Why this answer is correct."
      }
    ]
    """
    response = client.models.generate_content(
        model=MODEL_ID,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    return json.loads(response.text)