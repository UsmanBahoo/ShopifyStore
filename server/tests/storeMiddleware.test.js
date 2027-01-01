const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const Store = require("../model/Store");
const storeService = require("../services/storeService");
const { resolveStore } = require("../middleware/storeMiddleware");

const originalFindOne = Store.findOne;
const originalEnsureDefaultStore = storeService.ensureDefaultStore;

afterEach(() => {
  Store.findOne = originalFindOne;
  storeService.ensureDefaultStore = originalEnsureDefaultStore;
});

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

test("selected store lookup is constrained to the authenticated owner", async () => {
  const ownerId = "507f1f77bcf86cd799439011";
  const requestedStoreId = "507f1f77bcf86cd799439012";
  let lookup;
  storeService.ensureDefaultStore = async () => ({ _id: "default-store" });
  Store.findOne = async (filter) => {
    lookup = filter;
    return null;
  };
  const req = {
    user: { _id: ownerId },
    query: {},
    get: (name) => (name === "x-store-id" ? requestedStoreId : undefined),
  };
  const response = createResponse();
  let proceeded = false;

  await resolveStore(req, response, () => {
    proceeded = true;
  });

  assert.deepEqual(lookup, { _id: requestedStoreId, owner: ownerId });
  assert.equal(response.statusCode, 404);
  assert.equal(response.body.message, "Store not found");
  assert.equal(proceeded, false);
});

test("store-provisioning requests are blocked until a new user creates a store", async () => {
  storeService.ensureDefaultStore = async () => null;
  const req = {
    user: { _id: "507f1f77bcf86cd799439011", storeSetupCompleted: false },
    query: {},
    get: () => undefined,
  };
  const response = createResponse();
  let proceeded = false;

  await resolveStore(req, response, () => {
    proceeded = true;
  });

  assert.equal(response.statusCode, 409);
  assert.equal(response.body.code, "STORE_SETUP_REQUIRED");
  assert.equal(proceeded, false);
});

test("onboarding can load without creating a store while setup is pending", async () => {
  storeService.ensureDefaultStore = async () => null;
  const req = {
    user: { _id: "507f1f77bcf86cd799439011", storeSetupCompleted: false },
    query: {},
    get: () => undefined,
  };
  const response = createResponse();
  let proceeded = false;

  await resolveStore(req, response, () => {
    proceeded = true;
  }, { allowMissing: true });

  assert.equal(proceeded, true);
  assert.equal(req.store, null);
});
