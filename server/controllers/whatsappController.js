const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../model/Order");
const { applyOrderAction, ACTIONS } = require("../services/orderActions");
const {
  sendCloudText,
  sendOwnerText,
  sendCustomerStatusEmail,
  normalizePhone,
} = require("../services/notificationService");

const shortId = (order) => String(order._id).slice(-6).toUpperCase();

// ---- GET: Meta calls this once when you add the webhook URL in the dashboard ----
const verifyWebhook = (req, res) => {
  const { "hub.mode": mode, "hub.verify_token": token, "hub.challenge": challenge } = req.query;
  if (mode === "subscribe" && process.env.WA_VERIFY_TOKEN && token === process.env.WA_VERIFY_TOKEN) {
    return res.status(200).send(String(challenge));
  }
  return res.sendStatus(403);
};

// ---- Signature check: proves the request really comes from Meta ----
function validSignature(req) {
  const secret = process.env.WA_APP_SECRET;
  if (!secret) {
    console.error("[whatsapp] WA_APP_SECRET missing in .env - webhook ignored");
    return false;
  }
  const header = String(req.get("x-hub-signature-256") || "");
  if (!req.rawBody) return false;
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(req.rawBody).digest("hex");
  return header.length === expected.length && crypto.timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}

// "confirm:66f0..." -> { action, orderId }
function parsePayload(raw) {
  const [action, orderId] = String(raw || "").split(":");
  if (!ACTIONS[action] || !mongoose.Types.ObjectId.isValid(orderId)) return null;
  return { action, orderId };
}

async function handleButtonTap(message) {
  const raw =
    message.type === "button"
      ? message.button?.payload
      : message.type === "interactive"
        ? message.interactive?.button_reply?.id
        : null;
  const parsed = parsePayload(raw);
  if (!parsed) return;

  const order = await Order.findById(parsed.orderId).populate("customer").populate("items.product");
  if (!order) return;

  // The tap must come from the same phone number the customer gave at checkout.
  const from = normalizePhone(message.from);
  if (!from || from !== normalizePhone(order.customer?.phone)) {
    console.warn("[whatsapp] button tap ignored: sender does not match order phone");
    return;
  }

  const rule = ACTIONS[parsed.action];
  const { result, status } = await applyOrderAction(order, parsed.action);
  const id = shortId(order);

  if (result === "changed") {
    const confirmed = status === "Confirmed";
    await sendCloudText(
      from,
      confirmed
        ? `Thank you! Your order #${id} is confirmed ✅ We will deliver it soon.`
        : `Your order #${id} has been cancelled ❌ If this was a mistake, please contact us.`,
    ).catch((e) => console.error("[whatsapp] reply failed:", e.message));
    sendCustomerStatusEmail(order, status).catch((e) => console.error("[whatsapp] email failed:", e.message));
    await sendOwnerText(
      `${confirmed ? "✅" : "❌"} ${order.customer?.name || "Customer"} ne order #${id} ${confirmed ? "CONFIRM" : "CANCEL"} kar diya (Rs ${Number(order.totalAmount || 0).toLocaleString("en-US")}).`,
    ).catch((e) => console.error("[whatsapp] owner notice failed:", e.message));
  } else if (result === "same") {
    await sendCloudText(from, `Your order #${id} is already ${status}.`).catch(() => {});
  } else {
    await sendCloudText(
      from,
      `Sorry, order #${id} is already ${status} and can no longer be ${rule.to.toLowerCase()}. Please contact us.`,
    ).catch(() => {});
  }
}

// Exported separately so it can be tested without HTTP.
async function processWebhookBody(body) {
  for (const entry of body?.entry || []) {
    for (const change of entry.changes || []) {
      for (const message of change.value?.messages || []) {
        try {
          await handleButtonTap(message);
        } catch (e) {
          console.error("[whatsapp] failed to handle message:", e.message);
        }
      }
    }
  }
}

// ---- POST: Meta sends customer replies (button taps) here ----
const receiveWebhook = (req, res) => {
  if (!validSignature(req)) return res.sendStatus(403);
  res.sendStatus(200); // answer Meta immediately, work afterwards
  processWebhookBody(req.body).catch((e) => console.error("[whatsapp] webhook error:", e.message));
};

module.exports = { verifyWebhook, receiveWebhook, processWebhookBody };
