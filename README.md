# StudyAI — Your Personal AI Study Partner

Upload any PDF and instantly **chat with it, summarize it, generate quizzes, and build flashcards** — all powered by a local LLM via Ollama. 100% local, no API keys, private by design.

> Redesigned with a premium, Notion/Linear/Perplexity-inspired UI: dashboard, sidebar navigation, dark/light mode, glassmorphism, smooth animations, and a study-progress tracker.

---

## ✨ Features

- **AI Chat Assistant** — ask anything about your document, ChatGPT-style.
- **PDF Upload & Parsing** — drag & drop PDFs; text is extracted automatically.
- **Quiz Generator** — auto-generated multiple-choice quizzes with explanations and scoring.
- **Flashcards** — flippable cards in Grid or Focus mode for active recall.
- **Dashboard** — stats, quick actions, recent activity, and level progress.
- **Progress Tracking** — XP, levels, streaks, accuracy rings, and a 14-day activity heatmap (stored locally).
- **Dark & Light mode** — with a theme toggle that persists.

---

## � Screenshots

> Drop your images into `docs/screenshots/` using the filenames below and they'll render here.

| Landing | Dashboard |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| AI Chat | Quiz |
|---|---|
| ![AI Chat](docs/screenshots/chat.png) | ![Quiz](docs/screenshots/quiz.png) |

| Flashcards | Progress |
|---|---|
| ![Flashcards](docs/screenshots/flashcards.png) | ![Progress](docs/screenshots/progress.png) |

**Demo (GIF):**

![App demo](docs/screenshots/demo.gif)

<!-- Light/Dark mode -->
| Dark mode | Light mode |
|---|---|
| ![Dark mode](docs/screenshots/dark-mode.png) | ![Light mode](docs/screenshots/light-mode.png) |

---

## � Quick Start (2 commands)

> macOS / Linux. Requires **Python 3.10+**, **Node 18+**, and **curl**. Ollama is auto-installed if missing.

```bash
./setup.sh          # installs ALL dependencies + pulls the AI model
./run_services.sh   # starts Ollama, backend, and frontend
```

Then open **http://localhost:3000** (or 3001 if 3000 is busy).

That's it. `setup.sh` checks system tools, creates the Python venv, installs backend + frontend dependencies, installs Ollama if needed, and **pulls + verifies the AI model** so you never hit a "model not found" error.

### Use a different model
```bash
OLLAMA_MODEL=mistral ./setup.sh
OLLAMA_MODEL=mistral ./run_services.sh
```

---

## 🧩 Dependencies (all installed automatically)

**System tools**
- python3 (≥ 3.10), node (≥ 18) + npm, curl
- ollama (auto-installed on macOS/Linux if missing)

**Backend — Python (`backend/requirements.txt`)**
- fastapi, uvicorn, python-multipart, requests, PyPDF2, pdfplumber

**Frontend — npm (`frontend/package.json`)**
- react, react-dom, react-scripts, **lucide-react** (icons), web-vitals, testing libraries

**AI model (via Ollama, ~2GB)**
- `llama3.2` by default (override with `OLLAMA_MODEL`)

---

## 🛠️ Scripts

### `setup.sh` — one-shot setup
```bash
./setup.sh               # install everything (recommended)
./setup.sh --no-ollama   # skip Ollama install + model pull
OLLAMA_MODEL=mistral ./setup.sh
```
Verifies system deps, builds `backend/venv`, runs `npm install`, installs Ollama if missing, and pulls + verifies the model.

### `run_services.sh` — start the app
```bash
./run_services.sh            # start Ollama + backend + frontend (default)
./run_services.sh --ollama   # only Ollama (+ ensure model)
./run_services.sh --backend  # only backend (+ ensure model)
./run_services.sh --frontend # only frontend
```
Frees default ports (11434, 8000, 3000), opens Terminal windows on macOS (logs fall back to `logs/`), **ensures the model is installed before starting the backend**, and passes `OLLAMA_MODEL` / `OLLAMA_HOST` to the backend.

