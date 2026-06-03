# BusTrace — Installation Guide

## Prerequisites

| Tool | Minimum Version | Check |
|---|---|---|
| Node.js | 18.x | `node -v` |
| npm | 9.x | `npm -v` |
| MongoDB | 6.x (local) | `mongod --version` |
| Git | any | `git --version` |

> **MongoDB is optional** if you run the app with `DEMO_MODE=true` (the default).
> A free [Mapbox account](https://mapbox.com) is needed for the map to render.

---

## Step 1 — Clone the repository

```bash
git clone https://github.com/yourname/bustrace.git
cd bustrace
```

---

## Step 2 — Backend setup

```bash
cd bustrace-backend

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
```

Open `bustrace-backend/.env` and set at minimum:

```env
DEMO_MODE=true
MAPBOX_TOKEN=pk.eyJ1IjoiWU9VUl9UT0tFTiIsImEiOiJZT1VSX1RPS0VOIn0.example
SESSION_SECRET=any-long-random-string-here
```

To get your Mapbox token:
1. Sign up at https://account.mapbox.com
2. Go to **Access tokens** → copy the **Default public token**
3. Paste it as `MAPBOX_TOKEN`

---

## Step 3 — Frontend setup

```bash
cd ../bustrace-frontend

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
```

The frontend `.env` only needs `VITE_API_BASE_URL` for production builds.
In development, Vite proxies `/api` to `http://localhost:3000` automatically.

---

## Step 4 — Run in development

Open **two terminals**:

**Terminal 1 — Backend**
```bash
cd bustrace-backend
npm run dev
```
Expected output:
```
🎭 DEMO MODE enabled — no MongoDB required
🗺  Route sequences loaded (12 routes)
🔌 Bus WebSocket namespace initialized at /bus
🎭 Demo simulation running — buses moving every 4s

🚌 BusTrace is live
🌐  http://localhost:3000
📡  ws://localhost:3000/bus
🔐  Demo OTP: 123456
```

**Terminal 2 — Frontend**
```bash
cd bustrace-frontend
npm run dev
```
Expected output:
```
  VITE v5.x.x  ready in 300 ms
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open **http://localhost:5173** in your browser.

---

## Step 5 — (Optional) Seed MongoDB

Only required if `DEMO_MODE=false`:

```bash
# Make sure MongoDB is running first
sudo systemctl start mongod   # Linux
brew services start mongodb-community   # macOS

# Seed
cd bustrace-backend
npm run seed
```

Then set `DEMO_MODE=false` in `.env` and restart the backend.

---

## Step 6 — Production build

```bash
# Build the React frontend
cd bustrace-frontend
npm run build
# Output: bustrace-frontend/dist/

# Copy build into backend static directory
cp -r dist/* ../bustrace-backend/public/

# Run backend (serves React + API from one process)
cd ../bustrace-backend
NODE_ENV=production npm start
```

Visit `http://localhost:3000`.

---

## Troubleshooting

### Map is blank / Mapbox error in console
- Verify `MAPBOX_TOKEN` is set correctly in `bustrace-backend/.env`
- Check the browser console for the exact Mapbox error
- Ensure your token has **web** scope at https://account.mapbox.com/access-tokens

### `Cannot connect to MongoDB`
- If `DEMO_MODE=true` this error should not occur
- If `DEMO_MODE=false`, check `MONGO_URI` is correct and MongoDB is running
- Test connection: `mongosh "mongodb://127.0.0.1:27017/bus-tracker"`

### OTP not appearing
- In DEMO_MODE, the OTP is always `123456` — shown in the UI and printed to the backend terminal
- In non-demo mode, check the backend terminal for the `[DEV] OTP for <phone>: <otp>` log line

### Port 3000 already in use
```bash
# Find and kill the process using port 3000
lsof -ti:3000 | xargs kill -9
# or change PORT in .env
```

### Frontend proxy errors (ECONNREFUSED)
- The backend must be running on port 3000 before starting `npm run dev` in the frontend
- Check `vite.config.js` proxy target matches your backend port

### nodemon not found
```bash
npm install -g nodemon
# or use:
node server.js    # instead of npm run dev
```

---

## Running Tests (Future)

Tests are not included in this version. The recommended stack is:

- **Backend:** Jest + Supertest
- **Frontend:** Vitest + React Testing Library
- **E2E:** Playwright

To add tests:
```bash
# Backend
npm install --save-dev jest supertest

# Frontend
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
```

---

## Environment Variables — Full Reference

### bustrace-backend/.env

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | Express server port |
| `NODE_ENV` | No | `development` | `development` or `production` |
| `MONGO_URI` | If not demo | `mongodb://127.0.0.1:27017/bus-tracker` | MongoDB connection string |
| `SESSION_SECRET` | Yes (prod) | fallback string | Long random secret for session signing |
| `DEMO_MODE` | No | `false` | `true` = no MongoDB, fixed OTP |
| `MAPBOX_TOKEN` | Yes | — | Mapbox public token for browser map |
| `SMS_API_KEY` | No | — | SMS gateway API key (optional) |

### bustrace-frontend/.env

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | Prod only | — | Backend URL for production builds |
