# 🚀 MeetNow — Complete Setup & Running Guide

A production-ready, scalable video conferencing web application built with TypeScript, Next.js 14, Express, Socket.IO, MongoDB, WebRTC, and NextAuth.js.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start (5 minutes)](#quick-start-5-minutes)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Features](#features)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)
- [Production Deployment](#production-deployment)

---

## 📦 Prerequisites

Before you begin, ensure you have installed:

- **Node.js** (v20.0.0 or higher) — [Download](https://nodejs.org/)
- **npm** (v10.0.0 or higher) — comes with Node.js
- **MongoDB** (v4.4 or higher) — [Local Setup](https://docs.mongodb.com/manual/installation/) or [MongoDB Atlas Cloud](https://www.mongodb.com/cloud/atlas)
- **Git** — [Download](https://git-scm.com/)

Verify installations:
```bash
node --version  # Should be v20.0.0+
npm --version   # Should be v10.0.0+
git --version
```

---

## 🚀 Quick Start (5 minutes)

### For Local Development with Default Settings:

```bash
# 1. Clone and navigate to project
git clone https://github.com/your-org/meetnow.git
cd meetnow

# 2. Install dependencies for all packages
npm install

# 3. Configure environment variables
# The following .env files have already been created with defaults:
# - apps/web/.env.local       (NextAuth secret already set)
# - apps/server/.env          (development MongoDB URI set)

# 4. Start MongoDB (if using local MongoDB)
# Option A: If MongoDB is installed locally
mongod

# Option B: If using MongoDB Atlas, ensure MONGODB_URI is set in apps/server/.env

# 5. Run both server and web in development mode
npm run dev

# 🎉 Open browser to http://localhost:3000
```

---

## 📥 Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-org/meetnow.git
cd meetnow
```

### Step 2: Install Dependencies

This project uses **npm workspaces** for monorepo management:

```bash
# Install all dependencies for all packages (apps/web, apps/server, packages/shared)
npm install

# Or install specific workspace
npm install --workspace=apps/web
npm install --workspace=apps/server
```

---

## ⚙️ Configuration

### Environment Setup

#### For Backend (apps/server)

The `.env` file already exists with development defaults. For production, update:

```bash
# apps/server/.env

PORT=8000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/meetnow
# For MongoDB Atlas, use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/meetnow?retryWrites=true&w=majority

# JWT Secrets (generate with: openssl rand -base64 32)
JWT_SECRET=your-jwt-secret-change-in-production-32bytes
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production

# Frontend URL
CLIENT_URL=http://localhost:3000

# Optional: Cloudinary for recording uploads
# CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

#### For Frontend (apps/web)

The `.env.local` file already exists with NextAuth configuration:

```bash
# apps/web/.env.local

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=Hmp151WVZ3i8OaNoKRbOOMxBvjypic+RZPsMxObBX5g=  # ✅ Already set

# Backend API
NEXT_PUBLIC_SERVER_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Google OAuth (sign up at https://console.cloud.google.com/)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret

# Feature Flags
NEXT_PUBLIC_ENABLE_CAPTIONS=true
NEXT_PUBLIC_ENABLE_RECORDING=true
NEXT_PUBLIC_ENABLE_VIRTUAL_BG=false
```

### MongoDB Setup

#### Option A: Local MongoDB (Recommended for Development)

```bash
# macOS with Homebrew
brew services start mongodb-community

# Linux
sudo systemctl start mongodb

# Windows
# Start MongoDB from Services or:
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
```

#### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/meetnow`
4. Update `apps/server/.env`:
   ```bash
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/meetnow?retryWrites=true&w=majority
   ```

---

## ▶️ Running the Application

### Development Mode (All Services)

Run both frontend and backend simultaneously:

```bash
npm run dev

# Terminal output:
# ✅ MeetNow Server listening on port 8000
# ✅ Next.js development server running on port 3000
```

**Open in browser:** http://localhost:3000

### Individual Service Development

```bash
# Terminal 1: Backend server only
npm run dev:server

# Terminal 2: Frontend web app only
npm run dev:web
```

### Production Build

```bash
# Build both packages
npm run build:web
npm run build:server

# Start production servers
npm run start:web    # Runs Next.js production server
npm run start:server # Runs Express production server
```

---

## 📁 Project Structure

```
meetnow/
├── apps/
│   ├── server/                    # Express + Socket.IO backend
│   │   ├── src/
│   │   │   ├── config/           # DB connection, env validation
│   │   │   ├── controllers/      # Business logic (auth, meeting, etc.)
│   │   │   ├── middleware/       # Auth, validation
│   │   │   ├── models/           # MongoDB schemas (5 models)
│   │   │   ├── routes/           # API endpoints
│   │   │   ├── socket/           # Socket.IO handlers (room, signal, chat)
│   │   │   └── index.ts          # Express app entry
│   │   ├── .env                  # ✅ Environment config (set up)
│   │   ├── package.json          # Dependencies
│   │   └── tsconfig.json         # TypeScript config
│   │
│   └── web/                       # Next.js 14 frontend
│       ├── app/
│       │   ├── (auth)/           # Auth pages (login, register)
│       │   ├── (dashboard)/      # Protected pages (dashboard, schedule, analytics)
│       │   ├── meeting/          # Meeting room ([id], new)
│       │   ├── api/auth/[...nextauth]/ # NextAuth.js route
│       │   ├── layout.tsx        # Root layout
│       │   ├── page.tsx          # Landing page
│       │   └── globals.css       # Tailwind + CSS variables
│       ├── components/
│       │   ├── auth/             # LoginForm, RegisterForm
│       │   ├── meeting/          # VideoGrid, VideoTile, ControlsBar, ChatPanel, etc.
│       │   └── ui/               # ShadCN/UI components (button, input, card, etc.)
│       ├── hooks/                # useMediaStream, useSocket, useWebRTC, useRecording
│       ├── lib/                  # auth.ts, socket.ts, webrtc.ts, utils.ts
│       ├── store/                # Zustand stores (meetingStore, chatStore)
│       ├── types/                # TypeScript types
│       ├── .env.local            # ✅ Environment config (set up with secret)
│       ├── package.json          # Dependencies
│       ├── middleware.ts         # Route protection
│       └── tsconfig.json         # TypeScript config
│
├── packages/
│   └── shared/                    # Shared TypeScript types
│       ├── types.ts              # Common types
│       └── package.json
│
├── package.json                   # Monorepo root (npm workspaces)
└── README.md
```

---

## ✨ Features

### 🎥 Core Video Conferencing
- ✅ Real-time video/audio with WebRTC P2P
- ✅ Socket.IO signaling for peer connection
- ✅ Dynamic video grid (1→2→4→9 layout)
- ✅ Network quality indicator (excellent/good/poor/disconnected)

### 🔐 Authentication
- ✅ Email/password registration & login
- ✅ Google OAuth integration (optional)
- ✅ JWT token-based authentication
- ✅ Automatic token refresh
- ✅ NextAuth.js v5 integration

### 💬 Communication
- ✅ Real-time chat with Socket.IO
- ✅ Persistent chat history in MongoDB
- ✅ Live captions (Web Speech API)
- ✅ Screen sharing (getDisplayMedia)

### 🎛️ Meeting Controls
- ✅ Mute/unmute audio
- ✅ Camera on/off
- ✅ Screen share toggle
- ✅ Recording (MediaRecorder)
- ✅ Meeting lock (host only)
- ✅ Kick user (host only)

### 📅 Scheduling & Analytics
- ✅ Schedule future meetings
- ✅ Meeting analytics (duration, participants, messages)
- ✅ User statistics dashboard
- ✅ Meeting history with pagination

### 🛡️ Security
- ✅ CORS protection
- ✅ Helmet.js security headers
- ✅ Rate limiting on auth endpoints
- ✅ Password hashing (bcryptjs)
- ✅ HTTPS ready

---

## 🔌 API Documentation

### Authentication Endpoints

```bash
# Register
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}

# Login
POST /api/v1/auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123"
}

# Get current user
GET /api/v1/auth/me
Authorization: Bearer <token>

# Refresh token
POST /api/v1/auth/refresh
Cookie: refreshToken=<token>

# Logout
POST /api/v1/auth/logout
```

### Meeting Endpoints

```bash
# Create meeting
POST /api/v1/meetings
Authorization: Bearer <token>
{
  "title": "Team Standup",
  "settings": {
    "muteOnEntry": false,
    "maxParticipants": 50
  }
}

# Get meeting
GET /api/v1/meetings/:meetingId

# Get meeting history
GET /api/v1/meetings/history?page=1&limit=10

# Get chat messages
GET /api/v1/meetings/:meetingId/messages?page=1&limit=50

# End meeting
DELETE /api/v1/meetings/:meetingId
Authorization: Bearer <token>
```

### Socket.IO Events

```javascript
// Connect to meeting room
socket.emit('join-room', {
  roomId: 'abc123def456',
  userId: 'user_id',
  userName: 'John Doe',
  peerId: 'peer_id_from_peerjs'
});

// Send message
socket.emit('send-message', {
  roomId: 'abc123def456',
  message: 'Hello everyone!',
  senderId: 'user_id',
  senderName: 'John Doe',
  timestamp: new Date().toISOString()
});

// WebRTC offer
socket.emit('send-offer', {
  to: 'target_socket_id',
  offer: rtcOfferObject
});

// Mute user (host only)
socket.emit('mute-user', {
  targetSocketId: 'user_socket_id',
  roomId: 'meeting_id'
});
```

---

## 🐛 Troubleshooting

### Issue: "Connection refused" on localhost:8000

**Solution:**
```bash
# Check if server is running
ps aux | grep "node"

# Start server manually
npm run dev:server

# Check port availability
netstat -an | grep 8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows
```

### Issue: MongoDB connection error

**Solution:**
```bash
# Verify MongoDB is running
mongosh  # or mongo

# Check connection string
# Local: mongodb://localhost:27017/meetnow
# Atlas: mongodb+srv://username:password@cluster.mongodb.net/meetnow

# Update apps/server/.env with correct URI
```

### Issue: "NextAuth secret not set"

**Solution:**
The secret is already set in `.env.local`. To generate a new one:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# Copy output to NEXTAUTH_SECRET in apps/web/.env.local
```

### Issue: Camera/Microphone not working

**Solution:**
1. Check browser permissions: Settings → Privacy & Security → Permissions
2. Clear browser cache and reload
3. Ensure you're on HTTPS in production
4. Check firewall settings

### Issue: Build fails with TypeScript errors

**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## 📊 First Time Testing

### 1. Create an Account
1. Go to http://localhost:3000
2. Click "Get Started"
3. Fill registration form and submit
4. You'll be auto-logged in

### 2. Create a Meeting
1. Click "Start a meeting" on dashboard
2. Meeting ID is generated (e.g., `abc123def`)
3. Copy the link and share

### 3. Test with Multiple Users
1. Open the meeting link in a new tab/browser (incognito)
2. Register/login with different account
3. Click "Join meeting" and enter meeting code
4. Grant camera/microphone permissions
5. Video should appear on both sides

### 4. Test Features
- **Chat**: Type message and send (appears in real-time)
- **Screen Share**: Click screen icon, select window
- **Mute/Camera**: Toggle icons to disable
- **Participants**: See all connected users

---

## 🌐 Production Deployment

### Option 1: Deploy to Vercel (Frontend) + Railway (Backend)

#### Deploy Frontend to Vercel

```bash
# 1. Push code to GitHub
git add .
git commit -m "Deploy MeetNow"
git push origin main

# 2. Go to vercel.com, import repository
# 3. Set environment variables:
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=<your-secret>
NEXT_PUBLIC_SERVER_URL=https://api.yourdomain.com
GOOGLE_CLIENT_ID=<your-id>
GOOGLE_CLIENT_SECRET=<your-secret>

# 4. Deploy
```

#### Deploy Backend to Railway

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Create new project
railway init

# 4. Set environment variables
railway variables set PORT=8000
railway variables set MONGODB_URI=mongodb+srv://...
railway variables set JWT_SECRET=<your-secret>
railway variables set CLIENT_URL=https://yourdomain.com
railway variables set NODE_ENV=production

# 5. Deploy
railway up
```

### Option 2: Docker Deployment

Create `Dockerfile.web` and `Dockerfile.server`, then deploy to any cloud platform (AWS, GCP, Azure, DigitalOcean).

### Security Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets (32+ bytes)
- [ ] Enable HTTPS/TLS
- [ ] Set secure cookies (httpOnly, secure, sameSite)
- [ ] Use MongoDB Atlas with network access restricted
- [ ] Enable rate limiting
- [ ] Set appropriate CORS origins
- [ ] Monitor error logs
- [ ] Regular security updates

---

## 📚 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 19, TypeScript, Tailwind CSS, ShadCN/UI |
| **Backend** | Express.js, TypeScript, Socket.IO |
| **Database** | MongoDB, Mongoose |
| **Auth** | NextAuth.js v5, JWT, bcryptjs |
| **Real-time** | Socket.IO, WebRTC |
| **State** | Zustand, React Hook Form |
| **Validation** | Zod, Express middleware |
| **Styling** | Tailwind CSS v4, CSS Variables |
| **Icons** | Lucide React |
| **Deployment** | Vercel, Railway, Docker |

---

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 🤝 Support

For issues and questions:
- 📧 Email: support@meetnow.app
- 🐛 GitHub Issues: https://github.com/your-org/meetnow/issues
- 💬 Discord: [Join Server]

---

**🎉 You're all set! Happy video conferencing!**