### `run_services` — one-word wrapper
A tiny convenience wrapper that runs `run_services.sh --all`, so you can start everything by typing one word:
```bash
./run_services            # same as: ./run_services.sh --all
OLLAMA_MODEL=mistral ./run_services   # env vars are forwarded
```
Any extra flags are passed straight through to `run_services.sh`.

---

## 📁 Project Structure

```
Al-study-assistance/
├── backend/
│   ├── main.py            ← FastAPI routes + /status (reports model readiness)
│   ├── ai_service.py      ← Ollama calls (model/host via env vars)
│   ├── database.py        ← SQLite operations
│   ├── pdf_reader.py      ← PDF text extraction
│   ├── requirements.txt
│   └── study.db           ← created automatically
├── frontend/
│   └── src/
│       ├── App.js         ← app shell, theme, routing
│       ├── styles.css     ← design system (tokens, dark/light, animations)
│       ├── lib/
│       │   └── stats.js   ← local progress/XP/streak store
│       └── components/
│           ├── Landing.js     ← marketing landing page
│           ├── Sidebar.js     ← navigation
│           ├── Topbar.js      ← search, status, theme toggle
│           ├── Dashboard.js   ← stats + quick actions + activity
│           ├── Progress.js    ← XP, streaks, accuracy
│           ├── Upload.js
│           ├── Chat.js
│           ├── Quiz.js
│           └── Flashcards.js
├── docs/
│   └── screenshots/       ← README images (see docs/screenshots/README.md)
├── setup.sh
├── run_services.sh
└── run_services           ← one-word wrapper for `run_services.sh --all`
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload a PDF file |
| GET | `/notes` | List all uploaded PDFs |
| DELETE | `/notes/{id}` | Delete a PDF |
| POST | `/ask` | Chat with a PDF |
| POST | `/quiz` | Generate an MCQ quiz |
| POST | `/flashcards` | Generate flashcards |
| GET | `/status` | API + Ollama status, model name & readiness |

Interactive API docs: **http://localhost:8000/docs**

`/status` now returns model info, e.g.:
```json
{ "api": "running", "ollama": "connected", "model": "llama3.2", "model_ready": true, "model_note": null }
```

---

## ⚙️ Configuration

The backend reads these environment variables (defaults shown):

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_MODEL` | `llama3.2` | Model used for chat, quizzes, flashcards |
| `OLLAMA_HOST` | `http://localhost:11434` | Ollama server URL |

---

## 🧪 Test the App

1. Open **http://localhost:3000** → topbar shows **Online** and the model as ready.
2. **Documents** → upload a PDF → click it to select (highlighted).
3. **AI Chat** → ask `"Explain the main topic"`.
4. **Quizzes** → pick a count → **Generate quiz** → answer → submit.
5. **Flashcards** → **Generate cards** → flip in Grid or Focus mode.
6. **Progress** → watch your XP, streak, and accuracy update.

---

## 🩺 Troubleshooting

**"Model not installed" / 404 on /ask**
```bash
ollama pull llama3.2     # or your OLLAMA_MODEL
```
`setup.sh` and `run_services.sh` do this automatically — re-run either if needed.

**Ollama not connecting?**
```bash
ollama serve
```

**Python module errors?**
```bash
cd backend && source venv/bin/activate && pip install -r requirements.txt
```

**React won't start?**
```bash
cd frontend && npm install
```

**PDF text extraction fails?**
- The PDF must contain real text (not a scanned image). Try another file.

**AI takes a while?**
- Normal on CPU (30–90s). Use smaller PDFs for faster responses.

---

## 🧱 Tech Stack

- **Frontend**: React + custom CSS design system + lucide-react icons
- **Backend**: FastAPI + Python
- **AI**: Ollama + Llama 3.2 (local, free)
- **Database**: SQLite
- **PDF**: pdfplumber + PyPDF2

All free, all local, no API keys needed. 🎉
