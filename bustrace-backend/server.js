require("dotenv").config();

const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const session = require("express-session");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const { initBusSocket } = require("./sockets/busSocket");
const { loadRouteSequences } = require("./services/routeService");
const { demoRouteSequences } = require("./data/demoData");

const authRoutes = require("./routes/authRoutes");
const busRoutes = require("./routes/busRoutes");
const routeRoutes = require("./routes/routeRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const DEMO_MODE = process.env.DEMO_MODE === "true";
const PORT = parseInt(process.env.PORT || "3000", 10);

// ── Validate critical config
if (!process.env.SESSION_SECRET) {
  if (process.env.NODE_ENV === "production") {
    console.error("❌ SESSION_SECRET is required in production. Exiting.");
    process.exit(1);
  }
  console.warn("⚠  SESSION_SECRET not set — using insecure dev fallback");
}

// ── Express + Socket.IO setup
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// ── DB / Demo initialization
async function initialize() {
  if (!DEMO_MODE) {
    await connectDB();

    const Stop = require("./models/Stop");
    try {
      const count = await Stop.countDocuments();
      if (count === 0) {
        console.warn("⚠  No stops in DB. Run: npm run seed");
      } else {
        console.log(`📍 ${count} stops loaded from DB`);
      }
    } catch (err) {
      console.warn("Stop count check failed:", err.message);
    }
  } else {
    console.log("🎭 DEMO MODE enabled — no MongoDB required");
  }

  // Always load demo route sequences (used as fallback and in demo mode)
  loadRouteSequences(demoRouteSequences);
  console.log(
    `🗺  Route sequences loaded (${Object.keys(demoRouteSequences).length} routes)`,
  );
}

// ── Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "bustrace-dev-secret-change-in-prod",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  }),
);

// ── Config endpoint — exposes safe env vars to browser
app.get("/config.js", (req, res) => {
  res.setHeader("Content-Type", "application/javascript");
  res.send(
    `window.__BUSTRACE_CONFIG__ = { MAPBOX_TOKEN: "${process.env.MAPBOX_TOKEN || ""}" };`,
  );
});

// ── Static files (legacy HTML frontend fallback)
app.use(express.static(path.join(__dirname, "public")));

// ── API Routes
app.set("io", io);
app.use("/api/auth", authRoutes);
app.use("/api/buses", busRoutes);
app.use("/api/routes", routeRoutes);
app.use("/api/reviews", reviewRoutes);

// ── WebSocket
initBusSocket(io);

// ── SPA fallback (serves React build in production)
app.get("*", (req, res) => {
  const indexPath = path.join(__dirname, "public", "index.html");
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({ success: false, message: "Not found" });
    }
  });
});

// ── Global error handler
app.use(errorHandler);

// ── Start
initialize()
  .then(() => {
    server.listen(PORT, () => {
      console.log("\n🚌 BusTrace is live");
      console.log(`🌐  http://localhost:${PORT}`);
      console.log(`📡  ws://localhost:${PORT}/bus`);
      if (DEMO_MODE) console.log(`🔐  Demo OTP: 123456`);
      console.log("");
    });
  })
  .catch((err) => {
    console.error("❌ Startup failed:", err.message);
    process.exit(1);
  });
