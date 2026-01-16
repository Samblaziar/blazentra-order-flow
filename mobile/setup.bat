@echo off
REM Blazentra Mobile App - Windows Setup Script

setlocal enabledelayedexpansion

echo.
echo ═══════════════════════════════════════════════════════════
echo   🚀 Blazentra Mobile App - Setup Script
echo ═══════════════════════════════════════════════════════════
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js is installed: !NODE_VERSION!
node --version

REM Check if in the correct directory
if not exist "package.json" (
    echo.
    echo ⚠️  package.json not found!
    echo Please run this script from the mobile directory
    echo.
    pause
    exit /b 1
)

echo.
echo Step 1: Installing dependencies...
echo ─────────────────────────────────
call npm install

if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✓ Dependencies installed successfully

REM Check if .env exists
if not exist ".env" (
    echo.
    echo Step 2: Setting up environment variables...
    echo ──────────────────────────────────────────
    if exist ".env.example" (
        copy .env.example .env >nul
        echo ✓ Created .env file from template
        echo.
        echo ⚠️  IMPORTANT: Please edit .env and add your Supabase credentials:
        echo    - EXPO_PUBLIC_SUPABASE_URL
        echo    - EXPO_PUBLIC_SUPABASE_ANON_KEY
    )
) else (
    echo ✓ .env file already exists
)

echo.
echo ═══════════════════════════════════════════════════════════
echo   ✅ Setup Complete!
echo ═══════════════════════════════════════════════════════════
echo.
echo 📱 To start development, run:
echo    npm start
echo.
echo 🍎 Then press 'i' for iOS or 'a' for Android
echo.
echo 📖 For more info, see:
echo    - README.md (this directory)
echo    - MOBILE_DEVELOPMENT_GUIDE.md (parent directory)
echo    - MOBILE_QUICK_REFERENCE.md (parent directory)
echo.
pause
