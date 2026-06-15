#!/usr/bin/env bash
# ============================================================================
#  StudyAI — One-shot setup
#  Installs EVERY dependency the project needs so it runs in one go.
#
#  Usage:
#     ./setup.sh                 # install everything (recommended)
#     ./setup.sh --no-ollama     # skip Ollama install + model pull
#     OLLAMA_MODEL=mistral ./setup.sh   # use a different model
#
#  Dependencies handled by this script
#  -----------------------------------
#   System tools (must exist / auto-checked):
#     - python3 (>= 3.10)
#     - node    (>= 18)  + npm
#     - curl
#     - ollama  (auto-installed on macOS/Linux if missing)
#
#   Backend Python packages (backend/requirements.txt):
#     fastapi, uvicorn, python-multipart, requests, PyPDF2, pdfplumber
#
#   Frontend npm packages (frontend/package.json):
#     react, react-dom, react-scripts, lucide-react, web-vitals, testing libs
#
#   AI model (pulled via Ollama, ~2GB):
#     ${OLLAMA_MODEL:-llama3.2}
# ============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
OLLAMA_MODEL="${OLLAMA_MODEL:-llama3.2}"
OLLAMA_HOST="${OLLAMA_HOST:-http://127.0.0.1:11434}"
WITH_OLLAMA=1

for arg in "$@"; do
  case "$arg" in
    --no-ollama) WITH_OLLAMA=0 ;;
    -h|--help)
      sed -n '2,40p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $arg"; exit 1 ;;
  esac
done

# ---------- pretty logging ----------
info()  { printf "\033[1;36m▸ %s\033[0m\n" "$*"; }
ok()    { printf "\033[1;32m✓ %s\033[0m\n" "$*"; }
warn()  { printf "\033[1;33m! %s\033[0m\n" "$*"; }
err()   { printf "\033[1;31m✗ %s\033[0m\n" "$*" >&2; }
have()  { command -v "$1" >/dev/null 2>&1; }

echo "============================================================"
echo "  StudyAI setup — $ROOT_DIR"
echo "  Model: $OLLAMA_MODEL"
echo "============================================================"

# ---------------------------------------------------------------------------
# 1. System dependency checks
# ---------------------------------------------------------------------------
info "Checking system dependencies..."
FATAL=0

