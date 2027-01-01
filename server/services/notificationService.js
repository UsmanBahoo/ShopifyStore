const nodemailer = require("nodemailer");
const crypto = require("crypto");

// Read env lazily: index.js loads dotenv AFTER requiring routes.
const adminEmail = () => process.env.NOTIFY_EMAIL || process.env.GMAIL_USER || "usmanbahoo381@gmail.com";
const adminWhatsApp = () => (process.env.NOTIFY_WHATSAPP || "923166384646").replace(/\D/g, ""); // 03166384646 -> 923166384646
const storeName = () => process.env.STORE_NAME || "Online Store";
// Customer email is ALWAYS sent (to the email typed at checkout). Only DISABLE_CUSTOMER_EMAIL=true turns it off.
const customerEmailEnabled = () => String(process.env.DISABLE_CUSTOMER_EMAIL || "").toLowerCase() !== "true";
const customerMode = () => String(process.env.WHATSAPP_CUSTOMER_MODE || "").toLowerCase();
// "baileys" (recommended) or "web" (whatsapp-web.js): customer message goes out from YOUR own WhatsApp number
const whatsappWebMode = () => customerMode() === "web" || customerMode() === "baileys";

// Gmail SMTP: port 465 (SSL) first; if that port is blocked/times out, automatically retry on 587 (STARTTLS).
let transports;
function gmailAuth() {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return null;
  return {
    user: process.env.GMAIL_USER,
    pass: String(process.env.GMAIL_APP_PASSWORD).replace(/\s+/g, ""), // 16-letter Google App Password
  };
}
function getTransporter() {
  const auth = gmailAuth();
  if (!auth) return null;
  if (!transports) {
    const base = { host: "smtp.gmail.com", connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 20000, auth };
    transports = [
      nodemailer.createTransport({ ...base, port: 465, secure: true }),
      nodemailer.createTransport({ ...base, port: 587, secure: false, requireTLS: true }),
    ];
  }
  return {
    async sendMail(opts) {
      try {
        return await transports[0].sendMail(opts);
      } catch (e) {
        if (e.code === "EAUTH" || e.responseCode === 535) throw explainMailError(e); // wrong password: retrying will not help
        console.warn("[notify] SMTP 465 failed (" + (e.code || e.message) + ") - retrying on port 587");
        try {
          return await transports[1].sendMail(opts);
        } catch (e2) {
          throw explainMailError(e2);
        }
      }
    },
    verify: async () => {
      try { return await transports[0].verify(); }
      catch (e) {
        if (e.code === "EAUTH") throw explainMailError(e);
        return transports[1].verify().catch((e2) => { throw explainMailError(e2); });
      }
    },
  };
}

function explainMailError(e) {
  const code = e.code || e.responseCode || "";
  let hint = "";
  if (code === "EAUTH" || code === 535) hint = " -> Gmail App Password galat/expire. Naya banayein: myaccount.google.com/apppasswords (2-Step Verification on honi chahiye) aur .env mein GMAIL_APP_PASSWORD badlein.";
  else if (/ETIMEDOUT|ECONNECTION|ESOCKET|ECONNREFUSED|ENOTFOUND|EDNS/.test(String(code))) hint = " -> Internet/firewall/antivirus Gmail ke port 465 aur 587 block kar raha hai (ya internet nahi hai).";
  const err = new Error((e.message || String(e)) + hint);
  err.code = e.code;
  return err;
}

// Call once at server start: tells you right away if Gmail login works.
async function verifyEmail() {
  console.log("[notify] Customer email is " + (customerEmailEnabled() ? "ON (customer ko confirmation mail jayegi)" : "OFF - .env mein DISABLE_CUSTOMER_EMAIL=true hai, customer ko mail NAHI jayegi"));
  const t = getTransporter();
  if (!t) { console.warn("[notify] Email OFF: GMAIL_USER / GMAIL_APP_PASSWORD .env mein nahi hain"); return false; }
  try {
    await t.verify();
    console.log("[notify] ✅ Gmail login OK (" + process.env.GMAIL_USER + ") - emails ja sakti hain");
    return true;
  } catch (e) {
    console.error("[notify] ❌ Gmail login FAILED:", e.message);
    return false;
  }
}

