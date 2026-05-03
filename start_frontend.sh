#!/bin/bash
set -e

echo "🎨 Starting AEROCHAIN Frontend..."

cd "$(dirname "$0")/frontend"

if [ ! -d "node_modules" ]; then
  echo "📦 Installing Node dependencies..."
  npm install
fi

echo "✅ Starting Vite dev server on http://localhost:3000"
echo ""

npm run dev
