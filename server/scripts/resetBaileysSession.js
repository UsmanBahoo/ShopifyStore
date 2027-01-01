// Run:  npm run whatsapp:reset-sessions
// Fixes a persistent "Bad MAC" / "Waiting for this message" problem WITHOUT logging out of WhatsApp (no new QR needed).
// It deletes only the per-contact encryption sessions (session-*, sender-key-*). creds.json (your login),
// pre-keys and app-state files are kept. The sessions are re-created automatically on the next message.
// STOP the server first (npm run dev) - the files must not be in use.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const path = require("path");

const AUTH_DIR = process.env.BAILEYS_AUTH_DIR || path.join(__dirname, "..", ".baileys_auth");
const LOCK_FILE = path.join(AUTH_DIR, "instance.lock");

if (!fs.existsSync(AUTH_DIR)) { console.log(`[reset] "${AUTH_DIR}" mojood nahi - kuch karne ki zaroorat nahi.`); process.exit(0); }

if (fs.existsSync(LOCK_FILE)) {
  const pid = Number(fs.readFileSync(LOCK_FILE, "utf8"));
  let alive = false;
  try { process.kill(pid, 0); alive = true; } catch (e) { alive = e.code === "EPERM"; }
  if (pid && alive) {
    console.error(`[reset] ❌ Server/process (PID ${pid}) abhi chal raha hai. Pehle usay band karein, phir ye command dobara chalayein.`);
    process.exit(1);
  }
}

const doomed = fs.readdirSync(AUTH_DIR).filter((f) => /^(session-|sender-key-)/.test(f));
doomed.forEach((f) => fs.unlinkSync(path.join(AUTH_DIR, f)));
try { fs.unlinkSync(LOCK_FILE); } catch (_) { /* no lock */ }
console.log(`[reset] ✅ ${doomed.length} session file(s) delete ho gayin. Login (creds.json) safe hai - ab server dobara chalayein.`);
