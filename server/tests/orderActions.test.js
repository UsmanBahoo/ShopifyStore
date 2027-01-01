const { afterEach, beforeEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "test-secret";
process.env.PUBLIC_BASE_URL = "https://shop.example.com";
delete process.env.GMAIL_APP_PASSWORD; // no real emails in tests

const Order = require("../model/Order");
const { respondToOrder } = require("../controllers/orderController");
const { signOrderAction } = require("../services/notificationService");

const originals = new Map();
function replaceMethod(model, method, fn) {
  const key = `${model.modelName}.${method}`;
  if (!originals.has(key)) originals.set(key, { model, method, original: model[method] });
  model[method] = fn;
}
afterEach(() => {
  for (const { model, method, original } of originals.values()) model[method] = original;
  originals.clear();
});

function res() {
  return {
    statusCode: 200, html: "",
    status(c) { this.statusCode = c; return this; },
    type() { return this; },
    send(b) { this.html = b; return this; },
  };
}

let id, order, saved;
beforeEach(() => {
  id = String(new mongoose.Types.ObjectId());
  saved = 0;
  order = {
    _id: id, fulfillmentStatus: "Pending", totalAmount: 2200,
    customer: { name: "Ali", email: "ali@example.com" },
    async save() { saved++; },
  };
  replaceMethod(Order, "findById", () => ({
    populate() { return { populate: async () => order }; },
  }));
});

test("GET shows a button page but does NOT change the order", async () => {
  const r = res();
  await respondToOrder({ method: "GET", params: { id }, query: { do: "confirm", sig: signOrderAction(id, "confirm") }, body: {}, originalUrl: `/api/order/${id}/respond` }, r);
  assert.equal(r.statusCode, 200);
  assert.match(r.html, /<form method="POST"/);
  assert.equal(order.fulfillmentStatus, "Pending");
  assert.equal(saved, 0);
});

test("POST with valid signature confirms the order", async () => {
  const r = res();
  await respondToOrder({ method: "POST", params: { id }, query: {}, body: { do: "confirm", sig: signOrderAction(id, "confirm") }, originalUrl: `/api/order/${id}/respond` }, r);
  assert.equal(order.fulfillmentStatus, "Confirmed");
  assert.equal(saved, 1);
  assert.match(r.html, /Confirmed/);
});

test("POST with valid signature cancels the order", async () => {
  const r = res();
  await respondToOrder({ method: "POST", params: { id }, query: {}, body: { do: "cancel", sig: signOrderAction(id, "cancel") }, originalUrl: "" }, r);
  assert.equal(order.fulfillmentStatus, "Cancelled");
});

test("wrong or swapped signature is rejected", async () => {
  let r = res();
  await respondToOrder({ method: "POST", params: { id }, query: {}, body: { do: "cancel", sig: "deadbeef" }, originalUrl: "" }, r);
  assert.equal(r.statusCode, 403);
  r = res(); // confirm-signature reused for cancel
  await respondToOrder({ method: "POST", params: { id }, query: {}, body: { do: "cancel", sig: signOrderAction(id, "confirm") }, originalUrl: "" }, r);
  assert.equal(r.statusCode, 403);
  assert.equal(order.fulfillmentStatus, "Pending");
});

test("shipped order cannot be cancelled; cancelled order cannot be confirmed", async () => {
  order.fulfillmentStatus = "Shipped";
  let r = res();
  await respondToOrder({ method: "POST", params: { id }, query: {}, body: { do: "cancel", sig: signOrderAction(id, "cancel") }, originalUrl: "" }, r);
  assert.equal(r.statusCode, 409);
  assert.equal(order.fulfillmentStatus, "Shipped");

  order.fulfillmentStatus = "Cancelled";
  r = res();
  await respondToOrder({ method: "POST", params: { id }, query: {}, body: { do: "confirm", sig: signOrderAction(id, "confirm") }, originalUrl: "" }, r);
  assert.equal(r.statusCode, 409);
});
