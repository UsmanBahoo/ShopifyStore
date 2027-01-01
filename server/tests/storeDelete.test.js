const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const Store = require("../model/Store");
const BlogPost = require("../model/BlogPost");
const Collection = require("../model/Collection");
const Customer = require("../model/Customer");
const MetaField = require("../model/MetaField");
const Order = require("../model/Order");
const Product = require("../model/Product");
const Theme = require("../model/Theme");
const ThemeFile = require("../model/ThemeFile");
const ThemeVersion = require("../model/ThemeVersion");
const User = require("../model/User");
const { deleteStore } = require("../controllers/storeController");

const models = [
  Store,
  User,
  BlogPost,
  Collection,
  Customer,
  MetaField,
  Order,
  Product,
  Theme,
  ThemeFile,
  ThemeVersion,
];
const originalMethods = new Map(
  models.map((model) => [model, { ...model }]),
);

afterEach(() => {
  for (const [model, original] of originalMethods) {
    for (const key of Object.keys(model)) {
      if (typeof model[key] === "function" && !(key in original)) {
        delete model[key];
      }
    }
    for (const [key, value] of Object.entries(original)) {
      model[key] = value;
    }
  }
});

function createResponse() {
  return {
    statusCode: 200,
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

test("deleting a default store removes its records and promotes another owned store", async () => {
  const owner = "507f1f77bcf86cd799439011";
  const storeId = "507f1f77bcf86cd799439012";
  const replacementId = "507f1f77bcf86cd799439013";
  const themeId = "507f1f77bcf86cd799439014";
  const store = { _id: storeId, isDefault: true };
  const replacement = {
    _id: replacementId,
    isDefault: false,
    async save() {},
  };
  const removed = [];

  Store.findOne = async (filter) => {
    assert.equal(String(filter.owner), owner);
    if (filter._id === storeId) return store;
    return replacement;
  };
  Store.deleteOne = async (filter) => {
    assert.equal(String(filter.owner), owner);
    assert.equal(String(filter._id), storeId);
    return { deletedCount: 1 };
  };
  Theme.distinct = async (field, filter) => {
    assert.equal(field, "_id");
    assert.equal(String(filter.storeId), storeId);
    return [themeId];
  };
  for (const model of [BlogPost, Collection, Customer, MetaField, Order, Product, Theme, ThemeFile, ThemeVersion]) {
    model.deleteMany = async (filter) => removed.push([model.modelName, filter]);
  }

  const response = createResponse();
  await deleteStore({ params: { id: storeId }, user: { _id: owner } }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.activeStoreId, replacementId);
  assert.equal(replacement.isDefault, true);
  assert.equal(removed.length, 9);
  assert.ok(removed.some(([name, filter]) => name === "ThemeFile" && String(filter.theme.$in[0]) === themeId));
});

test("deleting the last store deletes the account", async () => {
  const storeId = "507f1f77bcf86cd799439012";
  Theme.distinct = async () => [];
  for (const model of [BlogPost, Collection, Customer, MetaField, Order, Product, Theme, ThemeFile, ThemeVersion]) {
    model.deleteMany = async () => ({ deletedCount: 0 });
  }
  let deleted = false;
  let accountDeleted = false;
  let lookupCount = 0;
  Store.findOne = async () => {
    lookupCount += 1;
    return lookupCount === 1 ? { _id: storeId, isDefault: true } : null;
  };
  Store.deleteOne = async () => {
    deleted = true;
    return { deletedCount: 1 };
  };
  Store.deleteMany = async () => ({ deletedCount: 0 });
  User.deleteOne = async (filter) => {
    assert.equal(String(filter._id), "507f1f77bcf86cd799439011");
    accountDeleted = true;
    return { deletedCount: 1 };
  };
  const response = createResponse();
  await deleteStore(
    {
      params: { id: storeId },
      user: {
        _id: "507f1f77bcf86cd799439011",
        name: "Test User",
        email: "test@example.com",
      },
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.activeStoreId, null);
  assert.equal(response.body.accountDeleted, true);
  assert.equal(deleted, true);
  assert.equal(accountDeleted, true);
});
