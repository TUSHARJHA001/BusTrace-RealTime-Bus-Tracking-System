const DEMO_MODE = process.env.DEMO_MODE === "true";

function getBusModel() {
  return require("../models/Bus");
}

let simulatedBuses = null;

function getSimulatedBuses() {
  if (!simulatedBuses) {
    const { demoBuses } = require("../data/demoData");
    simulatedBuses = demoBuses.map((b) => ({ ...b }));
  }
  return simulatedBuses;
}

function nudge(val, maxDelta = 0.0005) {
  return val + (Math.random() - 0.5) * 2 * maxDelta;
}

function computeCrowdLevel(bus) {
  const ratio = (bus.seatsAvailable ?? 0) / (bus.capacity || 1);
  return ratio > 0.6 ? "green" : ratio >= 0.3 ? "yellow" : "red";
}

function buildUpdate(bus) {
  return {
    busId: bus.busId,
    routeId: bus.routeId,
    lat: bus.lat,
    lng: bus.lng,
    speed: bus.speed,
    seatsAvailable: bus.seatsAvailable,
    capacity: bus.capacity,
    crowdLevel: computeCrowdLevel(bus),
    status: bus.status,
    lastUpdated: new Date().toISOString(),
  };
}

function initBusSocket(io) {
  const busNS = io.of("/bus");
  let simulationInterval = null;

  busNS.on("connection", async (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ── Initial snapshot ──────────────────────────────────────────────────────
    if (DEMO_MODE) {
      const buses = getSimulatedBuses();
      socket.emit("bus:snapshot", buses.map(buildUpdate));
    } else {
      try {
        const Bus = getBusModel();
        const activeBuses = await Bus.find({ status: "active" }).lean();
        socket.emit("bus:snapshot", activeBuses);
      } catch (err) {
        console.error(
          "[Socket] Snapshot DB error, falling back to demo:",
          err.message,
        );
        const { demoBuses } = require("../data/demoData");
        socket.emit("bus:snapshot", demoBuses.map(buildUpdate));
      }
    }

    // ── driver:location ───────────────────────────────────────────────────────
    socket.on("driver:location", async (data) => {
      const { busId, lat, lng, speed, seatsAvailable } = data;

      if (!busId || lat === undefined || lng === undefined) {
        socket.emit("error", { message: "busId, lat, lng are required." });
        return;
      }
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        socket.emit("error", { message: "Coordinates out of valid range." });
        return;
      }

      if (DEMO_MODE) {
        const buses = getSimulatedBuses();
        const bus = buses.find((b) => b.busId === busId);
        if (bus) {
          bus.lat = lat;
          bus.lng = lng;
          if (speed !== undefined) bus.speed = speed;
          if (seatsAvailable !== undefined) bus.seatsAvailable = seatsAvailable;
          busNS.emit("bus:update", buildUpdate(bus));
        }
        return;
      }

      try {
        const Bus = getBusModel();
        const bus = await Bus.findOneAndUpdate(
          { busId },
          {
            lat,
            lng,
            speed: speed || 0,
            seatsAvailable,
            lastUpdated: new Date(),
          },
          { new: true },
        );
        if (!bus) {
          socket.emit("error", { message: `Bus ${busId} not found.` });
          return;
        }
        busNS.emit("bus:update", buildUpdate(bus));
      } catch (err) {
        console.error("[Socket] location update error:", err.message);
      }
    });

    // ── driver:offline ────────────────────────────────────────────────────────
    socket.on("driver:offline", async ({ busId }) => {
      if (!busId) return;
      if (DEMO_MODE) {
        const buses = getSimulatedBuses();
        const bus = buses.find((b) => b.busId === busId);
        if (bus) bus.status = "inactive";
      } else {
        try {
          const Bus = getBusModel();
          await Bus.findOneAndUpdate({ busId }, { status: "inactive" });
        } catch (e) {
          console.error("[Socket] offline update error:", e.message);
        }
      }
      busNS.emit("bus:offline", { busId });
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  // ── DEMO simulation loop ──────────────────────────────────────────────────
  if (DEMO_MODE) {
    simulationInterval = setInterval(() => {
      const buses = getSimulatedBuses();
      const toUpdate = buses.filter(() => Math.random() > 0.5);
      toUpdate.forEach((bus) => {
        if (bus.status !== "active") return;
        bus.lat = nudge(bus.lat);
        bus.lng = nudge(bus.lng);
        bus.speed = Math.max(
          0,
          Math.min(80, bus.speed + (Math.random() - 0.5) * 6),
        );
        busNS.emit("bus:update", buildUpdate(bus));
      });
    }, 4000);

    console.log("🎭 Demo simulation running — buses moving every 4s");
  }

  console.log("🔌 Bus WebSocket namespace initialized at /bus");

  // Cleanup on server shutdown
  process.on("SIGTERM", () => {
    if (simulationInterval) clearInterval(simulationInterval);
  });
}

module.exports = { initBusSocket };
