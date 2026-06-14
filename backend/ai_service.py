import os
import requests
import json
import re

# Host + model are configurable via environment so the setup/run scripts and
# the backend always stay in sync. Defaults match setup.sh.
OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "http://localhost:11434").rstrip("/")
MODEL_NAME = os.environ.get("OLLAMA_MODEL", "llama3.2")
OLLAMA_URL = f"{OLLAMA_HOST}/api/generate"
OLLAMA_TAGS_URL = f"{OLLAMA_HOST}/api/tags"

def ask_ai(prompt: str, system: str = "") -> str:
    """Send a prompt to Ollama and get a response"""
    full_prompt = f"{system}\n\n{prompt}" if system else prompt
    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": full_prompt,
                "stream": False,
                "options": {
                    "temperature": 0.7,
                    "num_predict": 1024
                }
            },
            timeout=120
        )
        response.raise_for_status()
        return response.json().get("response", "No response from AI.")
    except requests.exceptions.ConnectionError:
        raise ConnectionError("Cannot connect to Ollama. Make sure Ollama is running: run 'ollama serve' in terminal.")
    except requests.exceptions.Timeout:
        raise TimeoutError("Ollama took too long to respond. Try a shorter question or smaller PDF.")
    except requests.exceptions.HTTPError as e:
        if e.response is not None and e.response.status_code == 404:
            raise Exception(
                f"Model '{MODEL_NAME}' is not installed in Ollama. "
                f"Run: ollama pull {MODEL_NAME}"
            )
        raise Exception(f"AI error: {str(e)}")
    except Exception as e:
        raise Exception(f"AI error: {str(e)}")

def chat_with_pdf(content: str, question: str) -> str:
    """Answer a question based on PDF content"""
    truncated = content[:6000] if len(content) > 6000 else content
    prompt = f"""You are a helpful study assistant. Use the following PDF content to answer the student's question clearly and thoroughly.

PDF CONTENT:
{truncated}

STUDENT QUESTION:
{question}

ANSWER:"""
    return ask_ai(prompt)

def generate_quiz(content: str, num_questions: int = 5) -> list:
    """Generate MCQ quiz from PDF content"""
    truncated = content[:5000] if len(content) > 5000 else content
    prompt = f"""Generate exactly {num_questions} multiple choice questions from the following study material.

STRICT FORMAT - follow exactly:
Q1: [question text]
A) [option]
B) [option]
C) [option]
D) [option]
Answer: [A/B/C/D]
Explanation: [brief explanation]

Q2: [question text]
... and so on

STUDY MATERIAL:
{truncated}

Generate {num_questions} questions now:"""

    raw = ask_ai(prompt)
    return parse_quiz(raw, num_questions)

def parse_quiz(raw: str, num_questions: int) -> list:
    """Parse raw AI quiz output into structured list"""
    questions = []
    blocks = re.split(r'\n(?=Q\d+:)', raw.strip())

    for block in blocks:
        if not block.strip():
            continue
        q_match = re.search(r'Q\d+:\s*(.+)', block)
        a_match = re.search(r'A\)\s*(.+)', block)
        b_match = re.search(r'B\)\s*(.+)', block)
        c_match = re.search(r'C\)\s*(.+)', block)
        d_match = re.search(r'D\)\s*(.+)', block)
        ans_match = re.search(r'Answer:\s*([A-D])', block)
        exp_match = re.search(r'Explanation:\s*(.+)', block, re.DOTALL)

        if q_match and a_match and b_match and ans_match:
            questions.append({
                "question": q_match.group(1).strip(),
                "options": {
                    "A": a_match.group(1).strip(),
                    "B": b_match.group(1).strip() if b_match else "",
                    "C": c_match.group(1).strip() if c_match else "",
                    "D": d_match.group(1).strip() if d_match else "",
                },
                "answer": ans_match.group(1).strip(),
                "explanation": exp_match.group(1).strip()[:200] if exp_match else ""
            })

    # Fallback if parsing fails
    if not questions:
        questions = [{"question": "Quiz generation failed. Try again.", "options": {"A": "-", "B": "-", "C": "-", "D": "-"}, "answer": "A", "explanation": ""}]

    return questions[:num_questions]

def generate_flashcards(content: str, num_cards: int = 8) -> list:
    """Generate flashcards from PDF content"""
    truncated = content[:5000] if len(content) > 5000 else content
    prompt = f"""Generate exactly {num_cards} flashcards from the following study material.

STRICT FORMAT - follow exactly:
CARD 1
Front: [concept or question]
Back: [definition or answer]

CARD 2
Front: [concept or question]
Back: [definition or answer]

... and so on

STUDY MATERIAL:
{truncated}

Generate {num_cards} flashcards now:"""

    raw = ask_ai(prompt)
    return parse_flashcards(raw, num_cards)

def parse_flashcards(raw: str, num_cards: int) -> list:
    """Parse raw AI flashcard output into structured list"""
    cards = []
    blocks = re.split(r'\n(?=CARD \d+)', raw.strip())

    for block in blocks:
        front_match = re.search(r'Front:\s*(.+)', block)
        back_match = re.search(r'Back:\s*(.+)', block, re.DOTALL)

        if front_match and back_match:
            back_text = back_match.group(1).strip()
            # Clean up back text (stop at next Front: or CARD)
            back_text = re.split(r'\nFront:|\nCARD ', back_text)[0].strip()
            cards.append({
                "front": front_match.group(1).strip(),
                "back": back_text[:300]
            })

    if not cards:
        cards = [{"front": "Flashcard generation failed", "back": "Please try again with a different PDF"}]

    return cards[:num_cards]

def list_models() -> list:
    """Return the list of installed Ollama model names (empty if unreachable)."""
    try:
        response = requests.get(OLLAMA_TAGS_URL, timeout=5)
        if response.status_code != 200:
            return []
        return [m.get("name", "") for m in response.json().get("models", [])]
    except Exception:
        return []

def model_installed() -> bool:
    """Check whether the configured model is available in Ollama."""
    models = list_models()
    # Match with or without an explicit ':latest' tag
    return any(m == MODEL_NAME or m.split(":")[0] == MODEL_NAME.split(":")[0] for m in models)

def check_ollama_status() -> bool:
    """Check if Ollama is running"""
    try:
        response = requests.get(OLLAMA_TAGS_URL, timeout=5)
        return response.status_code == 200
    except Exception:
        return False
