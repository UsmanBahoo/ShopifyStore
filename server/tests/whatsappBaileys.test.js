const { afterEach, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

process.env.NODE_ENV = "test";
process.env.WHATSAPP_CUSTOMER_MODE = "baileys";
process.env.DISABLE_CUSTOMER_EMAIL = "true";
delete process.env.GMAIL_APP_PASSWORD;

const Order = require("../model/Order");
const bay = require("../services/whatsappBaileysService");
const { sendCustomerWhatsApp } = require("../services/notificationService");

const origFind = Order.find;
afterEach(() => { Order.find = origFind; });

let sent;
beforeEach(() => {
  sent = [];
  bay._setSocket({
    onWhatsApp: async (p) => (p === "923009999999" ? [{ exists: false }] : [{ exists: true, jid: `${p}@s.whatsapp.net` }]),
    presenceSubscribe: async () => {},
    sendPresenceUpdate: async () => {},
    sendMessage: async (to, content) => { sent.push({ to, text: content.text }); },
  });
});

function makeOrder(status = "Pending", phone = "0300-1234567") {
  return {
    _id: String(new mongoose.Types.ObjectId()), fulfillmentStatus: status, totalAmount: 2200, shippingAmount: 200,
    currency: "PKR", paymentMethod: "Cash on Delivery",
    customer: { name: "Ali", phone, email: "ali@example.com", location: "Lahore" },
    items: [{ product: { title: "Shampoo" }, quantity: 2, price: 1000, variantOption: "" }],
    async save() { this.saved = true; },
  };
}
const mockFind = (orders) => {
  Order.find = () => ({ sort() { return this; }, limit() { return this; }, populate: async () => orders });
};
const incoming = (body, jid = "923001234567@s.whatsapp.net", extra = {}) => ({
  key: { remoteJid: jid, fromMe: false, ...extra },
  message: { conversation: body },
});

test("order -> Baileys sends the text from your number to the customer", async () => {
  assert.equal(await sendCustomerWhatsApp(makeOrder()), true);
  assert.equal(sent[0].to, "923001234567@s.whatsapp.net");
  assert.match(sent[0].text, /Shampoo/);
  assert.match(sent[0].text, /\*1\*/);
  assert.match(sent[0].text, /Rs 2,200/);
});

test("number not on WhatsApp is skipped without crashing", async () => {
  assert.equal(await sendCustomerWhatsApp(makeOrder("Pending", "03009999999")), false);
  assert.equal(sent.length, 0);
});

test("customer replies 1 -> Confirmed, replies 2 / no -> Cancelled", async () => {
  let order = makeOrder(); mockFind([order]);
  await bay.onMessage(incoming("1"));
  assert.equal(order.fulfillmentStatus, "Confirmed");
  assert.match(sent.at(-1).text, /confirm/);

  for (const word of ["2", "No", "cancel"]) {
    order = makeOrder(); mockFind([order]);
    await bay.onMessage(incoming(word));
    assert.equal(order.fulfillmentStatus, "Cancelled", word);
  }
});

test("reply from a hidden @lid chat is matched through the phone JID", async () => {
  const order = makeOrder(); mockFind([order]);
  await bay.onMessage(incoming("1", "1234567890@lid", { remoteJidAlt: "923001234567@s.whatsapp.net" }));
  assert.equal(order.fulfillmentStatus, "Confirmed");
  assert.equal(sent.at(-1).to, "1234567890@lid");
});

test("normal chat, unknown number, groups and own messages are ignored", async () => {
  const order = makeOrder(); mockFind([order]);
  await bay.onMessage(incoming("kya delivery kal hogi?"));
  await bay.onMessage(incoming("1", "923451112222@s.whatsapp.net"));
  await bay.onMessage(incoming("1", "123@g.us"));
  await bay.onMessage({ ...incoming("1"), key: { remoteJid: "923001234567@s.whatsapp.net", fromMe: true } });
  assert.equal(order.fulfillmentStatus, "Pending");
  assert.equal(sent.length, 0);
});

test("number lookup error does not stop the message (sent straight to the number)", async () => {
  bay._setSocket({
    onWhatsApp: async () => { throw new Error("timeout"); },
    presenceSubscribe: async () => {}, sendPresenceUpdate: async () => {},
    sendMessage: async (to, content) => { sent.push({ to, text: content.text }); },
  });
  assert.equal(await sendCustomerWhatsApp(makeOrder()), true);
  assert.equal(sent[0].to, "923001234567@s.whatsapp.net");
});

test("a failed send is retried once", async () => {
  let n = 0;
  bay._setSocket({
    onWhatsApp: async (p) => [{ exists: true, jid: `${p}@s.whatsapp.net` }],
    presenceSubscribe: async () => {}, sendPresenceUpdate: async () => {},
    sendMessage: async (to, content) => { if (n++ === 0) throw new Error("socket hiccup"); sent.push({ to, text: content.text }); },
  });
  assert.equal(await sendCustomerWhatsApp(makeOrder()), true);
  assert.equal(sent.length, 1);
});

test("bad-request from a resolved LID retries using the customer's phone JID", async () => {
  const recipients = [];
  bay._setSocket({
    onWhatsApp: async () => [{ exists: true, jid: "123456789@lid" }],
    presenceSubscribe: async () => {}, sendPresenceUpdate: async () => {},
    sendMessage: async (to, content) => {
      recipients.push(to);
      if (to.endsWith("@lid")) throw new Error("bad-request");
      sent.push({ to, text: content.text });
    },
  });

  assert.equal(await sendCustomerWhatsApp(makeOrder()), true);
  assert.deepEqual(recipients, ["123456789@lid", "923001234567@s.whatsapp.net"]);
});

test("bad-request for the phone JID is not blindly retried", async () => {
  let attempts = 0;
  bay._setSocket({
    onWhatsApp: async (phone) => [{ exists: true, jid: `${phone}@s.whatsapp.net` }],
    presenceSubscribe: async () => {}, sendPresenceUpdate: async () => {},
    sendMessage: async () => { attempts += 1; throw new Error("bad-request"); },
  });

  await assert.rejects(sendCustomerWhatsApp(makeOrder()), /bad-request/);
  assert.equal(attempts, 1);
});

test("not connected -> returns false (no crash)", async () => {
  bay._setSocket(null, false);
  assert.equal(await sendCustomerWhatsApp(makeOrder()), false);
});

test("phone numbers typed in different ways reach the right WhatsApp number", async () => {
  const { normalizePhone } = require("../services/notificationService");
  for (const raw of ["03001234567", "0300-1234567", "+92 300 1234567", "+92 0300 1234567", "0092 300 1234567", "3001234567", "923001234567"]) {
    assert.equal(normalizePhone(raw), "923001234567", raw);
  }
});
