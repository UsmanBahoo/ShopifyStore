const { test } = require("node:test");
const assert = require("node:assert/strict");
const Customer = require("../model/Customer");
const Theme = require("../model/Theme");

test("customer and theme unique indexes match their existing store-scoped indexes", () => {
  const expectedCustomerOptions = {
    unique: true,
    partialFilterExpression: { storeId: { $type: "objectId" } },
  };

  assert.deepEqual(
    Customer.schema.indexes().find(([keys]) =>
      Object.hasOwn(keys, "email"),
    )?.[1],
    expectedCustomerOptions,
  );
  assert.deepEqual(
    Theme.schema.indexes().find(([keys]) =>
      Object.hasOwn(keys, "slug"),
    )?.[1],
    { unique: true },
  );
});
