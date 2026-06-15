from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from . import database
from . import pdf_reader
from . import ai_service

app = FastAPI(title="AI Study Assistant", version="1.0.0")

# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    # Allow any localhost origin (any port) during development so frontend
    # served on different ports (3000/3001) can connect.
    allow_origin_regex=r"http://localhost(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
def startup():
    database.init_db()

# ─── Models ───────────────────────────────────────────────
class AskRequest(BaseModel):
    note_id: int
    question: str

class QuizRequest(BaseModel):
    note_id: int
    num_questions: Optional[int] = 5

class FlashcardRequest(BaseModel):
    note_id: int
    num_cards: Optional[int] = 8

# ─── Routes ───────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "AI Study Assistant API is running!"}

@app.get("/status")
def status():
    ollama_ok = ai_service.check_ollama_status()
    model_ok = ai_service.model_installed() if ollama_ok else False
    return {
        "api": "running",
        "ollama": "connected" if ollama_ok else "not running - start with: ollama serve",
        "model": ai_service.MODEL_NAME,
        "model_ready": model_ok,
        "model_note": None if model_ok else (
            f"Model '{ai_service.MODEL_NAME}' not installed. Run: ollama pull {ai_service.MODEL_NAME}"
            if ollama_ok else "Ollama not reachable."
        ),
    }

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    file_bytes = await file.read()
    
    if len(file_bytes) > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB.")
    
    try:
        content = pdf_reader.extract_text(file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    
    note_id = database.save_note(file.filename, content)
    
    return {
        "success": True,
        "note_id": note_id,
        "filename": file.filename,
        "char_count": len(content),
        "message": f"PDF uploaded successfully! Extracted {len(content)} characters."
    }

@app.get("/notes")
def list_notes():
    notes = database.get_all_notes()
    return {"notes": notes}

@app.delete("/notes/{note_id}")
def delete_note(note_id: int):
    database.delete_note(note_id)
    return {"success": True, "message": "Note deleted."}

@app.post("/ask")
def ask_question(req: AskRequest):
    content = database.get_note_content(req.note_id)
    if not content:
        raise HTTPException(status_code=404, detail="Note not found.")
    
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    
    try:
        answer = ai_service.chat_with_pdf(content, req.question)
    except ConnectionError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except TimeoutError as e:
        raise HTTPException(status_code=504, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    return {"answer": answer, "question": req.question}

@app.post("/quiz")
def generate_quiz(req: QuizRequest):
    content = database.get_note_content(req.note_id)
    if not content:
        raise HTTPException(status_code=404, detail="Note not found.")
    
    try:
        questions = ai_service.generate_quiz(content, req.num_questions)
    except ConnectionError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    return {"questions": questions, "count": len(questions)}

@app.post("/flashcards")
def generate_flashcards(req: FlashcardRequest):
    content = database.get_note_content(req.note_id)
    if not content:
        raise HTTPException(status_code=404, detail="Note not found.")
    
    try:
        cards = ai_service.generate_flashcards(content, req.num_cards)
    except ConnectionError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    return {"flashcards": cards, "count": len(cards)}
