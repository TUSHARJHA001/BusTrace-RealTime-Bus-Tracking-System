# BusTrace — Architecture

## Overview

BusTrace is a **full-stack monorepo** composed of two independent packages:

```
bustrace/
├── bustrace-backend/    Node.js + Express + Socket.IO
└── bustrace-frontend/   React 18 + Vite + Tailwind CSS
```

They communicate over:
- **REST API** (`/api/*`) via Axios with session cookie credentials
- **WebSocket** (`/bus` Socket.IO namespace) for real-time bus position updates

---

## Backend Architecture

```
server.js
  │
  ├── Express Middleware Stack
  │     express.json → express-session → config.js endpoint → static files
  │
  ├── REST API Routes
  │     /api/auth    → authController   (OTP send/verify, session, getMe)
  │     /api/buses   → busController    (CRUD + live location PATCH)
  │     /api/routes  → routeController  (search + stops)
  │     /api/reviews → reviewController (create + fetch)
  │
  ├── Socket.IO /bus namespace
  │     busSocket.js → snapshot on connect, driver:location, bus:update broadcast
  │
  └── Global Error Handler (middleware/errorHandler.js)
```

### Request Flow — Route Search
```
GET /api/routes/search?srcLat=...&dstLat=...
  │
  routeController.searchRoutes()
  │
  routeService.findMatchingRoutes()
  │
  ├── Stop.find({}) — all stops from DB (or demo fallback)
  ├── findNearestStops() — Haversine, 2 km radius, top 3
  ├── routeStopSequences — match routes covering src→dst in correct direction
  ├── Bus.find({ routeId: { $in: [...] }, status: 'active' })
  ├── calculateETA() — distance / speed × 1.2 traffic buffer
  ├── calculateFare() — baseFare + perKm × peak × type
  └── Sort by: eta.minutes → distanceToBus → numIntermediateStops
```

### OTP Flow
```
POST /api/auth/send-otp { phone }
  → validatePhone() regex check
  → generateOTP(phone) — crypto.randomInt(100000, 999999)
  → stored in Map<phone, { otp, expiresAt, attempts, lastSentAt }>
  → 30s cooldown enforced

POST /api/auth/verify-otp { phone, otp }
  → verifyOTP(phone, otp)
  → check: exists / not expired / attempts < 5 / matches
  → req.session.regenerate() → session stored server-side
```

### DEMO_MODE=true
When `DEMO_MODE=true`:
- No MongoDB connection is attempted
- All controllers return from `demoData.js` in-memory arrays
- OTP is always `123456`
- Socket.IO emits simulated bus movements via `setInterval` every 4s

---

## Frontend Architecture

### Component Tree
```
App.jsx
  │
  └── MainLayout.jsx  (Navbar + Outlet + LoginModal)
        │
        ├── Home.jsx            Hero + Map + StatsRow + ReviewsList
        ├── RouteSearch.jsx     RouteSearchForm + ResultsList + MapContainer
        ├── BusTracking.jsx     Live bus list panel + MapContainer
        └── Reviews.jsx         Search input + ReviewsList
```

### State Management (Zustand)

Three stores, each with a single responsibility:

```
authStore.js
  user, showLoginModal, setUser, setShowLoginModal, checkSession()

busStore.js
  liveBuses (Map<busId, BusUpdate>)
  stops, searchResults, activeBusCount
  setBusesFromSnapshot(), updateBus(), removeBus()

themeStore.js
  theme ('dark'|'light'), toggleTheme()
```

### Data Flow — Live Tracking
```
useSocket() hook
  │
  io('/bus').on('bus:snapshot') → busStore.setBusesFromSnapshot()
  io('/bus').on('bus:update')   → busStore.updateBus()
  io('/bus').on('bus:offline')  → busStore.removeBus()
  │
  MapContainer reads liveBuses from busStore
  → addOrMoveBusMarker() / removeBusMarker() on Mapbox map
```

### Service Layer

All HTTP calls go through typed service modules, never directly from components:

```
src/services/
  api.js          — Axios instance, base URL, interceptors, error normalisation
  authService.js  — sendOTP, verifyOTP, logout, getMe
  busService.js   — getAllBuses, getBus, updateLocation
  routeService.js — searchRoutes, getAllStops
  reviewService.js — getReviews, createReview
```

### Custom Hooks

| Hook | Purpose |
|---|---|
| `useSocket()` | Manages Socket.IO lifecycle; feeds busStore |
| `useMap(containerRef)` | Mapbox GL JS init; returns marker/route utilities |
| `useOtpFlow({ onSuccess })` | Encapsulates OTP send/verify state machine |

---

## Key Design Decisions

### No TypeScript
TypeScript was deliberately excluded to keep the project lightweight and approachable as a portfolio piece. The codebase is small enough that JSDoc comments provide sufficient clarity.

### Zustand over Redux
Redux Toolkit adds unnecessary boilerplate for this scale. Zustand provides the same global state with far less ceremony and integrates naturally with React hooks.

### express-session over JWT
For a session-length auth flow (phone OTP, no refresh tokens), express-session is simpler and avoids token management complexity. In a multi-server deployment, swap the memory store for Redis via `connect-redis`.

### Demo Mode First
The application is fully functional without a database. This makes it trivially demonstrable in portfolio/interview contexts without infrastructure setup.

### Mapbox over Leaflet/Google Maps
Mapbox GL JS provides GPU-accelerated WebGL rendering, a polished dark theme, and custom marker support all in one package. The free tier covers portfolio/demo usage.

### Haversine Route Matching
The route matching algorithm finds stops within a 2 km radius of source/destination coordinates, then filters routes where both stops appear in the correct sequence direction. This is intentionally simple — production would use GTFS feeds and graph-based transit routing.

---

## Scalability Notes

| Concern | Current | Production Path |
|---|---|---|
| OTP Store | In-memory Map | Redis with TTL |
| Sessions | In-memory | Redis with `connect-redis` |
| Socket.IO | Single node | Redis adapter for multi-node |
| GPS Updates | Driver-emulated | Real mobile GPS app via Socket.IO |
| Route Data | Static sequences | GTFS feed import |
| Database | Single MongoDB | MongoDB Atlas with replica set |
