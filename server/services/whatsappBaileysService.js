/**
 * Customer WhatsApp from YOUR OWN number using @whiskeysockets/baileys
 * (no browser / Chrome needed, unlike whatsapp-web.js).
 *
 * Turn on in .env:   WHATSAPP_CUSTOMER_MODE=baileys
 * Install once:      npm install @whiskeysockets/baileys pino qrcode-terminal
 *
 * First start: scan the QR in the server terminal (WhatsApp > Linked devices > Link a device),
 * or set BAILEYS_PAIRING_NUMBER=923166384646 to get an 8-letter pairing code instead of a QR.
 * The login is stored in the folder `.baileys_auth` (keep it private, do not push to git).
 *
 * NOTE: this is an UNOFFICIAL method. WhatsApp can restrict a number that sends many automated
 * messages, so keep the volume low (we also add a short random delay before every message).
 */
const fs = require("fs");
const path = require("path");
const Order = require("../model/Order");
const { applyOrderAction } = require("./orderActions");
const {
  normalizePhone,
  sendOwnerText,
  sendCustomerStatusEmail,
  customerOrderText,
} = require("./notificationService");
const { parseReply } = require("./whatsappWebService");

const AUTH_DIR = process.env.BAILEYS_AUTH_DIR || path.join(__dirname, "..", ".baileys_auth");

let sock = null;
let ready = false;
let starting = false;
let retryTimer = null;
let baileys = null; // loaded library (needed for DisconnectReason)

// Sent messages are kept in memory: WhatsApp asks for them again when the receiver could not decrypt the first copy
// (otherwise the customer only sees "Waiting for this message"). Also used to log delivery ticks.
const sentCache = new Map(); // message id -> message content
const tracked = new Map(); // message id -> customer phone
const STATUS = { 0: "ERROR", 1: "PENDING (sirf ghadi)", 2: "SERVER_ACK (1 tick)", 3: "DELIVERED (2 ticks)", 4: "READ (blue ticks)", 5: "PLAYED" };
function remember(sent, phone) {
  const id = sent?.key?.id;
  if (!id) return;
  sentCache.set(id, sent.message);
  if (phone) tracked.set(id, phone);
  for (const m of [sentCache, tracked]) while (m.size > 500) m.delete(m.keys().next().value);
}

// ---- "Bad MAC" protection ----
// "Bad MAC" means the encryption session files in .baileys_auth no longer match what WhatsApp has.
// Main causes: (1) two sockets/processes using the SAME login folder (e.g. `npm run dev` + `npm run test:whatsapp`,
// or an old socket that was never closed when we reconnect), (2) half-written/corrupted session files.
// So: only ONE process may own the folder (lock file), and the old socket is always closed before a new one is made.
const LOCK_FILE = path.join(AUTH_DIR, "instance.lock");
let lockHooked = false;

function releaseLock() {
  try {
    if (fs.existsSync(LOCK_FILE) && Number(fs.readFileSync(LOCK_FILE, "utf8")) === process.pid) fs.unlinkSync(LOCK_FILE);
  } catch (_) { /* ignore */ }
}

// Returns 0 when we own the folder now, otherwise the PID of the other (still running) process.
function acquireLock() {
  try {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    if (fs.existsSync(LOCK_FILE)) {
      const pid = Number(fs.readFileSync(LOCK_FILE, "utf8"));
      if (pid && pid !== process.pid) {
        let alive = false;
        try { process.kill(pid, 0); alive = true; } catch (e) { alive = e.code === "EPERM"; }
        if (alive) return pid;
      }
    }
    fs.writeFileSync(LOCK_FILE, String(process.pid));
    if (!lockHooked) {
      lockHooked = true;
      process.on("exit", releaseLock);
    }
  } catch (_) { /* lock is best-effort; never block WhatsApp because of it */ }
  return 0;
}

