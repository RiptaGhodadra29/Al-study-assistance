# 🎓 AI Study Assistant — Complete Setup Guide

## ⚡ Quick Start (60-minute guide)

---

## STEP 1 — Install Prerequisites (10 min)

### Python
Download from: https://www.python.org/downloads/
```
python --version   # Should show 3.10+
```

### Node.js
Download from: https://nodejs.org/
```
node -v    # Should show 18+
npm -v
```

### Ollama
Download from: https://ollama.com/download
After install, run in terminal:
```
ollama pull llama3.2
```
Wait for download (~2GB). Then test:
```
ollama run llama3.2
# Type "hello" → should get a response
# Press Ctrl+D to exit
```

---

## STEP 2 — Backend Setup (10 min)

Open a terminal and run:

```bash
cd ai-study-assistant/backend

# Create virtual environment
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn python-multipart requests PyPDF2 pdfplumber
```

---

## STEP 3 — Frontend Setup (5 min)

Open a NEW terminal:

```bash
cd ai-study-assistant/frontend

# Install React dependencies
npm install
```

If `package.json` doesn't exist yet, run:
```bash
npx create-react-app . --template minimal
npm install
```
Then copy all files from `src/` into the new `src/` folder (replace App.js, add styles.css, components/).

---

## STEP 4 — Run Everything (2 min)

### Terminal 1 — Start Ollama:
```bash
ollama serve
```
Keep this running.

### Terminal 2 — Start Backend:
```bash
cd ai-study-assistant/backend
# Activate venv first!
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

uvicorn main:app --reload --port 8000
```
You should see: `Uvicorn running on http://127.0.0.1:8000`

### Terminal 3 — Start Frontend:
```bash
cd ai-study-assistant/frontend
npm start
```
Browser opens at: **http://localhost:3000** ✅

---

## Automated setup (macOS / Linux)

Two helper scripts are included to streamline setup and running services:

- `setup.sh`: creates the backend virtualenv, installs Python and Node dependencies, and optionally pulls the `llama3.2` model via Ollama.
    - Make executable and run:
        ```bash
        chmod +x setup.sh
        ./setup.sh          # follow prompts
        ./setup.sh --pull-ollama   # explicitly pull llama3.2
        ```

- `run_services.sh`: starts Ollama, the backend, and the frontend in separate Terminal.app windows on macOS (or runs them in background and logs to `logs/` when `osascript` is unavailable). Examples:
    ```bash
    chmod +x run_services.sh
    ./run_services.sh --all        # start ollama, backend, frontend
    ./run_services.sh --backend    # start only the backend
    ./run_services.sh --frontend   # start only the frontend
    ```

Alternatively, a convenience wrapper `run_services` is provided so you can start everything with a single command:
```bash
chmod +x run_services
./run_services    # starts Ollama, backend, frontend
```

Notes:
- The scripts attempt to free their default ports (11434, 8000, 3000) before starting services.
- `run_services.sh` opens Terminal windows on macOS for interactive logs; fallback logs are saved to `logs/`.


## STEP 5 — Test the App

1. Go to http://localhost:3000
2. Check the header: API ✅ Ollama ✅ (both green)
3. Click **📂 Upload** → upload any PDF
4. Click the PDF to select it (border turns purple)
5. Click **💬 Chat** → ask: `"Explain the main topic"`
6. Click **🧠 Quiz** → set 5 questions → click Generate
7. Click **🃏 Flashcards** → Generate Cards

---

## File Structure

```
ai-study-assistant/
├── backend/
│   ├── main.py          ← FastAPI routes (/upload /ask /quiz /flashcards)
│   ├── database.py      ← SQLite operations
│   ├── pdf_reader.py    ← PDF text extraction
│   ├── ai_service.py    ← Ollama AI calls
│   ├── requirements.txt
│   └── study.db         ← Created automatically
└── frontend/
    └── src/
        ├── App.js
        ├── styles.css
        └── components/
            ├── Upload.js
            ├── Chat.js
            ├── Quiz.js
            └── Flashcards.js
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /upload | Upload PDF file |
| GET | /notes | List all uploaded PDFs |
| DELETE | /notes/{id} | Delete a PDF |
| POST | /ask | Chat with PDF |
| POST | /quiz | Generate MCQ quiz |
| POST | /flashcards | Generate flashcards |
| GET | /status | Check API + Ollama status |

Test API at: http://localhost:8000/docs

---

## Troubleshooting

**Ollama not connecting?**
```bash
ollama serve   # Run in terminal
```

**Module not found errors?**
```bash
pip install fastapi uvicorn python-multipart requests PyPDF2 pdfplumber
```

**React won't start?**
```bash
npm install    # Run in frontend folder
```

**PDF text extraction fails?**
- Make sure PDF is not scanned/image-based (needs text content)
- Try a different PDF

**AI takes too long?**
- Normal! llama3.2 takes 30–90 seconds on CPU
- Use smaller PDFs for faster responses

---

## Tech Stack

- **Frontend**: React (no extra libraries needed)
- **Backend**: FastAPI + Python
- **AI**: Ollama + Llama 3.2 (runs locally, 100% free)
- **Database**: SQLite (no setup needed)
- **PDF**: pdfplumber + PyPDF2

All free, all local, no API keys needed! 🎉
