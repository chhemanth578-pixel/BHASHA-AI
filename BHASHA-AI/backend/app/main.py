from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.ai_service import generate_ai_response

app = FastAPI(
    title="BHASHA AI",
    description="A multilingual AI assistant for Indian languages",
    version="1.0.0"
)
import os

app.add_middleware(
    CORSMiddleware,
allow_origins=[
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "https://bhasha-ai-psi.vercel.app",
    os.getenv("FRONTEND_URL", ""),
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    language: str

@app.get("/")
def home():
    return {
        "message": "Welcome to BHASHA AI Backend!",
        "status": "running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "BHASHA AI"
    }


@app.post("/chat")
async def chat(request: ChatRequest):
    message = request.message.strip()
    language = request.language.lower()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    supported_languages = [
        "english",
        "hindi",
        "telugu",
        "tamil",
        "kannada",
        "malayalam",
        "bengali",
        "marathi",
        "gujarati",
        "punjabi"
    ]

    if language not in supported_languages:
        raise HTTPException(
            status_code=400,
            detail="Unsupported language"
        )

    reply = await generate_ai_response(message, language)

    return {
        "reply": reply,
        "language": language,
        "status": "success"
    }
