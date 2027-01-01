const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const Store = require("../model/Store");
const { createStore } = require("../services/storeService");

const originalExists = Store.exists;
const originalCreate = Store.create;
const originalIndexes = Store.collection.indexes;
const originalDropIndex = Store.collection.dropIndex;

afterEach(() => {
  Store.exists = originalExists;
  Store.create = originalCreate;
  Store.collection.indexes = originalIndexes;
  Store.collection.dropIndex = originalDropIndex;
});

test("legacy unique slug index is removed before a new store is created", async () => {
  let droppedIndex;
  Store.collection.indexes = async () => [{ name: "slug_1" }];
  Store.collection.dropIndex = async (name) => {
    droppedIndex = name;
  };
  Store.exists = async () => null;
  Store.create = async (store) => store;

  const created = await createStore(
    { _id: "507f1f77bcf86cd799439011" },
    "New store",
  );

  assert.equal(droppedIndex, "slug_1");
  assert.equal(created.name, "New store");
});

test("duplicate store names are rejected case-insensitively for the same owner", async () => {
  const ownerId = "507f1f77bcf86cd799439011";
  let filter;
  let createCalled = false;
  Store.exists = async (query) => {
    filter = query;
    return true;
  };
  Store.create = async () => {
    createCalled = true;
  };

  await assert.rejects(
    createStore({ _id: ownerId }, "  my store  "),
    { code: "STORE_NAME_CONFLICT" },
  );

  assert.deepEqual(filter, {
    owner: ownerId,
    name: { $regex: "^my store$", $options: "i" },
  });
  assert.equal(createCalled, false);
});
