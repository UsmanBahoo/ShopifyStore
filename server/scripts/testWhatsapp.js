// Run:  npm run test:whatsapp 03001234567
// Sends ONE test WhatsApp message (from your linked number) to the given number - no order needed.
// STOP the main server first (npm run dev): two programs cannot use the same WhatsApp login at once.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const baileys = require("../services/whatsappBaileysService");

const to = process.argv[2];
if (!to) { console.error("Number likhein, jaise:  npm run test:whatsapp 03001234567"); process.exit(1); }

(async () => {
  baileys.start();
  console.log("[test] WhatsApp connect ho raha hai... (pehli baar QR scan karna parega)");
  try {
    await baileys.sendText(to, "✅ Test message: Baileys WhatsApp setup kaam kar raha hai.");
    console.log("[test] ✅ Message bhej diya gaya:", to);
    setTimeout(() => process.exit(0), 3000);
  } catch (e) {
    console.error("[test] ❌ FAILED:", e.message);
    setTimeout(() => process.exit(1), 1000);
  }
})();
