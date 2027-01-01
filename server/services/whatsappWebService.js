/**
 * Customer WhatsApp from YOUR OWN WhatsApp number (no Meta approval needed).
 * Works like WhatsApp Web: you scan a QR code once, then the server sends/receives as you.
 *
 * Turn on in .env:  WHATSAPP_CUSTOMER_MODE=web
 * Install once:     npm install whatsapp-web.js qrcode-terminal
 *
 * NOTE: this is an UNOFFICIAL method. WhatsApp can restrict a number that sends many
 * automated messages. Prefer a separate business number, and keep message volume low.
 */
const Order = require("../model/Order");
const { applyOrderAction } = require("./orderActions");
const {
  normalizePhone,
  sendOwnerText,
  sendCustomerStatusEmail,
  customerOrderText,
} = require("./notificationService");

let client = null;
let ready = false;

const CONFIRM_WORDS = new Set(["1", "confirm", "confirmed", "yes", "y", "haan", "han", "ji", "ok", "okay"]);
const CANCEL_WORDS = new Set(["2", "cancel", "cancelled", "no", "n", "nahi", "nahin", "na"]);

function parseReply(text) {
  const t = String(text || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff ]/g, "").trim();
  if (CONFIRM_WORDS.has(t)) return "confirm";
  if (CANCEL_WORDS.has(t)) return "cancel";
  return null;
}

// ---- Outgoing: message to the customer right after they order ----
async function sendToCustomer(order) {
  if (!client || !ready) {
    console.warn("[whatsapp-web] not connected yet (scan the QR code in the server terminal) - customer message skipped");
    return false;
  }
  const phone = normalizePhone(order.customer?.phone);
  if (!phone) { console.warn("[whatsapp-web] skipped: invalid customer phone"); return false; }

  const numberId = await client.getNumberId(phone);
  if (!numberId) { console.warn("[whatsapp-web] skipped: number is not on WhatsApp:", phone); return false; }

  await client.sendMessage(numberId._serialized, customerOrderText(order));
  console.log("[whatsapp-web] Customer message sent to", phone);
  return true;
}

// ---- Incoming: customer replies 1 / 2 (or yes / no) ----
async function handleIncomingMessage(msg) {
  if (!msg || msg.fromMe || String(msg.from).endsWith("@g.us") || msg.from === "status@broadcast") return;
  const action = parseReply(msg.body);
  if (!action) return;

  let number = "";
  try { number = (await msg.getContact())?.number || ""; } catch (_) { /* fall back below */ }
  const phone = normalizePhone(number || String(msg.from).split("@")[0]);
  if (!phone) return;

  const pending = await Order.find({ fulfillmentStatus: "Pending" })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("customer");
  const order = pending.find((o) => normalizePhone(o.customer?.phone) === phone);
  if (!order) return; // nothing waiting for this number: ignore normal chat

  const { result, status } = await applyOrderAction(order, action);
  if (result !== "changed") return;

  const id = String(order._id).slice(-6).toUpperCase();
  const confirmed = status === "Confirmed";
  await msg.reply(
    confirmed
      ? `Shukriya! Aap ka order #${id} confirm ho gaya ✅ Jaldi deliver kar diya jayega.`
      : `Aap ka order #${id} cancel kar diya gaya hai ❌ Agar ghalti se hua ho to hum se rabta karein.`,
  );

  try { if (typeof order.populate === "function") await order.populate("items.product"); } catch (_) {}
  sendCustomerStatusEmail(order, status).catch(() => {});
  await sendOwnerText(
    `${confirmed ? "✅" : "❌"} ${order.customer?.name || "Customer"} ne order #${id} ${confirmed ? "CONFIRM" : "CANCEL"} kar diya (Rs ${Number(order.totalAmount || 0).toLocaleString("en-US")}).`,
  ).catch(() => {});
}

// ---- Start the WhatsApp session (call once when the server starts) ----
function start() {
  let wweb, qrcode;
  try {
    wweb = require("whatsapp-web.js");
  } catch (e) {
    console.error("[whatsapp-web] Library missing. Run:  npm install whatsapp-web.js qrcode-terminal");
    return;
  }
  try { qrcode = require("qrcode-terminal"); } catch (_) { /* optional */ }

  const { Client, LocalAuth } = wweb;
  client = new Client({
    authStrategy: new LocalAuth({ dataPath: ".wwebjs_auth" }), // QR only needed the first time
    puppeteer: { headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] },
  });

  client.on("qr", (qr) => {
    console.log("\n[whatsapp-web] Apne phone mein WhatsApp > Linked devices > Link a device, aur ye QR scan karein:\n");
    if (qrcode) qrcode.generate(qr, { small: true });
    else console.log("QR text (qrcode-terminal install karein to image banegi):", qr);
  });
  client.on("authenticated", () => console.log("[whatsapp-web] Authenticated"));
  client.on("auth_failure", (m) => console.error("[whatsapp-web] Auth failed:", m));
  client.on("ready", () => { ready = true; console.log("[whatsapp-web] ✅ WhatsApp connected - customers ko message jane lagenge"); });
  client.on("disconnected", (r) => { ready = false; console.warn("[whatsapp-web] Disconnected:", r); });
  client.on("message", (msg) => {
    handleIncomingMessage(msg).catch((e) => console.error("[whatsapp-web] reply handling failed:", e.message));
  });

  client.initialize().catch((e) => console.error("[whatsapp-web] start failed:", e.message));
}

// test helper
function _setClient(fake, isReady = true) { client = fake; ready = isReady; }

module.exports = { start, sendToCustomer, handleIncomingMessage, parseReply, _setClient };
