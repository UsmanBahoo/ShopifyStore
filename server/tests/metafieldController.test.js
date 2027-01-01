const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Metafield = require("../model/MetaField");
const { createMetafield } = require("../controllers/metafield");

const originalFindOne = Metafield.findOne;
const originalCreate = Metafield.create;

afterEach(() => {
  Metafield.findOne = originalFindOne;
  Metafield.create = originalCreate;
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

test("create metaobject definition stores normalized fields and options for its store", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const payload = {
    name: " Product bundle ",
    type: "product_bundle",
    description: " Bundle details ",
    fields: [{
      key: "bundle_items",
      label: "Bundle items",
      type: "Product",
      isList: true,
      required: true,
      description: " Products included ",
      ignored: "not persisted",
    }],
    options: {
      activeDraft: false,
      storefront: true,
      unknownOption: true,
    },
    filterFields: ["bundle_items"],
    storeId: new mongoose.Types.ObjectId(),
  };

  Metafield.findOne = async (filter) => {
    assert.deepEqual(filter, { storeId, type: "product_bundle" });
    return null;
  };
  Metafield.create = async (document) => document;

  const response = createResponse();
  await createMetafield({ body: payload, store: { _id: storeId } }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.name, "Product bundle");
  assert.equal(response.body.description, "Bundle details");
  assert.equal(String(response.body.storeId), String(storeId));
  assert.deepEqual(response.body.fields, [{
    key: "bundle_items",
    label: "Bundle items",
    type: "Product",
    isList: true,
    required: true,
    description: "Products included",
  }]);
  assert.deepEqual(response.body.options, { activeDraft: false, storefront: true });
  assert.deepEqual(response.body.filterFields, ["bundle_items"]);
});

test("create metaobject definition rejects incomplete or duplicate fields", async () => {
  Metafield.findOne = async () => {
    assert.fail("Invalid fields must be rejected before checking duplicates");
  };
  Metafield.create = async () => {
    assert.fail("Invalid fields must not be persisted");
  };

  const response = createResponse();
  await createMetafield({
    body: {
      name: "Bundle",
      type: "bundle",
      fields: [
        { key: "name", label: "Name", type: "Single line text" },
        { key: "name", label: "Other", type: "Single line text" },
      ],
    },
    store: { _id: new mongoose.Types.ObjectId() },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /unique key/);
});
