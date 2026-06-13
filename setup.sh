#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

usage() {
  cat <<EOF
Usage: $0 [--pull-ollama|--no-ollama]

Automates project setup:
  - checks for Python, Node, npm, and Ollama
  - creates backend virtualenv and installs Python deps
  - runs npm install in frontend
  - optionally runs 'ollama pull llama3.2'

Flags:
  --pull-ollama   Attempt to pull llama3.2 via ollama (requires ollama installed)
  --no-ollama     Skip any ollama checks/pull
  -h|--help       Show this help
EOF
}

PULL_OLLAMA=auto
while [[ $# -gt 0 ]]; do
  case "$1" in
    --pull-ollama) PULL_OLLAMA=yes; shift ;;
    --no-ollama) PULL_OLLAMA=no; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown arg: $1"; usage; exit 1 ;;
  esac
done

check_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing: $1" >&2
    return 1
  fi
}

echo "Starting setup in: $ROOT_DIR"

echo "Checking system dependencies..."
PY_OK=0
if check_cmd python3; then
  PY_VER=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")') || true
  echo "Found python3: $PY_VER"
  # Require 3.10+
  PY_MAJOR=$(echo "$PY_VER" | cut -d. -f1)
  PY_MINOR=$(echo "$PY_VER" | cut -d. -f2)
  if [ "$PY_MAJOR" -lt 3 ] || { [ "$PY_MAJOR" -eq 3 ] && [ "$PY_MINOR" -lt 10 ]; }; then
    echo "Python 3.10+ required. Please install/upgrade Python." >&2
    PY_OK=1
  fi
else
  echo "python3 not found. Install Python 3.10+ from https://www.python.org/downloads/" >&2
  PY_OK=1
fi

if check_cmd node; then
  NODE_VER=$(node -v | sed 's/^v//')
  NODE_MAJOR=$(echo "$NODE_VER" | cut -d. -f1)
  echo "Found node: v$NODE_VER"
  if [ "$NODE_MAJOR" -lt 18 ]; then
    echo "Node 18+ recommended. Please upgrade Node.js." >&2
  fi
else
  echo "node not found. Install Node.js from https://nodejs.org/" >&2
fi

if ! check_cmd npm; then
  echo "npm not found. Install Node.js (npm bundled)." >&2
fi

if check_cmd ollama; then
  echo "Found ollama"
  if [ "$PULL_OLLAMA" = "auto" ]; then
    read -r -p "ollama found. Pull llama3.2 now? [y/N]: " resp || true
    case "$resp" in
      [Yy]*) PULL_OLLAMA=yes ;;
      *) PULL_OLLAMA=no ;;
    esac
  fi
else
  echo "ollama not found. Skipping ollama steps." 
  PULL_OLLAMA=no
fi

if [ "$PY_OK" -ne 0 ]; then
  echo "Please fix Python installation and re-run the script." >&2
  exit 1
fi

echo "Setting up backend virtualenv and Python dependencies..."
cd "$ROOT_DIR/backend"
if [ ! -d "venv" ]; then
  echo "Creating virtualenv in backend/venv"
  python3 -m venv venv
else
  echo "Virtualenv already exists at backend/venv"
fi

echo "Installing Python packages into backend/venv..."
# Activate in subshell so the parent shell isn't modified
source venv/bin/activate
if [ -f requirements.txt ]; then
  pip install --upgrade pip
  pip install -r requirements.txt
else
  pip install --upgrade pip
  pip install fastapi uvicorn python-multipart requests PyPDF2 pdfplumber
fi
deactivate

echo "Setting up frontend dependencies..."
cd "$ROOT_DIR/frontend"
if [ -f package.json ]; then
  npm install
else
  echo "No package.json found in frontend/. If you need to create a React app, run: npx create-react-app . --template minimal" >&2
fi

if [ "$PULL_OLLAMA" = "yes" ]; then
  echo "Pulling llama3.2 via ollama (may take a while)..."
  ollama pull llama3.2
  echo "Pull complete. Test with: ollama run llama3.2" 
fi

echo "Making helper scripts executable"
if [ -f "$ROOT_DIR/run_services.sh" ]; then
  chmod +x "$ROOT_DIR/run_services.sh" || true
fi
if [ -f "$ROOT_DIR/run_services" ]; then
  chmod +x "$ROOT_DIR/run_services" || true
fi

cat <<EOF
Setup complete.

Next steps:
- Start Ollama (if you haven't): ollama serve
- Start backend: cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000
- Start frontend: cd frontend && npm start

To run this script again: chmod +x setup.sh && ./setup.sh
EOF
