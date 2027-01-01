const { afterEach, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const mongoose = require("mongoose");

process.env.WA_ACCESS_TOKEN = "tok";
process.env.WA_PHONE_NUMBER_ID = "12345";
process.env.WA_VERIFY_TOKEN = "verify-me";
process.env.WA_APP_SECRET = "app-secret";
delete process.env.GMAIL_APP_PASSWORD;

const Order = require("../model/Order");
const { sendCustomerWhatsApp, normalizePhone } = require("../services/notificationService");
const { processWebhookBody, verifyWebhook, receiveWebhook } = require("../controllers/whatsappController");

const realFetch = global.fetch;
let calls;
beforeEach(() => {
  calls = [];
  global.fetch = async (url, opts) => {
    calls.push({ url: String(url), body: opts?.body ? JSON.parse(opts.body) : null });
    return { ok: true, json: async () => ({}), text: async () => "" };
  };
});
const origFindById = Order.findById;
afterEach(() => {
  global.fetch = realFetch;
  Order.findById = origFindById;
});

test("normalizePhone handles Pakistani formats", () => {
  assert.equal(normalizePhone("03001234567"), "923001234567");
  assert.equal(normalizePhone("+92 300 1234567"), "923001234567");
  assert.equal(normalizePhone("0092-300-1234567"), "923001234567");
  assert.equal(normalizePhone("3001234567"), "923001234567");
  assert.equal(normalizePhone("abc"), "");
});

function makeOrder(status = "Pending") {
  const id = String(new mongoose.Types.ObjectId());
  const order = {
    _id: id, fulfillmentStatus: status, totalAmount: 2200, shippingAmount: 200, currency: "PKR",
    customer: { name: "Ali", phone: "0300-1234567", email: "ali@example.com" },
    items: [], async save() { this.saved = true; },
  };
  Order.findById = () => ({ populate: () => ({ populate: async () => order }) });
  return order;
}

test("customer gets a template message with Confirm/Cancel quick-reply buttons", async () => {
  const order = makeOrder();
  assert.equal(await sendCustomerWhatsApp(order), true);
  const { url, body } = calls[0];
  assert.match(url, /graph\.facebook\.com\/.+\/12345\/messages$/);
  assert.equal(body.to, "923001234567");
  assert.equal(body.type, "template");
  const buttons = body.template.components.filter((c) => c.type === "button");
  assert.equal(buttons[0].parameters[0].payload, `confirm:${order._id}`);
  assert.equal(buttons[1].parameters[0].payload, `cancel:${order._id}`);
  assert.equal(body.template.components[0].parameters[0].text, "Ali");
});

const tap = (order, action, from = "923001234567") => ({
  entry: [{ changes: [{ value: { messages: [{ from, type: "button", button: { payload: `${action}:${order._id}`, text: "x" } }] } }] }],
});

test("customer taps Confirm -> order becomes Confirmed and gets a reply", async () => {
  const order = makeOrder();
  await processWebhookBody(tap(order, "confirm"));
  assert.equal(order.fulfillmentStatus, "Confirmed");
  assert.ok(order.saved);
  const reply = calls.find((c) => c.body?.type === "text");
  assert.equal(reply.body.to, "923001234567");
  assert.match(reply.body.text.body, /confirmed/);
});

test("customer taps Cancel -> order becomes Cancelled", async () => {
  const order = makeOrder();
  await processWebhookBody(tap(order, "cancel"));
  assert.equal(order.fulfillmentStatus, "Cancelled");
});

test("tap from a different phone number is ignored", async () => {
  const order = makeOrder();
  await processWebhookBody(tap(order, "cancel", "923009999999"));
  assert.equal(order.fulfillmentStatus, "Pending");
  assert.equal(calls.length, 0);
});

test("shipped order cannot be cancelled by button", async () => {
  const order = makeOrder("Shipped");
  await processWebhookBody(tap(order, "cancel"));
  assert.equal(order.fulfillmentStatus, "Shipped");
  assert.match(calls[0].body.text.body, /Shipped/);
});

test("webhook verification handshake + signature check", () => {
  const res = () => ({ code: 0, out: null, status(c) { this.code = c; return this; }, send(b) { this.out = b; return this; }, sendStatus(c) { this.code = c; return this; } });
  let r = res();
  verifyWebhook({ query: { "hub.mode": "subscribe", "hub.verify_token": "verify-me", "hub.challenge": "777" } }, r);
  assert.equal(r.code, 200); assert.equal(r.out, "777");
  r = res();
  verifyWebhook({ query: { "hub.mode": "subscribe", "hub.verify_token": "nope", "hub.challenge": "1" } }, r);
  assert.equal(r.code, 403);

  const raw = Buffer.from(JSON.stringify({ entry: [] }));
  const sig = "sha256=" + crypto.createHmac("sha256", "app-secret").update(raw).digest("hex");
  r = res();
  receiveWebhook({ rawBody: raw, body: { entry: [] }, get: () => sig }, r);
  assert.equal(r.code, 200);
  r = res();
  receiveWebhook({ rawBody: raw, body: { entry: [] }, get: () => "sha256=bad" }, r);
  assert.equal(r.code, 403);
});