if have python3; then
  PY_VER=$(python3 -c 'import sys;print(f"{sys.version_info.major}.{sys.version_info.minor}")')
  PY_MAJOR=${PY_VER%%.*}; PY_MINOR=${PY_VER##*.}
  if [ "$PY_MAJOR" -lt 3 ] || { [ "$PY_MAJOR" -eq 3 ] && [ "$PY_MINOR" -lt 10 ]; }; then
    err "Python 3.10+ required (found $PY_VER). Install from https://www.python.org/downloads/"; FATAL=1
  else
    ok "python3 $PY_VER"
  fi
else
  err "python3 not found. Install Python 3.10+ from https://www.python.org/downloads/"; FATAL=1
fi

if have node; then
  NODE_MAJOR=$(node -v | sed 's/^v//' | cut -d. -f1)
  [ "$NODE_MAJOR" -lt 18 ] && warn "Node 18+ recommended (found $(node -v))." || ok "node $(node -v)"
else
  err "node not found. Install Node.js 18+ from https://nodejs.org/"; FATAL=1
fi

have npm  && ok "npm $(npm -v)"  || { err "npm not found (bundled with Node.js)."; FATAL=1; }
have curl && ok "curl present"   || { err "curl not found. Please install curl."; FATAL=1; }

if [ "$FATAL" -ne 0 ]; then
  err "Fix the missing system dependencies above and re-run ./setup.sh"; exit 1
fi

# ---------------------------------------------------------------------------
# 2. Ollama install (auto on macOS/Linux)
# ---------------------------------------------------------------------------
if [ "$WITH_OLLAMA" -eq 1 ]; then
  if have ollama; then
    ok "ollama present"
  else
    warn "ollama not found — installing..."
    if [ "$(uname -s)" = "Darwin" ] && have brew; then
      brew install ollama || true
    else
      curl -fsSL https://ollama.com/install.sh | sh || true
    fi
    if have ollama; then ok "ollama installed"; else
      err "Could not auto-install Ollama. Install from https://ollama.com/download then re-run."; exit 1
    fi
  fi
fi

# ---------------------------------------------------------------------------
# 3. Backend: virtualenv + Python deps
# ---------------------------------------------------------------------------
info "Setting up backend (Python venv + dependencies)..."
cd "$ROOT_DIR/backend"
[ -d venv ] || python3 -m venv venv
# shellcheck disable=SC1091
source venv/bin/activate
python -m pip install --upgrade pip >/dev/null
if [ -f requirements.txt ]; then
  pip install -r requirements.txt
else
  pip install fastapi uvicorn python-multipart requests PyPDF2 pdfplumber
fi
deactivate
ok "Backend dependencies installed (backend/venv)"

# ---------------------------------------------------------------------------
# 4. Frontend: npm deps (includes lucide-react)
# ---------------------------------------------------------------------------
info "Setting up frontend (npm install)..."
cd "$ROOT_DIR/frontend"
npm install
ok "Frontend dependencies installed (frontend/node_modules)"

# ---------------------------------------------------------------------------
# 5. Ollama: ensure server is up, then pull + verify the model
#    (this is the step that prevents the '404 model not found' error)
# ---------------------------------------------------------------------------
if [ "$WITH_OLLAMA" -eq 1 ]; then
  info "Ensuring Ollama server is running..."
  TMP_SERVE_PID=""
  if ! curl -sf "$OLLAMA_HOST/api/tags" >/dev/null 2>&1; then
    nohup ollama serve >/tmp/studyai-ollama-setup.log 2>&1 &
    TMP_SERVE_PID=$!
    for _ in $(seq 1 20); do
      curl -sf "$OLLAMA_HOST/api/tags" >/dev/null 2>&1 && break
      sleep 1
    done
  fi

  if curl -sf "$OLLAMA_HOST/api/tags" >/dev/null 2>&1; then
    ok "Ollama server reachable"
    info "Checking for model '$OLLAMA_MODEL'..."
    if ollama list 2>/dev/null | awk '{print $1}' | grep -qE "^${OLLAMA_MODEL}(:|$)"; then
      ok "Model '$OLLAMA_MODEL' already installed"
    else
      warn "Model '$OLLAMA_MODEL' not found — pulling now (~2GB, one time)..."
      ollama pull "$OLLAMA_MODEL"
      ok "Model '$OLLAMA_MODEL' pulled"
    fi
    # Final verification so we fail loudly here rather than at runtime
    if ollama list 2>/dev/null | awk '{print $1}' | grep -qE "^${OLLAMA_MODEL}(:|$)"; then
      ok "Verified model '$OLLAMA_MODEL' is ready"
    else
      err "Model '$OLLAMA_MODEL' still missing after pull. Try manually: ollama pull $OLLAMA_MODEL"
    fi
  else
    warn "Could not reach Ollama server to pull the model."
    warn "Start it later with 'ollama serve' then run: ollama pull $OLLAMA_MODEL"
  fi

  # Stop the temporary server we started just for the pull
  if [ -n "$TMP_SERVE_PID" ]; then
    kill "$TMP_SERVE_PID" >/dev/null 2>&1 || true
  fi
fi

# ---------------------------------------------------------------------------
# 6. Make run script executable
# ---------------------------------------------------------------------------
chmod +x "$ROOT_DIR/run_services.sh" 2>/dev/null || true

echo "============================================================"
ok "Setup complete!"
echo ""
echo "  Start the whole app with ONE command:"
echo "     ./run_services.sh"
echo ""
echo "  Then open the frontend (usually http://localhost:3000)."
echo "============================================================"
