require("dotenv").config();
const mongoose = require("mongoose");
const Bus = require("./models/Bus");
const Stop = require("./models/Stop");
const buses = require("./data/buses.json");
const stops = require("./data/stops.json");

async function seed() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bus-tracker";
  await mongoose.connect(uri);
  console.log("✅ Connected to MongoDB:", uri);

  await Bus.deleteMany({});
  await Stop.deleteMany({});
  console.log("🗑  Cleared existing buses and stops");

  await Stop.insertMany(stops);
  console.log(`📍 Inserted ${stops.length} stops`);

  await Bus.insertMany(buses);
  console.log(`🚌 Inserted ${buses.length} buses`);

  console.log("\n📋 Route sequences available:");
  console.log("  ROUTE-A: Rajiv Chowk → Connaught Place → Pragati Maidan");
  console.log("  ROUTE-B: Connaught Place → India Gate → AIIMS");
  console.log("  ROUTE-C: Kashmere Gate ISBT → Chandni Chowk → Rajiv Chowk");

  await mongoose.disconnect();
  console.log("\n🎉 Seeding complete! Run: npm start");
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err.message);
  process.exit(1);
});
