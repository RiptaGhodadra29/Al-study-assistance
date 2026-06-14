#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
OLLAMA_MODEL="${OLLAMA_MODEL:-llama3.2}"
OLLAMA_HOST="${OLLAMA_HOST:-http://127.0.0.1:11434}"

usage() {
  cat <<EOF
Usage: $0 [--all|--ollama|--backend|--frontend]

Starts services in separate Terminal windows (macOS Terminal.app) or
falls back to background processes with logs in ./logs/.

Options:
  --all        Start Ollama, backend, and frontend
  --ollama     Start Ollama only
  --backend    Start backend only
  --frontend   Start frontend only
  -h|--help    Show this help
EOF
}

if [ "$#" -eq 0 ]; then
  MODE=all
else
  case "$1" in
    --all) MODE=all ;;
    --ollama) MODE=ollama ;;
    --backend) MODE=backend ;;
    --frontend) MODE=frontend ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown arg: $1"; usage; exit 1 ;;
  esac
fi

mkdir -p "$ROOT_DIR/logs"

start_in_terminal() {
  local cmd="$1"
  # Use Terminal.app via osascript on macOS when available
  if command -v osascript >/dev/null 2>&1; then
    # Escape backslashes and double-quotes for safe embedding in AppleScript
    esc_cmd=$(printf '%s' "$cmd" | sed -e 's/\\\\/\\\\\\\\/g' -e 's/"/\\\"/g')
    osascript -e "tell application \"Terminal\" to activate" -e "tell application \"Terminal\" to do script \"$esc_cmd\""
  else
    echo "osascript not available — running in background and logging to logs/"
    bash -lc "$cmd" > "$ROOT_DIR/logs/service-$(date +%s).log" 2>&1 &
  fi
}

stop_port() {
  local port="$1"
  local pids
  pids=$(lsof -t -iTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)
  if [ -n "$pids" ]; then
    echo "Found process(es) on port $port: $pids — attempting graceful stop"
    kill $pids 2>/dev/null || true
    sleep 1
    pids=$(lsof -t -iTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)
    if [ -n "$pids" ]; then
      echo "Port $port still in use by: $pids — forcing kill"
      kill -9 $pids 2>/dev/null || true
      sleep 0.5
    fi
    echo "Port $port freed"
  fi
}

start_ollama() {
  echo "Ensuring Ollama not already running on port 11434"
  # If the Ollama macOS app is running, ask it to quit first so it won't
  # rebind the port when we try to start the CLI server.
  if command -v osascript >/dev/null 2>&1; then
    echo "Attempting to quit Ollama.app if running..."
    osascript -e 'tell application "Ollama" to quit' >/dev/null 2>&1 || true
  fi

  # Ensure any process listening on 11434 is stopped
  # If something is already listening, check if it's Ollama (GUI or CLI).
  existing_pids=$(lsof -t -iTCP:11434 -sTCP:LISTEN 2>/dev/null || true)
  if [ -n "$existing_pids" ]; then
    for p in $existing_pids; do
      cmdline=$(ps -p $p -o args= 2>/dev/null || true)
      if echo "$cmdline" | grep -qi "ollama"; then
        echo "Ollama already running (PID $p): $cmdline — skipping start."
        # Wait for the HTTP API to be available
        retries=0
        until curl -sS http://127.0.0.1:11434/api/tags >/dev/null 2>&1 || [ $retries -ge 12 ]; do
          sleep 1
          retries=$((retries + 1))
        done
        if [ $retries -ge 12 ]; then
          echo "Warning: Ollama did not respond on port 11434 after 12s. Current listeners:"
          lsof -iTCP:11434 -sTCP:LISTEN -n -P || true
          return 1
        fi
        echo "Ollama HTTP API is up (existing process)."
        return 0
      fi
    done
    # If we reach here, something else is using the port — attempt to free it
    stop_port 11434
  else
    stop_port 11434
  fi

  echo "Starting Ollama (logs -> logs/ollama.log)"
  # Ensure ollama binary exists
  if ! command -v ollama >/dev/null 2>&1; then
    echo "ollama binary not found in PATH. Please install Ollama or add it to PATH." >&2
    return 1
  fi

  # Start Ollama via Terminal (interactive) or background fallback
  start_in_terminal "cd '$ROOT_DIR' && ollama serve | tee '$ROOT_DIR/logs/ollama.log'"

  # Wait for Ollama HTTP API to come up (with timeout)
  echo "Waiting for Ollama HTTP API on http://127.0.0.1:11434..."
  retries=0
  until curl -sS http://127.0.0.1:11434/api/tags >/dev/null 2>&1 || [ $retries -ge 12 ]; do
    sleep 1
    retries=$((retries + 1))
  done
  if [ $retries -ge 12 ]; then
    echo "Warning: Ollama did not respond on port 11434 after 12s. Current listeners:"
    lsof -iTCP:11434 -sTCP:LISTEN -n -P || true
  else
    echo "Ollama HTTP API is up."
  fi
}

ensure_model() {
  # Guarantee the configured model is installed so /ask never returns a
  # '404 model not found'. Pulls it on first run if missing.
  if ! command -v ollama >/dev/null 2>&1; then
    echo "ollama not found in PATH — skipping model check." >&2
    return 0
  fi
  # Make sure the API is reachable before querying models
  retries=0
  until curl -sf "$OLLAMA_HOST/api/tags" >/dev/null 2>&1 || [ $retries -ge 15 ]; do
    sleep 1; retries=$((retries + 1))
  done
  if ollama list 2>/dev/null | awk '{print $1}' | grep -qE "^${OLLAMA_MODEL}(:|$)"; then
    echo "Model '$OLLAMA_MODEL' is installed."
  else
    echo "Model '$OLLAMA_MODEL' missing — pulling now (~2GB, one time)..."
    ollama pull "$OLLAMA_MODEL"
    echo "Model '$OLLAMA_MODEL' pulled."
  fi
}

start_backend() {
  echo "Ensuring backend not already running on port 8000"
  pkill -f "uvicorn backend.main:app" 2>/dev/null || true
  sleep 1
  stop_port 8000
  echo "Starting backend (logs -> logs/backend.log)"
  start_in_terminal "bash -lc 'cd \"$ROOT_DIR\" && source backend/venv/bin/activate && OLLAMA_MODEL=\"$OLLAMA_MODEL\" OLLAMA_HOST=\"$OLLAMA_HOST\" exec uvicorn backend.main:app --reload --port 8000'"
}

start_frontend() {
  echo "Ensuring frontend dev server not already running on port 3000"
  stop_port 3000
  echo "Starting frontend (logs -> logs/frontend.log)"
  start_in_terminal "bash -lc 'cd \"$ROOT_DIR/frontend\" && npm start'"
}

case "$MODE" in
  all)
    start_ollama
    sleep 1
    ensure_model
    start_backend
    sleep 1
    start_frontend
    ;;
  ollama)
    start_ollama
    ensure_model
    ;;
  backend)
    ensure_model
    start_backend
    ;;
  frontend)
    start_frontend
    ;;
esac

echo "Started requested services. Check logs/ for output if not using Terminal windows."
