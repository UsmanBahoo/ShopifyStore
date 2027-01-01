const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Order = require("../model/Order");
const Customer = require("../model/Customer");
const Product = require("../model/Product");
const { createCheckoutOrder } = require("../controllers/orderController");

const originalMethods = new Map();

function replaceMethod(model, method, replacement) {
  const key = `${model.modelName}.${method}`;
  if (!originalMethods.has(key)) {
    originalMethods.set(key, { model, method, original: model[method] });
  }
  model[method] = replacement;
}

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

afterEach(() => {
  for (const { model, method, original } of originalMethods.values()) {
    model[method] = original;
  }
  originalMethods.clear();
});

test("checkout saves a normalized customer and an order priced from the database", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const customerId = new mongoose.Types.ObjectId();
  const orderId = new mongoose.Types.ObjectId();
  const productId = new mongoose.Types.ObjectId();
  const variantId = new mongoose.Types.ObjectId();
  const variant = { _id: variantId, option: "Rose", price: 250 };
  const product = {
    _id: productId,
    status: "Active",
    price: 100,
    variants: { id: (id) => (String(id) === String(variantId) ? variant : null) },
  };
  const customer = { _id: customerId };
  let savedOrder;
  let customerOrderUpdate;

  replaceMethod(Product, "findOne", async (filter) => {
    assert.equal(String(filter._id), String(productId));
    assert.equal(String(filter.storeId), String(storeId));
    return product;
  });
  replaceMethod(Customer, "findOneAndUpdate", async (filter, update) => {
    assert.equal(filter.email, "buyer@example.com");
    assert.equal(String(filter.storeId), String(storeId));
    assert.equal(update.$set.email, "buyer@example.com");
    return customer;
  });
  replaceMethod(Customer, "updateOne", async (...args) => {
    customerOrderUpdate = args;
  });
  replaceMethod(Order, "create", async (data) => {
    savedOrder = data;
    return { _id: orderId };
  });
  replaceMethod(Order, "findById", () => {
    const query = {
      populate() {
        return this;
      },
      then(resolve, reject) {
        return Promise.resolve({ ...savedOrder, _id: orderId, customer }).then(resolve, reject);
      },
    };
    return query;
  });

  const response = createResponse();
  await createCheckoutOrder(
    {
      store: { _id: storeId },
      body: {
        name: "Buyer Name",
        email: " BUYER@example.com ",
        phone: "555-0100",
        location: "Karachi, Pakistan",
        paymentMethod: "Cash on Delivery",
        items: [
          {
            product: String(productId),
            variantId: String(variantId),
            option: "untrusted client option",
            quantity: 2,
            price: 1,
          },
        ],
      },
    },
    response,
  );

  assert.equal(response.statusCode, 201);
  assert.equal(String(savedOrder.storeId), String(storeId));
  assert.equal(savedOrder.totalAmount, 700);
  assert.equal(savedOrder.shippingAmount, 200);
  assert.equal(savedOrder.currency, "PKR");
  assert.equal(savedOrder.paymentStatus, "Pending");
  assert.equal(savedOrder.items[0].price, 250);
  assert.equal(savedOrder.items[0].variantOption, "Rose");
  assert.deepEqual(customerOrderUpdate[1], {
    $addToSet: { orders: orderId },
  });
  assert.equal(response.body.order.customer._id, customerId);
});

test("checkout rejects invalid products before creating a customer", async () => {
  const storeId = new mongoose.Types.ObjectId();
  let customerCreated = false;
  replaceMethod(Product, "findOne", async (filter) => {
    assert.equal(String(filter.storeId), String(storeId));
    return null;
  });
  replaceMethod(Customer, "findOneAndUpdate", async () => {
    customerCreated = true;
  });

  const response = createResponse();
  await createCheckoutOrder(
    {
      store: { _id: storeId },
      body: {
        name: "Buyer Name",
        email: "buyer@example.com",
        items: [{ product: String(new mongoose.Types.ObjectId()), quantity: 1 }],
      },
    },
    response,
  );

  assert.equal(response.statusCode, 404);
  assert.equal(customerCreated, false);
});
