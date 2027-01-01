const { test } = require("node:test");
const assert = require("node:assert/strict");
const Store = require("../model/Store");

test("stores default to the Basic development plan", () => {
  const store = new Store({
    owner: "507f1f77bcf86cd799439011",
    name: "Test Store",
    handle: "test-store",
  });

  assert.deepEqual(store.plan.toObject(), {
    name: "Basic",
    status: "development",
  });
});
