const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Collection = require("../model/Collection");
const { getCollections } = require("../controllers/collectionController");

const originalFind = Collection.find;
const originalCountDocuments = Collection.countDocuments;
const originalAggregate = Collection.aggregate;
const originalPopulate = Collection.populate;

afterEach(() => {
  Collection.find = originalFind;
  Collection.countDocuments = originalCountDocuments;
  Collection.aggregate = originalAggregate;
  Collection.populate = originalPopulate;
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

test("collection listing applies store-scoped search, status, sorting, and pagination", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const expectedCollections = [{ _id: new mongoose.Types.ObjectId() }];
  let filter;
  let sort;
  let skip;
  let limit;
  let countFilter;
  Collection.find = (query) => {
    filter = query;
    return {
      populate() {
        return this;
      },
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
        return expectedCollections;
      },
    };
  };
  Collection.countDocuments = async (query) => {
    countFilter = query;
    return 21;
  };

  const response = createResponse();
  await getCollections(
    {
      store: { _id: storeId },
      query: {
        search: "summer.*",
        status: "Active",
        sortBy: "title",
        page: "2",
        limit: "10",
      },
    },
    response,
  );

  assert.equal(filter.storeId, storeId);
  assert.deepEqual(countFilter, filter);
  assert.equal(filter.status, "Active");
  assert.deepEqual(filter.$or[0], { title: { $regex: "summer\\.\\*", $options: "i" } });
  assert.deepEqual(sort, { title: 1, _id: -1 });
  assert.equal(skip, 10);
  assert.equal(limit, 10);
  assert.deepEqual(response.body, {
    collections: expectedCollections,
    total: 21,
    page: 2,
    pages: 3,
  });
});

test("collection listing sorts by product count in the database", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const rows = [{ _id: new mongoose.Types.ObjectId(), productsCount: 4 }];
  let pipeline;
  let populated;
  Collection.aggregate = async (value) => {
    pipeline = value;
    return rows;
  };
  Collection.populate = async (documents) => {
    populated = documents;
    return documents;
  };
  Collection.countDocuments = async () => 1;

  const response = createResponse();
  await getCollections(
    {
      store: { _id: storeId },
      query: { sortBy: "products", page: "1", limit: "5" },
    },
    response,
  );

  assert.deepEqual(pipeline[0], { $match: { storeId } });
  assert.deepEqual(pipeline[1], {
    $addFields: { productsCount: { $size: { $ifNull: ["$products", []] } } },
  });
  assert.deepEqual(pipeline[2], { $sort: { productsCount: -1, _id: -1 } });
  assert.equal(populated, rows);
  assert.equal(response.body.collections[0].productsCount, 4);
});

test("collection listing keeps the legacy array response when no listing options are passed", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const rows = [{ _id: new mongoose.Types.ObjectId() }];
  Collection.find = (filter) => {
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
  await getCollections({ store: { _id: storeId }, query: {} }, response);

  assert.deepEqual(response.body, rows);
});
