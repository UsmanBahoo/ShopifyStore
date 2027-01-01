const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Product = require("../model/Product");
const { getProducts } = require("../controllers/productController");

const originalFind = Product.find;
const originalCountDocuments = Product.countDocuments;

afterEach(() => {
  Product.find = originalFind;
  Product.countDocuments = originalCountDocuments;
});

test("product list query is scoped to the selected store", async () => {
  const storeId = new mongoose.Types.ObjectId();
  let filter;
  Product.find = (query) => {
    filter = query;
    return {
      sort() {
        return this;
      },
      skip() {
        return this;
      },
      limit: async () => [],
    };
  };
  Product.countDocuments = async (query) => {
    assert.deepEqual(query, filter);
    return 0;
  };

  const response = {
    body: null,
    status() {
      return this;
    },
    json(body) {
      this.body = body;
    },
  };
  await getProducts({ store: { _id: storeId }, query: {} }, response);

  assert.deepEqual(filter, { storeId });
  assert.deepEqual(response.body.products, []);
});

test("product list applies store-scoped filters, sorting, and pagination", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const expectedProducts = [{ _id: new mongoose.Types.ObjectId() }];
  let filter;
  let sort;
  let skip;
  let limit;
  Product.find = (query) => {
    filter = query;
    return {
      sort(value) {
        sort = value;
        return this;
      },
      skip(value) {
        skip = value;
        return this;
      },
      limit: async (value) => {
        limit = value;
        return expectedProducts;
      },
    };
  };
  Product.countDocuments = async (query) => {
    assert.deepEqual(query, filter);
    return 3;
  };

  const response = {
    body: null,
    status() {
      return this;
    },
    json(body) {
      this.body = body;
    },
  };
  await getProducts(
    {
      store: { _id: storeId },
      query: {
        search: "lipstick.*",
        status: "Active",
        hideArchived: "true",
        sortBy: "name",
        page: "2",
        limit: "2",
      },
    },
    response,
  );

  assert.equal(filter.storeId, storeId);
  assert.equal(filter.status, "Active");
  assert.deepEqual(filter.$and, [{ status: { $ne: "Archived" } }]);
  assert.deepEqual(filter.$or[0], { title: { $regex: "lipstick\\.\\*", $options: "i" } });
  assert.deepEqual(sort, { title: 1, _id: -1 });
  assert.equal(skip, 2);
  assert.equal(limit, 2);
  assert.deepEqual(response.body, {
    products: expectedProducts,
    total: 3,
    page: 2,
    pages: 2,
  });
});

test("product list honors the requested sort order", async () => {
  let sort;
  Product.find = () => ({
    sort(value) {
      sort = value;
      return this;
    },
    skip() {
      return this;
    },
    limit: async () => [],
  });
  Product.countDocuments = async () => 0;

  const response = {
    status() {
      return this;
    },
    json() {},
  };
  await getProducts(
    {
      store: { _id: new mongoose.Types.ObjectId() },
      query: { sortBy: "name", sortOrder: "desc" },
    },
    response,
  );

  assert.deepEqual(sort, { title: -1, _id: -1 });
});

test("product list rejects an unsupported sort order", async () => {
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
    },
  };

  await getProducts(
    {
      store: { _id: new mongoose.Types.ObjectId() },
      query: { sortOrder: "sideways" },
    },
    response,
  );

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "sortOrder must be asc or desc");
});

test("product list rejects invalid pagination parameters", async () => {
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
    },
  };

  await getProducts(
    { store: { _id: new mongoose.Types.ObjectId() }, query: { page: "0" } },
    response,
  );

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Page must be a positive integer");
});
