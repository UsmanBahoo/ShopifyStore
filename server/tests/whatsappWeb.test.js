const { afterEach, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

process.env.WHATSAPP_CUSTOMER_MODE = "web";
process.env.DISABLE_CUSTOMER_EMAIL = "true";
delete process.env.GMAIL_APP_PASSWORD;

const Order = require("../model/Order");
const web = require("../services/whatsappWebService");
const { sendCustomerWhatsApp, sendCustomerEmail } = require("../services/notificationService");

const origFind = Order.find;
afterEach(() => { Order.find = origFind; });

let sent;
beforeEach(() => {
  sent = [];
  web._setClient({
    getNumberId: async (p) => (p === "923009999999" ? null : { _serialized: `${p}@c.us` }),
    sendMessage: async (to, text) => { sent.push({ to, text }); },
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
const incoming = (body, number = "923001234567") => {
  const replies = [];
  return { replies, msg: { fromMe: false, from: `${number}@c.us`, body, getContact: async () => ({ number }), reply: async (t) => replies.push(t) } };
};

test("order -> WhatsApp text goes to the customer with 1 / 2 instructions", async () => {
  const order = makeOrder();
  assert.equal(await sendCustomerWhatsApp(order), true);
  assert.equal(sent[0].to, "923001234567@c.us");
  assert.match(sent[0].text, /Shampoo/);
  assert.match(sent[0].text, /\*1\*/);
  assert.match(sent[0].text, /\*2\*/);
  assert.match(sent[0].text, /Rs 2,200/);
});

test("number not on WhatsApp is skipped without crashing", async () => {
  assert.equal(await sendCustomerWhatsApp(makeOrder("Pending", "03009999999")), false);
  assert.equal(sent.length, 0);
});

test("customer replies 1 -> order Confirmed", async () => {
  const order = makeOrder(); mockFind([order]);
  const { msg, replies } = incoming("1");
  await web.handleIncomingMessage(msg);
  assert.equal(order.fulfillmentStatus, "Confirmed");
  assert.match(replies[0], /confirm/);
});

test("customer replies 2 / NO -> order Cancelled", async () => {
  for (const word of ["2", "No", "cancel"]) {
    const order = makeOrder(); mockFind([order]);
    const { msg } = incoming(word);
    await web.handleIncomingMessage(msg);
    assert.equal(order.fulfillmentStatus, "Cancelled", word);
  }
});

test("normal chat or a number with no pending order is ignored", async () => {
  const order = makeOrder(); mockFind([order]);
  let { msg, replies } = incoming("kya delivery kal hogi?");
  await web.handleIncomingMessage(msg);
  ({ msg, replies } = incoming("1", "923451112222"));
  await web.handleIncomingMessage(msg);
  assert.equal(order.fulfillmentStatus, "Pending");
  assert.equal(replies.length, 0);
});

test("group messages and own messages are ignored", async () => {
  const order = makeOrder(); mockFind([order]);
  await web.handleIncomingMessage({ fromMe: false, from: "123@g.us", body: "1", reply: async () => {} });
  await web.handleIncomingMessage({ fromMe: true, from: "923001234567@c.us", body: "1", reply: async () => {} });
  assert.equal(order.fulfillmentStatus, "Pending");
});

test("DISABLE_CUSTOMER_EMAIL=true stops the customer email", async () => {
  assert.equal(await sendCustomerEmail(makeOrder()), false);
});

test("parseReply understands common answers", () => {
  assert.equal(web.parseReply(" 1 "), "confirm");
  assert.equal(web.parseReply("Haan!"), "confirm");
  assert.equal(web.parseReply("NAHI"), "cancel");
  assert.equal(web.parseReply("hello"), null);
});
