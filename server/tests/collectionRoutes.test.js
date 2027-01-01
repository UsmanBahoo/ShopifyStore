const { after, test } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const Collection = require("../model/Collection");
const collectionRoutes = require("../routes/collectionRoutes");

const originalFindById = Collection.findById;

after(() => {
  Collection.findById = originalFindById;
});

test("GET /api/collections/all rejects the Shopify storefront path as a collection id", async () => {
  Collection.findById = () => {
    assert.fail("Malformed ids must not be queried");
  };

  const app = express();
  app.use("/api/collections", collectionRoutes);
  const server = app.listen(0);

  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/collections/all`);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { message: "Invalid collection id" });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
