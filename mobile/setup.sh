#!/bin/bash

# Blazentra Mobile App - macOS/Linux Setup Script

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  🚀 Blazentra Mobile App - Setup Script"
echo "═══════════════════════════════════════════════════════════"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js is installed:"
node --version

# Check if in the correct directory
if [ ! -f "package.json" ]; then
    echo ""
    echo "⚠️  package.json not found!"
    echo "Please run this script from the mobile directory"
    echo ""
    exit 1
fi

echo ""
echo "Step 1: Installing dependencies..."
echo "─────────────────────────────────"
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed successfully"

# Check if .env exists
if [ ! -f ".env" ]; then
    echo ""
    echo "Step 2: Setting up environment variables..."
    echo "──────────────────────────────────────────"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "✓ Created .env file from template"
        echo ""
        echo "⚠️  IMPORTANT: Please edit .env and add your Supabase credentials:"
        echo "   - EXPO_PUBLIC_SUPABASE_URL"
        echo "   - EXPO_PUBLIC_SUPABASE_ANON_KEY"
    fi
else
    echo "✓ .env file already exists"
fi

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  ✅ Setup Complete!"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "📱 To start development, run:"
echo "   npm start"
echo ""
echo "🍎 Then press 'i' for iOS or 'a' for Android"
echo ""
echo "📖 For more info, see:"
echo "   - README.md (this directory)"
echo "   - MOBILE_DEVELOPMENT_GUIDE.md (parent directory)"
echo "   - MOBILE_QUICK_REFERENCE.md (parent directory)"
echo ""
