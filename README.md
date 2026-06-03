# 🚌 BusTrace — Real-Time Bus Tracking Platform

> A full-stack real-time transit tracking application built with React, Node.js, MongoDB, Socket.IO, and Mapbox GL JS.

---

## Overview

BusTrace is a modern public transit tracking platform that enables passengers to:

- **Search** bus routes between any two stops with live ETA and fare estimation
- **Track** buses in real time on an interactive Mapbox dark-theme map
- **Monitor** seat availability and crowd density indicators
- **Authenticate** via phone OTP (no password required)
- **Review** buses and routes to help other passengers

The project is structured as a **monorepo** with a clean React + Vite frontend and a Node.js + Express backend that communicate over REST and WebSocket (Socket.IO).

---

## Features

### Real-Time Bus Tracking
- Live bus coordinates broadcast via Socket.IO every 4 seconds
- Bus markers move smoothly on the Mapbox map
- Crowd level colour-coding: 🟢 Empty · 🟡 Moderate · 🔴 Full

### Interactive Map
- Mapbox GL JS dark theme
- Custom bus emoji markers with crowd-level glow
- Bus stop dot markers with landmark popups
- Route polyline drawn between source and destination
- User geolocation support (with graceful fallback)

### Smart Route Search
- Nearest-stop matching using Haversine distance formula
- Direction-aware route sequence matching
- ETA calculated from bus speed and current coordinates
- Dynamic fare: base fare + per-km rate × peak multiplier × type multiplier
- Results sorted by ETA, then distance, then intermediate stops

### OTP Authentication
- 10-digit Indian mobile number validation (6–9 prefix)
- Cryptographically secure OTP via `crypto.randomInt()` (not `Math.random()`)
- 5-minute expiry, 5 max attempts, 30-second resend cooldown
- Session-based auth (no JWT needed for this scope)
- DEMO_MODE: always accepts OTP `123456`

### Passenger Reviews
- 1–5 star rating with tag selection (clean, punctual, safe, comfortable, crowded)
- Per-bus and per-route review querying
- Average rating display

### Demo Mode
- No MongoDB required — all data served from in-memory demo dataset
- 20 buses across 12 routes covering Delhi NCR, Agra, Meerut
- Simulated bus movement for live demo without GPS hardware

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI component framework |
| Vite | Build tool and dev server |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Animations and transitions |
| React Router DOM v6 | Client-side routing |
| Zustand | Lightweight global state |
| Axios | HTTP client with interceptors |
| Socket.IO Client | Real-time WebSocket events |
| Mapbox GL JS | Interactive map |
| Lucide React | Icon library |
| Sonner | Toast notifications |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database and ODM |
| Socket.IO | Real-time WebSocket server |
| express-session | Session-based auth |
| crypto (built-in) | Secure OTP generation |
| dotenv | Environment configuration |

### Algorithms
| Algorithm | Purpose |
|---|---|
| Haversine Formula | Geodesic distance between coordinates |
| Route Sequence Matching | Direction-aware stop matching |
| ETA Prediction | Distance / speed with traffic buffer |
| Dynamic Fare Calculation | Peak + type multipliers |
| Crowd Classification | Seat ratio thresholds |

---

## Project Structure

