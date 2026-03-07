#!/bin/bash

# Start Development Environment
echo "🛠️  Starting Development Environment..."

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo "📦 Installing PM2..."
    npm install -g pm2
fi

# Start API and Frontend using Ecosystem File (Staging/Dev mode)
pm2 start ecosystem.config.js --env development

echo "✅ Development Environment Started!"
echo "📊 Monitor logs with: pm2 logs"
