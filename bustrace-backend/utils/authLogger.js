function authLog(event, details = {}) {
  const width = 54;

  console.log("\n");
  console.log("╔" + "═".repeat(width) + "╗");
  console.log("║" + "BUS TRACE AUTH".padStart(34).padEnd(width) + "║");
  console.log("╠" + "═".repeat(width) + "╣");

  console.log(`║ EVENT      : ${String(event).padEnd(38)}║`);

  Object.entries(details).forEach(([key, value]) => {
    console.log(
      `║ ${key.toUpperCase().padEnd(10)} : ${String(value).padEnd(38)}║`,
    );
  });

  console.log("╚" + "═".repeat(width) + "╝");
}

module.exports = {
  authLog,
};