const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

function money(order, n) {
  const amount = Number(n || 0);
  const text = amount.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return !order.currency || order.currency === "PKR" ? `Rs ${text}` : `${order.currency} ${text}`;
}

const shortId = (order) => String(order._id).slice(-6).toUpperCase();

function itemLines(order) {
  return (order.items || []).map((it) => {
    const p = it.product || {};
    const name = p.title || p.name || "Product";
    const opt = it.variantOption ? ` (${it.variantOption})` : "";
    return `${name}${opt} x ${it.quantity} = ${money(order, it.price * it.quantity)}`;
  });
}

/* ---------------- Phone helpers ---------------- */
// 03001234567 -> 923001234567 ; +92 300 1234567 -> 923001234567 ; other countries kept as typed
function normalizePhone(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("920") && d.length === 13) d = "92" + d.slice(3); // +92 0300... typed with the extra 0
  if (d.startsWith("0")) d = "92" + d.slice(1);
  else if (d.length === 10 && d.startsWith("3")) d = "92" + d;
  return d.length >= 10 && d.length <= 15 ? d : "";
}

const cloudConfigured = () => Boolean(process.env.WA_ACCESS_TOKEN && process.env.WA_PHONE_NUMBER_ID);

// Fallback when Cloud API is not set up: one-tap link that opens WhatsApp (YOUR number) with a ready message.
function customerChatLink(order) {
  const phone = normalizePhone(order.customer?.phone);
  if (!phone) return null;
  const msg =
    `Assalam o Alaikum ${order.customer?.name || ""}, aap ne ${storeName()} se order #${shortId(order)} ` +
    `(${money(order, order.totalAmount)}) diya hai. Kya aap is order ko CONFIRM karte hain? Jawab dein: YES ya NO.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

/* ---------------- WhatsApp Cloud API (Meta) -> message to the CUSTOMER ---------------- */
async function cloudRequest(body) {
  const version = process.env.WA_API_VERSION || "v21.0";
  const res = await fetch(`https://graph.facebook.com/${version}/${process.env.WA_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.WA_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", ...body }),
  });
  if (!res.ok) throw new Error(`WhatsApp Cloud API ${res.status}: ${await res.text()}`);
  return res.json();
}

// Template message with 2 quick-reply buttons: [Confirm Order] [Cancel Order]
async function sendCustomerWhatsApp(order) {
  if (whatsappWebMode()) {
    // own number via QR
    const svc = customerMode() === "baileys" ? require("./whatsappBaileysService") : require("./whatsappWebService");
    return svc.sendToCustomer(order);
  }
  if (!cloudConfigured()) {
    console.log("[notify] Customer WhatsApp skipped: WA_ACCESS_TOKEN / WA_PHONE_NUMBER_ID not set (see README)");
    return false;
  }
  const to = normalizePhone(order.customer?.phone);
  if (!to) { console.warn("[notify] Customer WhatsApp skipped: invalid customer phone"); return false; }
  const id = String(order._id);
  await cloudRequest({
    to,
    type: "template",
    template: {
      name: process.env.WA_TEMPLATE_NAME || "order_confirmation",
      language: { code: process.env.WA_TEMPLATE_LANG || "en" },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: String(order.customer?.name || "Customer") },
            { type: "text", text: shortId(order) },
            { type: "text", text: storeName() },
            { type: "text", text: Number(order.totalAmount || 0).toLocaleString("en-US") },
          ],
        },
        { type: "button", sub_type: "quick_reply", index: "0", parameters: [{ type: "payload", payload: `confirm:${id}` }] },
        { type: "button", sub_type: "quick_reply", index: "1", parameters: [{ type: "payload", payload: `cancel:${id}` }] },
      ],
    },
  });
  console.log("[notify] Customer WhatsApp (confirm/cancel buttons) sent to", to);
  return true;
}

