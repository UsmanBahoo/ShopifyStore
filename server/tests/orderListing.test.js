const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Order = require("../model/Order");
const Customer = require("../model/Customer");
const Product = require("../model/Product");
const { getOrders } = require("../controllers/orderController");

const originalFind = Order.find;
const originalCountDocuments = Order.countDocuments;
const originalAggregate = Order.aggregate;
const originalCustomerDistinct = Customer.distinct;
const originalProductDistinct = Product.distinct;
const originalPopulate = Order.populate;

afterEach(() => {
  Order.find = originalFind;
  Order.countDocuments = originalCountDocuments;
  Order.aggregate = originalAggregate;
  Customer.distinct = originalCustomerDistinct;
  Product.distinct = originalProductDistinct;
  Order.populate = originalPopulate;
});

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("order listing searches related records and applies view pagination", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const customerId = new mongoose.Types.ObjectId();
  const productId = new mongoose.Types.ObjectId();
  const rows = [{ _id: new mongoose.Types.ObjectId() }];
  let filter;
  let skip;
  let limit;
  let countFilter;

  Customer.distinct = async (field, query) => {
    assert.equal(field, "_id");
    assert.equal(query.storeId, storeId);
    return [customerId];
  };
  Product.distinct = async (field, query) => {
    assert.equal(field, "_id");
    assert.equal(query.storeId, storeId);
    return [productId];
  };
  Order.countDocuments = async (query) => {
    countFilter = query;
    return 31;
  };
  Order.find = (query) => {
    filter = query;
    return {
      populate() {
        return this;
      },
      sort(value) {
        assert.deepEqual(value, { date: -1, createdAt: -1, _id: -1 });
        return this;
      },
      skip(value) {
        skip = value;
        return this;
      },
      limit: async (value) => {
        limit = value;
        return rows;
      },
    };
  };
  Order.aggregate = async (pipeline) => {
    assert.equal(pipeline[0].$match.storeId, storeId);
    return [{ orders: 2, items: 5, fulfilled: 1, delivered: 1 }];
  };

  const response = createResponse();
  await getOrders(
    {
      store: { _id: storeId },
      query: {
        search: "customer.*",
        view: "Unpaid",
        page: "2",
        limit: "10",
        timezoneOffsetMinutes: "-300",
      },
    },
    response,
  );

  assert.equal(filter.storeId, storeId);
  assert.deepEqual(filter.paymentStatus, { $in: ["Pending", null] });
  assert.deepEqual(filter.archived, { $ne: true });
  assert.equal(filter.$or[0].orderNumber.$regex, "customer\\.\\*");
  assert.deepEqual(filter.$or.at(-2), { customer: { $in: [customerId] } });
  assert.deepEqual(filter.$or.at(-1), { "items.product": { $in: [productId] } });
  assert.deepEqual(countFilter, filter);
  assert.equal(skip, 10);
  assert.equal(limit, 10);
  assert.deepEqual(response.body, {
    count: 31,
    total: 31,
    page: 2,
    pages: 4,
    summary: { orders: 2, items: 5, fulfilled: 1, delivered: 1 },
    orders: rows,
  });
});

test("unfiltered order listing preserves its existing response shape", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const rows = [{ _id: new mongoose.Types.ObjectId() }];
  Order.find = (filter) => {
    assert.deepEqual(filter, { storeId });
    return {
      populate() {
        return this;
      },
      sort: async (value) => {
        assert.deepEqual(value, { createdAt: -1 });
        return rows;
      },
    };
  };

  const response = createResponse();
  await getOrders({ store: { _id: storeId }, query: {} }, response);

  assert.deepEqual(response.body, { count: 1, orders: rows });
});

test("order listing rejects invalid pagination parameters", async () => {
  const response = createResponse();
  await getOrders(
    {
      store: { _id: new mongoose.Types.ObjectId() },
      query: { page: "0" },
    },
    response,
  );

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Page must be a positive integer");
});

test("order listing rejects invalid sort and hideArchived parameters", async () => {
  const badSort = createResponse();
  await getOrders(
    {
      store: { _id: new mongoose.Types.ObjectId() },
      query: { sortBy: "unknown" },
    },
    badSort,
  );
  assert.equal(badSort.statusCode, 400);
  assert.equal(badSort.body.message, "Invalid order sort");

  const badArchive = createResponse();
  await getOrders(
    {
      store: { _id: new mongoose.Types.ObjectId() },
      query: { hideArchived: "yes" },
    },
    badArchive,
  );
  assert.equal(badArchive.statusCode, 400);
  assert.equal(badArchive.body.message, "Invalid hideArchived value");
});

test("order listing applies customer sorting and hideArchived false", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const rows = [{ _id: new mongoose.Types.ObjectId(), customer: { name: "Aamna" } }];
  let filter;
  let pipeline;

  Order.countDocuments = async (query) => {
    filter = query;
    return 1;
  };
  Order.aggregate = async (value) => {
    if (value.some((stage) => stage.$lookup?.from === "customers")) {
      pipeline = value;
      return rows;
    }
    return [];
  };
  Order.populate = async (documents) => documents;

  const response = createResponse();
  await getOrders(
    {
      store: { _id: storeId },
      query: {
        sortBy: "customer",
        sortOrder: "asc",
        hideArchived: "false",
        page: "1",
        limit: "50",
        timezoneOffsetMinutes: "0",
      },
    },
    response,
  );

  assert.equal(filter.storeId, storeId);
  assert.equal(filter.archived, undefined);
  assert.deepEqual(pipeline[0], { $match: filter });
  assert.equal(pipeline.at(-2).$skip, 0);
  assert.equal(pipeline.at(-1).$limit, 50);
  assert.deepEqual(pipeline.find((stage) => stage.$sort)?.$sort, {
    "customer.name": 1,
    createdAt: -1,
    _id: 1,
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.orders, rows);
});
