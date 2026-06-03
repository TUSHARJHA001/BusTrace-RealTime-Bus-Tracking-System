# BusTrace — API Documentation

Base URL: `http://localhost:3000/api`

All endpoints return JSON. Successful responses include `"success": true`.
Error responses include `"success": false` and `"message"`.

---

## Authentication

BusTrace uses **phone-number OTP** authentication backed by **express-session** (cookie-based).

### POST /api/auth/send-otp

Send a one-time password to a phone number.

**Request Body**
```json
{ "phone": "9876543210" }
```

**Success 200**
```json
{
  "success": true,
  "message": "OTP sent to 9876543210.",
  "_devOtp": "123456"
}
```
`_devOtp` is only present in `NODE_ENV !== 'production'` or `DEMO_MODE=true`.

**Error 400** — Invalid phone
```json
{ "success": false, "message": "Invalid phone number. Enter a 10-digit Indian mobile number (starts with 6–9)." }
```

**Error 429** — Resend cooldown active
```json
{ "success": false, "message": "Please wait 27s before requesting a new OTP.", "cooldownRemaining": 27 }
```

---

### POST /api/auth/verify-otp

Verify OTP and create a session.

**Request Body**
```json
{ "phone": "9876543210", "otp": "123456" }
```

**Success 200**
```json
{
  "success": true,
  "message": "Login successful.",
  "user": { "id": "...", "phone": "9876543210", "name": "", "role": "user" }
}
```

**Error 401** — Wrong OTP
```json
{
  "success": false,
  "message": "Incorrect OTP. 4 attempts remaining.",
  "code": "WRONG_OTP",
  "remainingAttempts": 4
}
```

**Error 401** — Expired
```json
{ "success": false, "message": "OTP expired (5-minute limit). Please request a new one.", "code": "EXPIRED" }
```

**Error 401** — Max attempts
```json
{ "success": false, "message": "Too many failed attempts. Please request a new OTP.", "code": "MAX_ATTEMPTS", "remainingAttempts": 0 }
```

---

### POST /api/auth/logout

Destroys the session.

**Success 200**
```json
{ "success": true, "message": "Logged out successfully." }
```

---

### GET /api/auth/me

Returns the currently authenticated user.

**Success 200**
```json
{
  "success": true,
  "user": { "id": "...", "phone": "9876543210", "name": "", "role": "user" }
}
```

**Error 401** — Not authenticated
```json
{ "success": false, "message": "Not authenticated." }
```

---

## Buses

### GET /api/buses

Returns all active buses. Optionally filter by route.

**Query Parameters**
| Param | Type | Description |
|---|---|---|
| `routeId` | string | Filter by route ID (e.g. `ROUTE-A`) |

**Success 200**
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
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
      "crowdLevel": "yellow",
      "occupancyPercent": 80,
      "lastUpdated": "2025-01-01T10:00:00.000Z"
    }
  ],
  "_demo": true
}
```

---

### GET /api/buses/:busId

Returns a single bus by its `busId` field.

**Success 200**
```json
{ "success": true, "data": { ... } }
```

**Error 404**
```json
{ "success": false, "message": "Bus not found." }
```

---

### POST /api/buses

Creates a new bus. **Requires auth + admin role.**

**Request Body**
```json
{
  "busId": "BUS-021",
  "routeId": "ROUTE-A",
  "registrationNumber": "UP14 XY 9999",
  "type": "AC",
  "seatsAvailable": 40,
  "capacity": 40
}
```

**Success 201**
```json
{ "success": true, "data": { ... } }
```

---

### PATCH /api/buses/:busId/location

Updates live GPS location of a bus. **Requires auth.**

**Request Body**
```json
{
  "lat": 28.6400,
  "lng": 77.2200,
  "speed": 35,
  "seatsAvailable": 12
}
```

**Success 200**
```json
{ "success": true, "data": { ... } }
```

Also emits `bus:update` on the `/bus` Socket.IO namespace.

**Error 400** — Invalid coordinates
```json
{ "success": false, "message": "Invalid coordinates. lat must be -90..90 and lng must be -180..180." }
```

---

## Routes

### GET /api/routes/search

Search for buses between two coordinate points. Finds nearest stops within 2 km radius, matches routes by direction, returns active buses with ETA and fare.

**Query Parameters**
| Param | Type | Required | Description |
|---|---|---|---|
| `srcLat` | number | ✓ | Source latitude |
| `srcLng` | number | ✓ | Source longitude |
| `dstLat` | number | ✓ | Destination latitude |
| `dstLng` | number | ✓ | Destination longitude |

**Success 200**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "busId": "BUS-001",
      "routeId": "ROUTE-A",
      "registrationNumber": "UP14 AT 7890",
      "type": "AC",
      "seatsAvailable": 8,
      "capacity": 40,
      "crowdLevel": "yellow",
      "occupancyPercent": 80,
      "currentLocation": { "lat": 28.6352, "lng": 77.2245 },
      "speed": 32,
      "distanceToBus": 0.4,
      "eta": { "minutes": 3, "label": "3 min", "isLive": true },
      "fare": {
        "amount": 15,
        "currency": "INR",
        "isPeak": false,
        "breakdown": {
          "baseFare": 10,
          "distanceFare": 4.5,
          "peakMultiplier": 1.0,
          "typeMultiplier": 1.5,
          "distanceKm": 1.8
        }
      },
      "srcStop": { "stopId": "S11", "name": "Rajiv Chowk", "lat": 28.6328, "lng": 77.2197 },
      "dstStop": { "stopId": "S01", "name": "Connaught Place", "lat": 28.6315, "lng": 77.2167 },
      "numIntermediateStops": 0,
      "routeDistance": 1.8,
      "lastUpdated": "2025-01-01T10:00:00.000Z"
    }
  ]
}
```