```
bustrace/
├── bustrace-backend/          # Node.js + Express API + Socket.IO
│   ├── config/db.js           # MongoDB connection
│   ├── controllers/           # Route handler logic
│   ├── data/                  # Demo data + seed JSON files
│   ├── middleware/            # Auth guards + error handler
│   ├── models/                # Mongoose schemas
│   ├── routes/                # Express route definitions
│   ├── services/              # OTP, ETA, fare, route logic
│   ├── sockets/               # Socket.IO namespace handlers
│   ├── utils/                 # Validators, Haversine, asyncHandler
│   ├── server.js              # Entry point
│   ├── seed.js                # DB seeder
│   └── .env.example
│
└── bustrace-frontend/         # React + Vite SPA
    ├── src/
    │   ├── components/        # Reusable UI, map, bus, auth, review, route
    │   ├── hooks/             # useSocket, useMap, useOtpFlow
    │   ├── pages/             # Home, RouteSearch, BusTracking, Reviews
    │   ├── layouts/           # MainLayout
    │   ├── routes/            # AppRoutes
    │   ├── services/          # Axios API service layer
    │   ├── store/             # Zustand stores
    │   ├── constants/         # App-wide constants
    │   ├── utils/             # Helpers
    │   └── styles/            # Global CSS + Tailwind
    └── .env.example
```

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas) — **not required in DEMO_MODE=true**
- A free [Mapbox](https://mapbox.com) public token

### 1. Clone and install

```bash
git clone https://github.com/yourname/bustrace.git
cd bustrace

# Backend
cd bustrace-backend
cp .env.example .env
npm install

# Frontend
cd ../bustrace-frontend
cp .env.example .env
npm install
```

### 2. Configure environment

Edit `bustrace-backend/.env`:
```env
DEMO_MODE=true          # No MongoDB needed
MAPBOX_TOKEN=pk.ey...   # Your Mapbox public token
SESSION_SECRET=changeme
```

### 3. Run (two terminals)

```bash
# Terminal 1 — Backend
cd bustrace-backend
npm run dev
# → http://localhost:3000

# Terminal 2 — Frontend
cd bustrace-frontend
npm run dev
# → http://localhost:5173
```

### 4. (Optional) Seed MongoDB
```bash
# Only needed if DEMO_MODE=false
cd bustrace-backend
npm run seed
```

---

## API Overview

All endpoints prefixed `/api`. Full docs in `API_DOCUMENTATION.md`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/send-otp` | Send OTP to phone |
| POST | `/api/auth/verify-otp` | Verify OTP and create session |
| POST | `/api/auth/logout` | Destroy session |
| GET  | `/api/auth/me` | Get current user |
| GET  | `/api/buses` | List active buses |
| GET  | `/api/buses/:busId` | Get single bus |
| PATCH| `/api/buses/:busId/location` | Update bus GPS |
| GET  | `/api/routes/search` | Search buses between stops |
| GET  | `/api/routes/stops` | List all stops |
| GET  | `/api/reviews` | Get reviews (filter by busId/routeId) |
| POST | `/api/reviews` | Submit a review |

---

## Socket.IO Events

Namespace: `/bus`

| Event | Direction | Payload |
|---|---|---|
| `bus:snapshot` | Server → Client | `Array<BusUpdate>` on connect |
| `bus:update` | Server → Client | `BusUpdate` on position change |
| `bus:offline` | Server → Client | `{ busId }` |
| `driver:location` | Client → Server | `{ busId, lat, lng, speed, seatsAvailable }` |
| `driver:offline` | Client → Server | `{ busId }` |

---

## OTP Security

The original project used `Math.random()` for OTP generation, which is not cryptographically secure. This version uses Node.js built-in `crypto.randomInt()`:

```js
// Before (insecure)
Math.floor(100000 + Math.random() * 900000)

// After (secure)
const { randomInt } = require('crypto')
randomInt(100000, 999999)
```

Additional security: 5 max attempts (upgraded from 3), 5-minute TTL, in-memory store with automatic purge every 10 minutes.

---

## Environment Variables

See `.env.example` in each package for the full list.

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default 3000) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGO_URI` | If not demo | MongoDB connection string |
| `SESSION_SECRET` | Yes (prod) | Express session secret |
| `DEMO_MODE` | No | `true` skips MongoDB entirely |
| `MAPBOX_TOKEN` | Yes | Mapbox public token |
| `SMS_API_KEY` | No | SMS gateway key (optional) |

---

## Deployment Notes

### Backend
- Set `NODE_ENV=production` and a strong `SESSION_SECRET`
- Set `DEMO_MODE=false` and provide a real `MONGO_URI`
- The React build (`/bustrace-frontend/dist`) can be placed in `bustrace-backend/public/` and served as static files

### Frontend
- `npm run build` produces `/dist`
- Deploy to Vercel, Netlify, or serve from Express static middleware
- Update `VITE_API_BASE_URL` to your production backend URL

---

## Future Improvements

- [ ] Redis for OTP store (multi-instance support)
- [ ] Real SMS gateway integration (Twilio / MSG91)
- [ ] Driver mobile app for GPS updates
- [ ] Route schedule and timetable management
- [ ] Push notifications for bus arrival
- [ ] Docker Compose for one-command local setup
- [ ] End-to-end tests (Playwright)
- [ ] Admin dashboard for fleet management

---

## License

MIT © 2025 BusTrace
