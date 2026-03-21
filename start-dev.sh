#!/bin/bash

# Start development server for D&D Tabletop Game
# This script ensures the correct port is used and kills any conflicting processes

PORT=${PORT:-3086}
HOST=${HOST:-localhost}
NGROK_LOG=${NGROK_LOG:-/tmp/dnd-ngrok.log}
NGROK_PID=""

echo "Starting D&D Tabletop Game on $HOST:$PORT..."

cleanup() {
    if [ -n "$NGROK_PID" ] && kill -0 "$NGROK_PID" 2>/dev/null; then
        echo "Stopping ngrok tunnel (PID $NGROK_PID)..."
        kill "$NGROK_PID" 2>/dev/null
    fi
}

trap cleanup EXIT

if [ ! -f ".env" ]; then
    echo "WARNING: .env file not found. AI Game Master will not work until environment variables are configured."
elif ! grep -Eq '^OPENROUTER_API_KEY=.+$' .env || grep -Eq '^OPENROUTER_API_KEY=(your_openrouter_api_key_here)?$' .env; then
    echo "WARNING: OPENROUTER_API_KEY is missing or still set to the placeholder value in .env."
    echo "         Shared multiplayer chat will work, but AI Game Master requests will fail until this is configured."
fi

# Kill any processes using the target port
echo "Checking for processes on port $PORT..."
if lsof -ti:$PORT > /dev/null 2>&1; then
    echo "Found processes on port $PORT. Killing them..."
    lsof -ti:$PORT | xargs kill -9 2>/dev/null
    sleep 1
fi

# Also check for processes on port 3000 (common fallback)
echo "Checking for processes on port 3000..."
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "Found processes on port 3000. Killing them..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null
    sleep 1
fi

# Start ngrok tunnel if available
if command -v ngrok >/dev/null 2>&1; then
    echo "Starting ngrok tunnel for http://localhost:$PORT ..."
    ngrok http "$PORT" --log=stdout > "$NGROK_LOG" 2>&1 &
    NGROK_PID=$!
    echo "ngrok started in background (PID $NGROK_PID)."
    echo "Tunnel status: http://127.0.0.1:4040"
    echo "ngrok log: $NGROK_LOG"
else
    echo "ngrok not found in PATH. Skipping tunnel startup."
fi

# Start the development server
echo "Starting Nuxt development server on $HOST:$PORT..."
HOST=$HOST PORT=$PORT npm run dev
