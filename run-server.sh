#!/bin/bash

# Wellseen Server Launcher
echo "🌱 Starting Wellseen server..."

# Check if we're in the right directory
if [ ! -f "server/index.js" ]; then
    echo "❌ server/index.js not found. Please run from the project root directory."
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    exit 1
fi

# Set environment variables
export NODE_ENV=production
export PORT=${PORT:-3000}

echo "🔧 Environment: $NODE_ENV"
echo "📡 Port: $PORT"
echo ""
echo "🌟 Wellseen Features:"
echo "   • POST /api/check-in - Submit mood check-ins"
echo "   • POST /api/wellness-suggestions - Get mood-based suggestions"
echo "   • GET /api/health - Health check endpoint"
echo ""

# Start the server
cd server
echo "🚀 Launching Wellseen API..."
node index.js