// Fully stop the current socket (listeners + connection) so it can never keep using the same keys as the next one.
function teardownSocket() {
  const old = sock;
  sock = null;
  ready = false;
  if (!old) return;
  try { old.ev.removeAllListeners(); } catch (_) { /* ignore */ }
  try { old.end(undefined); } catch (_) { /* already closed */ }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const humanDelay = () => (process.env.NODE_ENV === "test" ? 0 : 1200 + Math.floor(Math.random() * 1800));

function baileysErrorDetails(error) {
  const data = error?.data;
  return {
    message: error?.message,
    statusCode: error?.output?.statusCode || error?.statusCode,
    code:
      typeof data === "number" || typeof data === "string"
        ? data
        : data?.code,
  };
}

// ---- Outgoing: message to the customer right after they order ----
// If WhatsApp is still (re)connecting when the order arrives, wait for it instead of dropping the message.
async function waitUntilReady(timeoutMs) {
  const until = Date.now() + timeoutMs;
  while (!(sock && ready) && Date.now() < until) await sleep(500);
  return Boolean(sock && ready);
}

async function sendToCustomer(order) {
  const waitMs = process.env.NODE_ENV === "test" ? 0 : Number(process.env.BAILEYS_WAIT_MS || 45000);
  if (!(await waitUntilReady(waitMs))) {
    console.warn("[baileys] ❌ WhatsApp connected nahi hai - customer message NAHI gaya. Server terminal mein QR scan karein (ya '[baileys] ...' error lines dekhein).");
    return false;
  }
  const phone = normalizePhone(order.customer?.phone);
  if (!phone) { console.warn("[baileys] skipped: invalid customer phone:", order.customer?.phone); return false; }

  const phoneJid = `${phone}@s.whatsapp.net`;
  let jid = phoneJid;
  try {
    const [found] = (await sock.onWhatsApp(phone)) || [];
    if (found && found.exists === false) { console.warn("[baileys] skipped: number is not on WhatsApp:", phone); return false; }
    if (found?.jid) jid = found.jid;
  } catch (e) {
    console.warn("[baileys] number lookup failed (" + e.message + ") - sending directly to", phone);
  }

  try {
    await sock.presenceSubscribe(jid);
    await sock.sendPresenceUpdate("composing", jid);
  } catch (_) { /* typing indicator is optional */ }
  await sleep(humanDelay());

  const content = { text: customerOrderText(order) };
  let sent;
  try {
    sent = await sock.sendMessage(jid, content);
  } catch (e) {
    const statusCode = e.output?.statusCode || e.statusCode;
    const badRequest = e.message === "bad-request" || statusCode === 400;
    const retryJid = badRequest && jid !== phoneJid ? phoneJid : jid;
    if (badRequest && retryJid === jid) {
      console.error("[baileys] WhatsApp rejected the customer message:", baileysErrorDetails(e));
      throw e;
    }

    console.warn(
      `[baileys] send failed (${e.message}) - retrying ${retryJid === jid ? "once" : "with the phone JID"}`,
    );
    await sleep(process.env.NODE_ENV === "test" ? 0 : 3000);
    if (!(await waitUntilReady(10000))) {
      throw new Error("WhatsApp disconnected before the customer message could be retried");
    }
    try {
      sent = await sock.sendMessage(retryJid, content);
    } catch (retryError) {
      console.error("[baileys] customer message retry failed:", baileysErrorDetails(retryError));
      throw retryError;
    }
  }
  remember(sent, phone);
  console.log("[baileys] Message WhatsApp ko de diya gaya for", phone, "- delivery status neeche aayega");
  return true;
}

// Plain text to any number (used by `npm run test:whatsapp`).
async function sendText(number, text) {
  if (!(await waitUntilReady(Number(process.env.BAILEYS_WAIT_MS || 60000)))) throw new Error("WhatsApp connected nahi hua (QR scan karein)");
  const phone = normalizePhone(number);
  if (!phone) throw new Error("invalid phone number: " + number);
  const [found] = (await sock.onWhatsApp(phone)) || [];
  if (found && found.exists === false) throw new Error("number WhatsApp par nahi hai: " + phone);
  remember(await sock.sendMessage(found?.jid || `${phone}@s.whatsapp.net`, { text }), phone);
  return true;
}

// ---- Incoming: customer replies 1 / 2 (or yes / no) ----
// `phone` is the customer's number, `reply(text)` answers in the same chat.
async function handleIncoming({ phone, text, reply }) {
  const action = parseReply(text);
  if (!action) return;
  const normalized = normalizePhone(phone);
  if (!normalized) return;

  const pending = await Order.find({ fulfillmentStatus: "Pending" })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("customer");
  const order = pending.find((o) => normalizePhone(o.customer?.phone) === normalized);
  if (!order) return; // nothing waiting for this number: ignore normal chat

  const { result, status } = await applyOrderAction(order, action);
  if (result !== "changed") return;

  const id = String(order._id).slice(-6).toUpperCase();
  const confirmed = status === "Confirmed";
  await reply(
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

// ---- Baileys message -> { phone, text } ----
const textOf = (m) =>
  m?.message?.conversation ||
  m?.message?.extendedTextMessage?.text ||
  m?.message?.buttonsResponseMessage?.selectedDisplayText ||
  m?.message?.listResponseMessage?.title ||
  "";

// WhatsApp may address a chat by a hidden "@lid" id instead of the phone number; use the phone JID when present.
async function phoneOf(m) {
  const key = m.key || {};
  const candidates = [key.remoteJidAlt, key.participantAlt, key.senderPn, key.remoteJid];
  const pn = candidates.find((j) => typeof j === "string" && j.endsWith("@s.whatsapp.net"));
  if (pn) return pn.split("@")[0].split(":")[0];

  const lid = candidates.find((j) => typeof j === "string" && j.endsWith("@lid"));
  if (lid) {
    try {
      const mapped = await sock?.signalRepository?.lidMapping?.getPNForLID?.(lid);
      if (mapped) return String(mapped).split("@")[0].split(":")[0];
    } catch (_) { /* fall through */ }
  }
  return "";
}

async function onMessage(m) {
  const jid = m?.key?.remoteJid || "";
  if (!m?.message || m.key.fromMe) return;
  if (jid.endsWith("@g.us") || jid === "status@broadcast" || jid.endsWith("@newsletter")) return;
  const text = textOf(m);
  if (!parseReply(text)) return;

  const phone = await phoneOf(m);
  if (!phone) { console.warn("[baileys] reply ignored: could not resolve sender phone number"); return; }
  await handleIncoming({
    phone,
    text,
    reply: (t) => sock.sendMessage(jid, { text: t }, { quoted: m }),
  });
}

// ---- Start the WhatsApp session (call once when the server starts) ----
async function start() {
  if (starting || ready) return;
  starting = true;
  const otherPid = acquireLock();
  if (otherPid) {
    starting = false;
    console.error(`[baileys] ❌ Dusra process (PID ${otherPid}) already isi WhatsApp login (${AUTH_DIR}) ko use kar raha hai. Do programs ek login share karein to "Bad MAC" aata hai. Us process ko band karein (jaise npm run dev ya test:whatsapp), phir dobara chalayein.`);
    return;
  }
  teardownSocket(); // never leave an old socket alive next to the new one
  try {
    let qrcode;
    try { qrcode = require("qrcode-terminal"); } catch (_) { /* optional */ }
    let logger;
    try { logger = require("pino")({ level: process.env.BAILEYS_LOG_LEVEL || "silent" }); } catch (_) { /* optional */ }
    if (!logger) { // minimal stand-in: the key store below needs a logger object
      const noop = () => {};
      logger = { level: "silent", trace: noop, debug: noop, info: noop, warn: noop, error: noop, fatal: noop, child() { return this; } };
    }

    // Works whether the installed Baileys version is CommonJS or ESM.
    const mod = await import("@whiskeysockets/baileys");
    const pick = (k) => mod[k] ?? mod.default?.[k];
    baileys = { DisconnectReason: pick("DisconnectReason") };
    const makeWASocket = [mod.makeWASocket, mod.default?.makeWASocket, mod.default, mod.default?.default].find((f) => typeof f === "function");
    const useMultiFileAuthState = pick("useMultiFileAuthState");
    const fetchLatestBaileysVersion = pick("fetchLatestBaileysVersion");
    const Browsers = pick("Browsers");
    const makeCacheableSignalKeyStore = pick("makeCacheableSignalKeyStore");
    if (!makeWASocket || !useMultiFileAuthState) throw new Error("unsupported @whiskeysockets/baileys version");

    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    let version;
    try { version = (await fetchLatestBaileysVersion()).version; } catch (_) { /* use library default */ }

    const s = makeWASocket({
      // Cached key store = fewer simultaneous disk reads/writes of the session files (a source of corrupted sessions)
      auth: {
        creds: state.creds,
        keys: typeof makeCacheableSignalKeyStore === "function" ? makeCacheableSignalKeyStore(state.keys, logger) : state.keys,
      },
      ...(version ? { version } : {}),
      logger,
      ...(Browsers?.macOS ? { browser: Browsers.macOS("Desktop") } : {}),
      getMessage: async (key) => sentCache.get(key?.id),
      markOnlineOnConnect: false,
      syncFullHistory: false,
    });
    sock = s;

    s.ev.on("creds.update", saveCreds);

    const pairingNumber = String(process.env.BAILEYS_PAIRING_NUMBER || "").replace(/\D/g, "");
    let pairingAsked = false;

    s.ev.on("connection.update", async (u) => {
      const { connection, lastDisconnect, qr } = u;

      if (qr) {
        if (pairingNumber && !state.creds.registered) {
          if (!pairingAsked) {
            pairingAsked = true;
            try {
              const code = await s.requestPairingCode(pairingNumber);
              console.log(`\n[baileys] Pairing code: ${code}\n  Phone mein WhatsApp > Linked devices > Link a device > "Link with phone number instead" aur ye code daalein.\n`);
            } catch (e) { console.error("[baileys] pairing code failed:", e.message); }
          }
        } else {
          console.log("\n[baileys] Apne phone mein WhatsApp > Linked devices > Link a device, aur ye QR scan karein:\n");
          if (qrcode) qrcode.generate(qr, { small: true });
          else console.log("QR text (qrcode-terminal install karein to image banegi):", qr);
        }
      }

      if (connection === "open") {
        ready = true;
        console.log("[baileys] ✅ WhatsApp connected - customers ko message jane lagenge");
      }

      if (connection === "close") {
        if (s !== sock) return; // an old, already replaced socket - ignore
        teardownSocket();
        starting = false;
        const code = lastDisconnect?.error?.output?.statusCode;
        if (code === baileys.DisconnectReason?.loggedOut) {
          console.error(`[baileys] Logged out from the phone. Folder "${AUTH_DIR}" delete karein aur server dobara chalayein (naya QR aayega).`);
          releaseLock();
          return;
        }
        console.warn("[baileys] Disconnected (code", code, ") - reconnecting in 5s...");
        clearTimeout(retryTimer);
        retryTimer = setTimeout(() => start().catch((e) => console.error("[baileys] restart failed:", e.message)), 5000);
      }
    });

    s.ev.on("messages.update", (updates) => {
      for (const { key, update } of updates || []) {
        const phone = tracked.get(key?.id);
        if (!phone || update?.status == null) continue;
        console.log("[baileys] 📨 " + phone + " -> " + (STATUS[update.status] || update.status));
        if (update.status >= 3) tracked.delete(key.id);
      }
    });

    s.ev.on("messages.upsert", ({ messages, type }) => {
      if (type !== "notify") return;
      for (const m of messages || []) {
        onMessage(m).catch((e) => console.error("[baileys] reply handling failed:", e.message));
      }
    });
  } catch (e) {
    starting = false;
    teardownSocket();
    if (e.code === "ERR_MODULE_NOT_FOUND" || /Cannot find (module|package)/i.test(e.message)) {
      console.error("[baileys] Library missing. Run:  npm install @whiskeysockets/baileys pino qrcode-terminal");
    } else {
      console.error("[baileys] start failed:", e.message);
    }
  }
}

// test helpers
function _setSocket(fake, isReady = true) { sock = fake; ready = isReady; }

module.exports = { start, sendToCustomer, sendText, handleIncoming, onMessage, _setSocket };