// Plain text reply (allowed for 24h after the customer taps a button)
async function sendCloudText(to, text) {
  if (!cloudConfigured() || !to) return false;
  await cloudRequest({ to, type: "text", text: { body: text } });
  return true;
}

/* ---------------- Confirm / Cancel links (signed) ---------------- */
const actionSecret = () =>
  process.env.ORDER_ACTION_SECRET || process.env.JWT_SECRET || process.env.GMAIL_APP_PASSWORD || "";
const baseUrl = () =>
  (process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, "");

function signOrderAction(orderId, action) {
  const secret = actionSecret();
  if (!secret) return null;
  return crypto.createHmac("sha256", secret).update(`${orderId}:${action}`).digest("hex").slice(0, 32);
}

function verifyOrderAction(orderId, action, sig) {
  const expected = signOrderAction(orderId, action);
  if (!expected || typeof sig !== "string" || sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

function actionLinks(order) {
  const id = String(order._id);
  const confirmSig = signOrderAction(id, "confirm");
  const cancelSig = signOrderAction(id, "cancel");
  if (!confirmSig || !cancelSig) return null;
  const mk = (action, sig) => `${baseUrl()}/api/order/${id}/respond?do=${action}&sig=${sig}`;
  return { confirm: mk("confirm", confirmSig), cancel: mk("cancel", cancelSig) };
}

/* ---------------- WhatsApp text for the customer ---------------- */
function customerOrderText(order) {
  const c = order.customer || {};
  return [
    `Assalam o Alaikum ${c.name || ""}! 👋`,
    `Aap ne *${storeName()}* se order #${shortId(order)} diya hai.`,
    "",
    ...itemLines(order),
    "",
    `Shipping: ${money(order, order.shippingAmount)}`,
    `*Total: ${money(order, order.totalAmount)}*`,
    `Payment: ${order.paymentMethod}`,
    `Address: ${c.location || "-"}`,
    "",
    "Order *CONFIRM* karne ke liye *1* likh kar bhejein ✅",
    "Order *CANCEL* karne ke liye *2* likh kar bhejein ❌",
  ].join("\n");
}

/* ---------------- Admin (store owner) ---------------- */
function adminText(order) {
  const c = order.customer || {};
  const links = actionLinks(order);
  return [
    "🛒 NEW ORDER RECEIVED",
    `Order ID: ${order._id}`,
    "",
    `Name: ${c.name || "-"}`,
    `Phone: ${c.phone || "-"}`,
    `Email: ${c.email || "-"}`,
    `Address: ${c.location || "-"}`,
    "",
    "Items:",
    ...itemLines(order),
    "",
    `Shipping: ${money(order, order.shippingAmount)}`,
    `TOTAL: ${money(order, order.totalAmount)}`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    ...(links
      ? ["", "Is order ko confirm ya cancel karein:", `✅ CONFIRM: ${links.confirm}`, "", `❌ CANCEL: ${links.cancel}`]
      : []),
    ...(!cloudConfigured() && !whatsappWebMode() && customerChatLink(order)
      ? ["", "💬 Customer ko apne WhatsApp se message karein (1 tap):", customerChatLink(order)]
      : []),
  ].join("\n");
}

function adminHtml(order) {
  const c = order.customer || {};
  const links = actionLinks(order);
  const buttons = links
    ? `<p style="margin-top:18px">
         <a href="${links.confirm}" style="background:#16a34a;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold">✅ Confirm order</a>
         &nbsp;
         <a href="${links.cancel}" style="background:#dc2626;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold">❌ Cancel order</a>
       </p>`
    : "";
  const rows = itemLines(order).map((l) => `<li>${escapeHtml(l)}</li>`).join("");
  return `
  <div style="font-family:Arial,sans-serif;max-width:520px">
    <h2>🛒 New Order Received</h2>
    <p><b>Order ID:</b> ${escapeHtml(order._id)}</p>
    <h3>Customer</h3>
    <p><b>Name:</b> ${escapeHtml(c.name || "-")}<br>
       <b>Phone:</b> ${escapeHtml(c.phone || "-")}<br>
       <b>Email:</b> ${escapeHtml(c.email || "-")}<br>
       <b>Address:</b> ${escapeHtml(c.location || "-")}</p>
    <h3>Items</h3><ul>${rows}</ul>
    <p><b>Shipping:</b> ${money(order, order.shippingAmount)}<br>
       <b style="font-size:18px">Total: ${money(order, order.totalAmount)}</b></p>
    <p><b>Payment:</b> ${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus)})</p>
    ${buttons}
  </div>`;
}

/* ---------------- Customer confirmation ---------------- */
function customerText(order) {
  const c = order.customer || {};
  return [
    `Hi ${c.name || "there"},`,
    "",
    `Thank you for your order at ${storeName()}! We have received it and will contact you soon to confirm delivery.`,
    "",
    `Order number: #${shortId(order)}`,
    "",
    "Items:",
    ...itemLines(order),
    "",
    `Shipping: ${money(order, order.shippingAmount)}`,
    `Total: ${money(order, order.totalAmount)}`,
    `Payment: ${order.paymentMethod}`,
    `Delivery address: ${c.location || "-"}`,
    "",
    `Questions? Just reply to this email.`,
    `— ${storeName()}`,
  ].join("\n");
}

function customerHtml(order) {
  const c = order.customer || {};
  const rows = (order.items || [])
    .map((it) => {
      const p = it.product || {};
      const name = p.title || p.name || "Product";
      const opt = it.variantOption ? ` <span style="color:#777">(${escapeHtml(it.variantOption)})</span>` : "";
      return `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(name)}${opt} × ${it.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${money(order, it.price * it.quantity)}</td></tr>`;
    })
    .join("");
  return `
  <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
    <h2 style="margin-bottom:4px">Thank you for your order, ${escapeHtml(c.name || "")}!</h2>
    <p style="margin-top:0;color:#555">We have received your order and will contact you soon to confirm delivery.</p>
    <p><b>Order number:</b> #${shortId(order)}</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
      <tr><td style="padding:8px 0">Shipping</td><td style="padding:8px 0;text-align:right">${money(order, order.shippingAmount)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:bold;font-size:16px">Total</td>
          <td style="padding:8px 0;text-align:right;font-weight:bold;font-size:16px">${money(order, order.totalAmount)}</td></tr>
    </table>
    <p><b>Payment:</b> ${escapeHtml(order.paymentMethod)}<br>
       <b>Delivery address:</b> ${escapeHtml(c.location || "-")}</p>
    <p style="color:#555">Questions? Just reply to this email.<br>— ${escapeHtml(storeName())}</p>
  </div>`;
}

/* ---------------- Senders ---------------- */
async function sendEmail(order) {
  const t = getTransporter();
  if (!t) { console.warn("[notify] Email skipped: GMAIL_USER / GMAIL_APP_PASSWORD not set"); return false; }
  const c = order.customer || {};
  await t.sendMail({
    from: `"${storeName()} Orders" <${process.env.GMAIL_USER}>`,
    to: adminEmail(),
    replyTo: c.email || undefined,
    subject: `New Order #${shortId(order)} - ${money(order, order.totalAmount)}`,
    text: adminText(order),
    html: adminHtml(order),
  });
  console.log("[notify] Admin email sent to", adminEmail());
  return true;
}

// Confirmation email to the customer, at the email address they typed at checkout.
async function sendCustomerEmail(order) {
  if (!customerEmailEnabled()) { console.log("[notify] Customer email is OFF (DISABLE_CUSTOMER_EMAIL=true)"); return false; }
  const t = getTransporter();
  if (!t) { console.warn("[notify] Customer email skipped: GMAIL_USER / GMAIL_APP_PASSWORD not set"); return false; }
  const to = order.customer?.email;
  if (!to) { console.warn("[notify] Customer email skipped: order has no customer email"); return false; }
  await t.sendMail({
    from: `"${storeName()}" <${process.env.GMAIL_USER}>`,
    to,
    replyTo: process.env.GMAIL_USER,
    subject: `Your order #${shortId(order)} is confirmed - ${storeName()}`,
    text: customerText(order),
    html: customerHtml(order),
  });
  console.log("[notify] Customer email sent to", to);
  return true;
}

// Email to the customer when the owner confirms or cancels the order.
async function sendCustomerStatusEmail(order, status) {
  if (!customerEmailEnabled()) return false;
  const t = getTransporter();
  const to = order.customer?.email;
  if (!t || !to) return false;
  const confirmed = status === "Confirmed";
  const name = order.customer?.name || "there";
  const subject = confirmed
    ? `Your order #${shortId(order)} is confirmed - ${storeName()}`
    : `Your order #${shortId(order)} has been cancelled - ${storeName()}`;
  const line = confirmed
    ? "Good news! Your order has been confirmed and we are preparing it for delivery."
    : "We are sorry, but your order has been cancelled. If you did not expect this, please reply to this email and we will help you.";
  await t.sendMail({
    from: `"${storeName()}" <${process.env.GMAIL_USER}>`,
    to,
    replyTo: process.env.GMAIL_USER,
    subject,
    text: `Hi ${name},\n\n${line}\n\nOrder number: #${shortId(order)}\nTotal: ${money(order, order.totalAmount)}\n\n- ${storeName()}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
      <h2>${confirmed ? "Your order is confirmed ✅" : "Your order was cancelled ❌"}</h2>
      <p>Hi ${escapeHtml(name)},</p><p>${escapeHtml(line)}</p>
      <p><b>Order number:</b> #${shortId(order)}<br><b>Total:</b> ${money(order, order.totalAmount)}</p>
      <p style="color:#555">- ${escapeHtml(storeName())}</p></div>`,
  });
  console.log(`[notify] Customer ${status} email sent to`, to);
  return true;
}

// Owner WhatsApp alert. Optional: only sent when WHATSAPP_PROVIDER=twilio and the Twilio vars are set.
// (CallMeBot support was removed. Without Twilio this quietly does nothing - the owner still gets the email.)
async function sendOwnerText(text) {
  const provider = (process.env.WHATSAPP_PROVIDER || "").toLowerCase();
  if (provider !== "twilio") return false;

  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_WHATSAPP_FROM: from } = process.env;
  if (!sid || !token || !from) { console.warn("[notify] WhatsApp skipped: Twilio env vars missing"); return false; }
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ From: `whatsapp:${from}`, To: `whatsapp:+${adminWhatsApp()}`, Body: text }),
  });
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${await res.text()}`);
  console.log("[notify] WhatsApp (Twilio) sent");
  return true;
}

const sendWhatsApp = (order) => sendOwnerText(adminText(order));

// Never throws: a notification failure must not break the customer's order.
async function notifyNewOrder(order) {
  console.log("[notify] New order", String(order._id), "- sending emails + WhatsApp...");
  const jobs = [
    ["Admin email", sendEmail],
    ["Customer email", sendCustomerEmail],
    ["WhatsApp (owner)", sendWhatsApp],
    ["WhatsApp (customer)", sendCustomerWhatsApp],
  ];
  const results = await Promise.allSettled(jobs.map(([, fn]) => fn(order)));
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[notify] ${jobs[i][0]} failed:`, r.reason?.message || r.reason);
  });
}

module.exports = {
  notifyNewOrder,
  verifyEmail,
  sendEmail,
  sendCustomerEmail,
  sendCustomerStatusEmail,
  sendWhatsApp,
  sendOwnerText,
  sendCustomerWhatsApp,
  sendCloudText,
  normalizePhone,
  customerOrderText,
  verifyOrderAction,
  signOrderAction,
};
