# BusTrace — Requirements

## Functional Requirements

### Authentication
- FR-01: Users can register/login using a 10-digit Indian phone number (6–9 prefix)
- FR-02: A 6-digit OTP is generated using `crypto.randomInt()` and delivered (console in dev)
- FR-03: OTP expires after 5 minutes
- FR-04: Maximum 5 failed verification attempts before OTP is invalidated
- FR-05: Users must wait 30 seconds between OTP resend requests
- FR-06: Sessions persist for 24 hours via `express-session`
- FR-07: Users can log out and their session is destroyed server-side
- FR-08: `GET /api/auth/me` returns the currently authenticated user from session

### Bus Tracking
- FR-09: All active buses are returned at `GET /api/buses`
- FR-10: Buses can be filtered by `routeId` query parameter
- FR-11: Bus crowd level is derived from `seatsAvailable / capacity`:
  - `> 0.6` → green (Empty), `0.3–0.6` → yellow (Moderate), `< 0.3` → red (Full)
- FR-12: Bus GPS coordinates update via `PATCH /api/buses/:busId/location`
- FR-13: Location updates are validated for coordinate range and seatsAvailable non-negativity
- FR-14: Every location update broadcasts a `bus:update` event via Socket.IO

### Route Search
- FR-15: Users specify source and destination as coordinates
- FR-16: System finds nearest bus stops within 2 km of each coordinate
- FR-17: Routes are matched only where both stops exist in the correct sequence direction
- FR-18: Results include ETA, fare estimate, crowd level, distance to bus
- FR-19: ETA uses: `distanceKm / max(speed, 20) × 1.2 traffic buffer`
- FR-20: Fare uses: `⌈(10 + distanceKm × 2.5) × peakMultiplier × typeMultiplier⌉`
  - Peak hours: 08:00–10:00 and 17:00–20:00 (×1.25)
  - AC: ×1.5, Non-AC: ×1.0
- FR-21: Results sorted by ETA ascending

### Real-Time Updates
- FR-22: On Socket.IO connect, client receives `bus:snapshot` (all active buses)
- FR-23: GPS updates from drivers broadcast as `bus:update` to all clients
- FR-24: Bus going offline broadcasts `bus:offline` to all clients
- FR-25: In DEMO_MODE, buses simulate movement via random walk every 4 seconds

### Reviews
- FR-26: Authenticated users can submit reviews with rating (1–5), comment, and tags
- FR-27: Tags allowed: `clean`, `punctual`, `crowded`, `safe`, `rude_driver`, `comfortable`
- FR-28: Reviews are validated against an existing bus in the database
- FR-29: Reviews can be fetched by `busId` or `routeId`, sorted newest first, limited to 50

### Map
- FR-30: All bus stops are rendered as markers on a Mapbox dark-theme map
- FR-31: Live buses render as emoji markers with crowd-level colour glow
- FR-32: Selecting a route search result draws a dashed polyline on the map
- FR-33: Map auto-fits bounds to the drawn route

### Demo Mode
- FR-34: `DEMO_MODE=true` bypasses MongoDB entirely
- FR-35: All API endpoints return from in-memory demo dataset
- FR-36: Demo OTP is always `123456`
- FR-37: Demo buses simulate live movement on the map

---

## Non-Functional Requirements

### Performance
- NFR-01: Route search should complete within 500 ms on a local MongoDB instance
- NFR-02: Socket.IO bus updates should reach all clients within 1 second of emission
- NFR-03: React bundle should be < 500 KB gzipped in production build

### Security
- NFR-04: OTPs generated with `crypto.randomInt()` (cryptographically secure)
- NFR-05: Session cookies set `httpOnly: true` and `sameSite: lax`
- NFR-06: `SESSION_SECRET` required in production; app exits if missing
- NFR-07: `_devOtp` field omitted from API responses in `NODE_ENV=production`
- NFR-08: Admin-only routes enforce `requireAdmin` middleware

### Reliability
- NFR-09: All controllers fall back to demo data if MongoDB is unavailable
- NFR-10: Socket.IO snapshot falls back to demo data if DB query fails
- NFR-11: OTP store purged of expired entries every 10 minutes

### Maintainability
- NFR-12: Frontend API calls go through typed service modules (never inline in components)
- NFR-13: All async route handlers use try/catch or asyncHandler wrapper
- NFR-14: Global error handler normalises all error responses to `{ success, message }`
- NFR-15: Environment variables documented in `.env.example`

### Usability
- NFR-16: Application is fully responsive on mobile (375 px), tablet (768 px), and desktop
- NFR-17: All interactive elements have hover/focus states
- NFR-18: Empty states, loading skeletons, and error states shown for all async operations
- NFR-19: OTP input auto-focuses after phone step; Enter submits forms

### Accessibility
- NFR-20: Colour is not the sole indicator of crowd level (text labels also shown)
- NFR-21: All form inputs have associated labels
- NFR-22: Interactive elements have sufficient contrast against dark background

---

## Out of Scope

The following are intentionally excluded from the current version:

- SMS gateway integration (Twilio / MSG91) — OTP is console-only
- Real driver mobile app — GPS simulation only
- Admin dashboard UI — backend admin routes exist but no frontend
- GTFS schedule feeds — static route sequences only
- Push notifications
- Offline PWA support
- Multi-language (i18n) support
- Payment processing
- Booking / seat reservation
