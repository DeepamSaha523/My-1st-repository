#!/bin/bash

# Valorant WhatsApp Bot Setup Script

echo "🎮 Setting up Valorant WhatsApp Bot..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'.' -f1 | sed 's/v//')
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Current version: $(node --version)"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit the .env file with your configuration before starting the bot"
else
    echo "✅ .env file already exists"
fi

# Create whatsapp-session directory
mkdir -p whatsapp-session
echo "📁 Created session directory"

echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your player usernames and configuration"
echo "2. Run 'npm start' to start the bot"
echo "3. Scan the QR code with your WhatsApp mobile app"
echo "4. The bot will automatically find your Valorant group chat"
echo ""
echo "Commands to get started:"
echo "  npm start        # Start the bot"
echo "  npm run dev      # Start in development mode with auto-restart"
echo ""
echo "For help, check the README.md file or use !help in WhatsApp"