Results sorted by: ETA → distance to bus → intermediate stops.

**Error 400** — Missing/invalid coordinates
```json
{ "success": false, "message": "srcLat, srcLng, dstLat, dstLng are required and must be numbers." }
```

**Error 400** — Same source/destination
```json
{ "success": false, "message": "Source and destination are too close or identical." }
```

---

### GET /api/routes/stops

Returns all bus stops.

**Success 200**
```json
{
  "success": true,
  "count": 80,
  "data": [
    {
      "stopId": "S01",
      "name": "Connaught Place",
      "lat": 28.6315,
      "lng": 77.2167,
      "routeIds": ["ROUTE-A", "ROUTE-B"],
      "landmark": "Central Delhi Hub",
      "isTerminus": true
    }
  ]
}
```

---

## Reviews

### GET /api/reviews

Returns reviews. Filter by bus or route.

**Query Parameters**
| Param | Type | Description |
|---|---|---|
| `busId` | string | Filter by bus ID |
| `routeId` | string | Filter by route ID |

**Success 200**
```json
{
  "success": true,
  "count": 5,
  "avgRating": 4.2,
  "data": [
    {
      "_id": "...",
      "userId": { "phone": "98765xxxxx" },
      "busId": "BUS-001",
      "rating": 5,
      "comment": "Very clean and on time!",
      "tags": ["clean", "punctual"],
      "createdAt": "2025-01-01T09:00:00.000Z"
    }
  ]
}
```

---

### POST /api/reviews

Submit a review. **Requires auth session.**

**Request Body**
```json
{
  "busId": "BUS-001",
  "rating": 4,
  "comment": "Good ride, slightly crowded.",
  "tags": ["comfortable", "crowded"]
}
```

**Success 201**
```json
{ "success": true, "data": { ... } }
```

**Error 401** — Not logged in
```json
{ "success": false, "message": "Please log in to submit a review." }
```

**Error 400** — Invalid rating
```json
{ "success": false, "message": "Rating must be between 1 and 5." }
```

**Error 404** — Bus not found
```json
{ "success": false, "message": "Bus \"BUS-999\" not found. Check the Bus ID and try again." }
```

---

## Socket.IO Reference

**Namespace:** `/bus`
**Connection:** `io('/bus', { path: '/socket.io' })`

### Events — Server → Client

| Event | When | Payload |
|---|---|---|
| `bus:snapshot` | On connect | `Array<BusUpdate>` — full list of active buses |
| `bus:update` | GPS position changes | `BusUpdate` — single bus state update |
| `bus:offline` | Bus goes inactive | `{ busId: string }` |

### Events — Client → Server

| Event | Purpose | Payload |
|---|---|---|
| `driver:location` | Driver app sends GPS | `{ busId, lat, lng, speed?, seatsAvailable? }` |
| `driver:offline` | Driver signs off | `{ busId }` |

### BusUpdate Shape
```json
{
  "busId": "BUS-001",
  "routeId": "ROUTE-A",
  "lat": 28.6352,
  "lng": 77.2245,
  "speed": 32,
  "seatsAvailable": 8,
  "capacity": 40,
  "crowdLevel": "yellow",
  "status": "active",
  "lastUpdated": "2025-01-01T10:00:00.000Z"
}
```

---

## Error Codes Reference

| HTTP | Code | Meaning |
|---|---|---|
| 400 | — | Bad request / validation failure |
| 401 | `NOT_FOUND` | No OTP exists for this phone |
| 401 | `EXPIRED` | OTP has passed 5-minute TTL |
| 401 | `WRONG_OTP` | Incorrect OTP entered |
| 401 | `MAX_ATTEMPTS` | 5 failed attempts — OTP invalidated |
| 401 | `INVALID_FORMAT` | OTP is not 6 digits |
| 401 | — | Session not found / not authenticated |
| 403 | — | Admin role required |
| 404 | — | Resource not found |
| 429 | — | Resend cooldown active |
| 500 | — | Internal server error |
