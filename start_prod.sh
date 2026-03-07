#!/bin/bash

# Start Production Environment
echo "🚀 Starting Production Environment..."

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo "📦 Installing PM2..."
    npm install -g pm2
fi

# Start API and Frontend using Ecosystem File
pm2 start ecosystem.config.js --env production

# Save PM2 list to resurrect on reboot
pm2 save

echo "✅ Production Environment Started!"
echo "📊 Monitor logs with: pm2 logs"
