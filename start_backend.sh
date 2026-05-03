#!/bin/bash
set -e

echo "🚀 Starting AEROCHAIN Backend..."

cd "$(dirname "$0")/backend"

# Install deps if needed
if ! python3 -c "import fastapi" 2>/dev/null; then
  echo "📦 Installing Python dependencies..."
  pip3 install -r requirements.txt --break-system-packages
fi

echo "✅ Starting FastAPI on http://localhost:8000"
echo "📡 WebSocket: ws://localhost:8000/ws/drones"
echo "📚 API Docs: http://localhost:8000/docs"
echo ""

uvicorn main:app --host 0.0.0.0 --port 8000 --reload
