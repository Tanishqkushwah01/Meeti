#!/usr/bin/env pwsh

# ─── MeetNow Quick Setup & Run Script ───────────────────────────
# This script automates the setup and running of the MeetNow application

Write-Host @"
╔══════════════════════════════════════════════════════════════════╗
║                  🚀 MeetNow Setup & Run                         ║
║          Production-Ready Video Conferencing Platform           ║
╚══════════════════════════════════════════════════════════════════╝
"@ -ForegroundColor Cyan

# Function to print colored messages
function Write-Status {
    param([string]$Message, [string]$Status = "INFO")
    $Colors = @{
        "INFO"    = "Cyan"
        "SUCCESS" = "Green"
        "WARNING" = "Yellow"
        "ERROR"   = "Red"
    }
    $Color = $Colors[$Status] ?? "White"
    Write-Host "[$Status] $Message" -ForegroundColor $Color
}

# Step 1: Check Prerequisites
Write-Status "Checking prerequisites..." "INFO"

$nodeVersion = (node --version 2>$null) -replace "v", ""
if ($null -eq $nodeVersion) {
    Write-Status "Node.js is not installed. Please install Node.js v20+: https://nodejs.org/" "ERROR"
    exit 1
}
Write-Status "Node.js v$nodeVersion detected" "SUCCESS"

$npmVersion = (npm --version 2>$null)
Write-Status "npm v$npmVersion detected" "SUCCESS"

# Step 2: Install Dependencies
Write-Status "Installing npm dependencies..." "INFO"
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Status "Failed to install dependencies" "ERROR"
    exit 1
}
Write-Status "Dependencies installed successfully" "SUCCESS"

# Step 3: Check MongoDB
Write-Status "Checking MongoDB connection..." "INFO"
$mongoTest = mongosh --eval "db.version()" 2>$null | Select-Object -First 1
if ($null -eq $mongoTest) {
    Write-Status "⚠️  MongoDB is not running locally" "WARNING"
    Write-Host @"
Options:
  1. Start local MongoDB:
     - Windows: Start 'MongoDB Server' from Services
     - macOS: brew services start mongodb-community
     - Linux: sudo systemctl start mongodb
  
  2. Use MongoDB Atlas (Cloud):
     - Sign up at https://www.mongodb.com/cloud/atlas
     - Update MONGODB_URI in apps/server/.env

  3. Skip for now and start the app anyway
"@
    $choice = Read-Host "Continue? (y/n)"
    if ($choice -ne "y") {
        exit 1
    }
} else {
    Write-Status "MongoDB is running" "SUCCESS"
}

# Step 4: Verify Builds
Write-Status "Verifying builds..." "INFO"

Write-Status "Building server..." "INFO"
npm run build:server
if ($LASTEXITCODE -ne 0) {
    Write-Status "Server build failed" "ERROR"
    exit 1
}
Write-Status "Server build successful" "SUCCESS"

Write-Status "Building web app..." "INFO"
npm run build:web
if ($LASTEXITCODE -ne 0) {
    Write-Status "Web app build failed" "ERROR"
    exit 1
}
Write-Status "Web app build successful" "SUCCESS"

# Step 5: Start Development Environment
Write-Host @"

╔══════════════════════════════════════════════════════════════════╗
║                      ✅ Setup Complete!                         ║
╚══════════════════════════════════════════════════════════════════╝

Starting MeetNow development servers...

📍 Frontend: http://localhost:3000
📍 Backend:  http://localhost:8000
📍 Health:   http://localhost:8000/health

Press Ctrl+C to stop both servers.

"@ -ForegroundColor Green

npm run dev

exit $LASTEXITCODE
