# BusTrace — Database Schema

MongoDB database: `bus-tracker`

---

## Collections

### buses

Stores all registered buses and their current live state.

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| `busId` | String | ✓ | — | Unique identifier e.g. `BUS-001` |
| `routeId` | String | ✓ | — | Route e.g. `ROUTE-A` |
| `driverId` | String | — | `null` | Driver identifier |
| `registrationNumber` | String | ✓ | — | Vehicle registration plate |
| `type` | String | — | `Non-AC` | Enum: `AC`, `Non-AC`, `Electric` |
| `lat` | Number | — | `0` | Current latitude |
| `lng` | Number | — | `0` | Current longitude |
| `speed` | Number | — | `0` | Speed in km/h |
| `seatsAvailable` | Number | ✓ | — | Available seats |
| `capacity` | Number | ✓ | — | Total seat capacity |
| `status` | String | — | `active` | Enum: `active`, `inactive`, `maintenance` |
| `lastUpdated` | Date | — | `Date.now` | Last GPS update timestamp |
| `createdAt` | Date | — | auto | Mongoose timestamp |
| `updatedAt` | Date | — | auto | Mongoose timestamp |

**Virtual fields** (not stored, computed on read):
- `crowdLevel`: `green` (>60% seats free) / `yellow` (30–60%) / `red` (<30%)
- `occupancyPercent`: `Math.round(((capacity - seatsAvailable) / capacity) * 100)`

**Indexes:** `busId` (unique)

**Example document:**
```json
{
  "_id": "665a...",
  "busId": "BUS-001",
  "routeId": "ROUTE-A",
  "registrationNumber": "UP14 AT 7890",
  "type": "AC",
  "lat": 28.6352,
  "lng": 77.2245,
  "speed": 32,
  "seatsAvailable": 8,
  "capacity": 40,
  "status": "active",
  "lastUpdated": "2025-01-01T10:00:00.000Z"
}
```

---

### stops

All bus stops in the system. Used for route matching and map rendering.

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| `stopId` | String | ✓ | — | Unique identifier e.g. `S01` |
| `name` | String | ✓ | — | Display name |
| `lat` | Number | ✓ | — | Latitude |
| `lng` | Number | ✓ | — | Longitude |
| `routeIds` | [String] | — | `[]` | All routes passing through this stop |
| `landmark` | String | — | `""` | Nearby landmark for UI hints |
| `isTerminus` | Boolean | — | `false` | Whether this is a start/end stop |

**Indexes:** `stopId` (unique), compound `{ lat: 1, lng: 1 }` for geo queries

**Example document:**
```json
{
  "_id": "665b...",
  "stopId": "S01",
  "name": "Connaught Place",
  "lat": 28.6315,
  "lng": 77.2167,
  "routeIds": ["ROUTE-A", "ROUTE-B"],
  "landmark": "Central Delhi Hub",
  "isTerminus": true
}
```

---

### users

Registered users authenticated via phone OTP.

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| `phone` | String | ✓ | — | Unique 10-digit Indian number |
| `name` | String | — | `""` | Display name (user can update) |
| `email` | String | — | `""` | Optional email |
| `role` | String | — | `user` | Enum: `user`, `driver`, `admin` |
| `isVerified` | Boolean | — | `false` | Set `true` after first OTP verify |
| `lastLogin` | Date | — | — | Timestamp of last successful OTP verify |
| `createdAt` | Date | — | auto | Mongoose timestamp |
| `updatedAt` | Date | — | auto | Mongoose timestamp |

**Indexes:** `phone` (unique)

**Notes:**
- No password is ever stored — auth is purely OTP-based
- Session data stored server-side via `express-session` (in-memory store; use Redis in production)

**Example document:**
```json
{
  "_id": "665c...",
  "phone": "9876543210",
  "name": "",
  "email": "",
  "role": "user",
  "isVerified": true,
  "lastLogin": "2025-01-01T08:30:00.000Z"
}
```

---

### reviews

Passenger reviews for buses or routes.

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| `userId` | ObjectId | ✓ | — | Ref → `users._id` |
| `busId` | String | — | — | Bus identifier (at least one of busId/routeId required) |
| `routeId` | String | — | — | Route identifier |
| `rating` | Number | ✓ | — | Integer 1–5 |
| `comment` | String | — | `""` | Max 500 characters |
| `tags` | [String] | — | `[]` | Enum: `clean`, `punctual`, `crowded`, `safe`, `rude_driver`, `comfortable` |
| `createdAt` | Date | — | auto | Mongoose timestamp |
| `updatedAt` | Date | — | auto | Mongoose timestamp |

**Pre-validate hook:** Ensures at least one of `busId` or `routeId` is present.

**Example document:**
```json
{
  "_id": "665d...",
  "userId": "665c...",
  "busId": "BUS-001",
  "routeId": null,
  "rating": 4,
  "comment": "Clean bus, slightly late.",
  "tags": ["clean"],
  "createdAt": "2025-01-01T09:00:00.000Z"
}
```

---

## OTP Store (In-Memory)

OTPs are **not** stored in MongoDB. They live in a `Map<phone, record>` in `services/otpService.js`.

| Field | Type | Notes |
|---|---|---|
| `otp` | String | 6-digit code (crypto.randomInt) |
| `expiresAt` | Number | `Date.now() + 5 * 60 * 1000` |
| `attempts` | Number | Incremented on wrong entry; max 5 |
| `lastSentAt` | Number | Enforces 30s resend cooldown |
| `verified` | Boolean | Set true after successful verify |

Auto-purged every 10 minutes via `setInterval`.

**For production:** Replace the in-memory Map with Redis using `ioredis` to support multiple server instances.

---

## Seeding

Run `npm run seed` in `bustrace-backend/` to populate MongoDB from:
- `data/buses.json` — 5 base buses on ROUTE-A, ROUTE-B, ROUTE-C
- `data/stops.json` — 12 Delhi stops

For the full 80-stop, 20-bus, 12-route demo dataset, the `data/demoData.js` in-memory fallback is used automatically when `DEMO_MODE=true`.
