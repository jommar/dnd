#!/bin/bash

# Start development server for D&D Tabletop Game
# This script ensures the correct port is used and kills any conflicting processes

PORT=${PORT:-3086}

echo "Starting D&D Tabletop Game on port $PORT..."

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

# Start the development server
echo "Starting Nuxt development server on port $PORT..."
PORT=$PORT npm run dev