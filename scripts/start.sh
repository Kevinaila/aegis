#!/usr/bin/env bash
# Aegis Protocol — Start all services

set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo ""
echo "  ╔══════════════════════════════════╗"
echo "  ║     Aegis Protocol Launcher      ║"
echo "  ╚══════════════════════════════════╝"
echo ""

# Check virtualenv
if [ ! -f "$ROOT/.venv/bin/python3" ]; then
  echo "⚙️  Creating virtual environment..."
  python3 -m venv "$ROOT/.venv"
  "$ROOT/.venv/bin/pip" install -q cryptography fastapi uvicorn httpx pytest
fi

echo "🔗 Starting Backend API on http://localhost:8000 ..."
cd "$ROOT"
.venv/bin/uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

echo "🎨 Starting Frontend on http://localhost:3000 ..."
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Aegis Protocol is running!"
echo "   Backend:  http://localhost:8000"
echo "   Frontend: http://localhost:3000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
