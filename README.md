# MeetNow — Video Conferencing Platform

A production-ready, scalable video conferencing web application inspired by Google Meet.

![MeetNow](https://img.shields.io/badge/MeetNow-Video%20Conferencing-1a73e8?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-white?style=flat-square&logo=socket.io)
![MongoDB](https://img.shields.io/badge/MongoDB-8-green?style=flat-square&logo=mongodb)

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), Tailwind CSS v3, TypeScript, ShadCN/UI, Zustand |
| Backend | Node.js 20, Express.js, Socket.IO v4, TypeScript |
| Database | MongoDB Atlas, Mongoose v8 |
| Auth | NextAuth.js v5 (Google OAuth + Credentials) |
| Media | WebRTC (P2P), Google STUN servers |
| Storage | Cloudinary (recordings) |
| Deployment | Vercel (frontend) + Render (backend) + MongoDB Atlas |

## 📁 Project Structure

```
meetnow/
├── apps/
│   ├── web/                    ← Next.js 14 frontend
│   │   ├── app/                ← App Router pages
│   │   ├── components/         ← React components
│   │   ├── hooks/              ← Custom hooks (WebRTC, Socket, Media)
│   │   ├── lib/                ← Utilities and helpers
│   │   ├── store/              ← Zustand state stores
│   │   └── types/              ← TypeScript types
│   └── server/                 ← Express + Socket.IO backend
│       └── src/
│           ├── config/         ← DB and env config
│           ├── controllers/    ← Route handlers
│           ├── middleware/     ← Auth and validation
│           ├── models/         ← Mongoose schemas
│           ├── routes/         ← Express routes
│           └── socket/         ← Socket.IO handlers
└── packages/
    └── shared/                 ← Shared TypeScript types
```

## 🛠️ Getting Started

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- npm 9+

### Installation

```bash
# Clone and install
cd meetnow
npm install

# Install workspace deps
cd apps/server && npm install
cd ../web && npm install
```

### Environment Setup

**Frontend** (`apps/web/.env.local`):
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-32-byte-secret
NEXT_PUBLIC_SERVER_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
MONGODB_URI=mongodb://localhost:27017/meetnow
```

**Backend** (`apps/server/.env`):
```env
PORT=8000
MONGODB_URI=mongodb://localhost:27017/meetnow
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
CLOUDINARY_URL=cloudinary://...
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### Development

```bash
# Run both frontend and backend
npm run dev

# Or individually
npm run dev:web     # Next.js on :3000
npm run dev:server  # Express on :8000
```

## 🔐 Authentication

- **Google OAuth** via NextAuth.js v5
- **Email/Password** with bcrypt hashing (12 rounds)
- **JWT** access tokens (15min) + refresh tokens (7 days)
- **HTTP-only cookies** for token storage
- **Route protection** via Next.js middleware

## 📹 WebRTC Architecture

### Phase 1: Peer-to-Peer (Current)
```
User A ←──RTCPeerConnection──→ User B
         (via STUN server)
```
- Direct P2P connections between participants
- Google STUN server for NAT traversal
- Socket.IO for SDP/ICE signaling

### Phase 3: SFU Migration Path

**Option A — LiveKit (Recommended for managed hosting)**
```bash
npm install livekit-client livekit-server-sdk
```
- Replace `useWebRTC` hook with `useLiveKit` hook
- Each participant connects once to LiveKit server
- LiveKit handles selective forwarding
- The `VideoGrid` and `VideoTile` components remain unchanged (adapter pattern)

**Option B — Mediasoup (Self-hosted)**
- Requires dedicated VPS with UDP port access
- Not compatible with Render (no UDP support)
- Architecture: Next.js → Express (HTTP) → Mediasoup Worker
- Lower cost at scale but more complex setup

### Migration Steps
1. Create `hooks/useLiveKit.ts` implementing the same interface as `useWebRTC.ts`
2. Update `app/meeting/[id]/page.tsx` to use the new hook
3. Add LiveKit server URL to environment variables
4. No changes needed to VideoGrid, VideoTile, or ControlsBar components

## 🔌 Socket.IO Events

| Direction | Event | Payload |
|-----------|-------|---------|
| Client→Server | `join-room` | `{ roomId, userId, userName, peerId }` |
| Client→Server | `leave-room` | `{ roomId, userId }` |
| Client→Server | `send-offer` | `{ to, offer }` |
| Client→Server | `send-answer` | `{ to, answer }` |
| Client→Server | `ice-candidate` | `{ to, candidate }` |
| Client→Server | `send-message` | `{ roomId, message, senderName, timestamp }` |
| Server→Client | `room-users` | `{ users[] }` |
| Server→Client | `user-joined` | `{ userId, userName, socketId }` |
| Server→Client | `user-left` | `{ userId, socketId }` |
| Server→Client | `receive-offer` | `{ from, offer }` |
| Server→Client | `receive-answer` | `{ from, answer }` |
| Server→Client | `new-message` | `{ senderId, senderName, message, timestamp }` |

## 📊 API Routes

All routes prefixed with `/api/v1`

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/auth/register` | Email/password signup |
| POST | `/auth/login` | Email/password login |
| POST | `/auth/logout` | Clear cookies |
| GET | `/auth/me` | Get current user |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/meetings` | Create meeting |
| GET | `/meetings/:id` | Get meeting metadata |
| PATCH | `/meetings/:id` | Update settings (host) |
| DELETE | `/meetings/:id` | End meeting (host) |
| GET | `/meetings/history` | Past meetings |
| GET | `/meetings/:id/messages` | Chat history |
| POST | `/recordings/upload` | Upload recording |
| GET | `/recordings/:meetingId` | Get recordings |
| POST | `/schedules` | Create schedule |
| GET | `/schedules` | Get schedules |
| GET | `/analytics/user` | User statistics |
| GET | `/analytics/meeting/:id` | Meeting statistics |

## 🚀 Deployment

### Frontend → Vercel
```bash
# Connect GitHub repo to Vercel
# Set framework: Next.js
# Root directory: apps/web
# Add all env variables from .env.local
```

### Backend → Render
```bash
# Create Web Service
# Root directory: apps/server
# Build: npm install && npm run build
# Start: npm start
# Add all env variables from .env
# Select "Always On" plan for WebSocket support
```

### Database → MongoDB Atlas
- Create M0 free tier cluster
- Whitelist Render IP addresses
- Update MONGODB_URI in both frontend and backend env

## 📄 License

MIT © MeetNow
