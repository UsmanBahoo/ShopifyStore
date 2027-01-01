const { test } = require("node:test");
const assert = require("node:assert/strict");
const Store = require("../model/Store");
const {
  generateCollaboratorRequestCode,
  revokeCollaboratorRequestCode,
} = require("../controllers/storeController");

function createResponse() {
  return {
    statusCode: 200,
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

function createStore(owner = "507f1f77bcf86cd799439011") {
  return {
    owner,
    settings: {
      security: {
        collaboratorRequestCode: "",
        collaboratorCodeGeneratedAt: null,
      },
    },
    set(path, value) {
      const field = path.split(".").pop();
      this.settings.security[field] = value;
    },
    async save() {
      this.saved = true;
    },
  };
}

test("collaborator request code generation stores an eight-digit code for the owner", async () => {
  const ownerId = "507f1f77bcf86cd799439011";
  const store = createStore(ownerId);
  const response = createResponse();

  await generateCollaboratorRequestCode(
    { store, user: { _id: ownerId } },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.match(response.body.collaboratorRequestCode, /^\d{8}$/);
  assert.equal(
    store.settings.security.collaboratorRequestCode,
    response.body.collaboratorRequestCode,
  );
  assert.ok(store.settings.security.collaboratorCodeGeneratedAt instanceof Date);
  assert.equal(response.body.generatedAt, store.settings.security.collaboratorCodeGeneratedAt);
  assert.equal(store.saved, true);
});

test("collaborator request code revocation clears the saved code for the owner", async () => {
  const ownerId = "507f1f77bcf86cd799439011";
  const store = createStore(ownerId);
  store.settings.security.collaboratorRequestCode = "12345678";
  store.settings.security.collaboratorCodeGeneratedAt = new Date();
  const response = createResponse();

  await revokeCollaboratorRequestCode(
    { store, user: { _id: ownerId } },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.security.collaboratorRequestCode, "");
  assert.equal(store.settings.security.collaboratorCodeGeneratedAt, null);
  assert.equal(response.body.collaboratorRequestCode, "");
  assert.equal(store.saved, true);
});

test("non-owners cannot generate or revoke collaborator request codes", async () => {
  const store = createStore("507f1f77bcf86cd799439011");
  let saveCalls = 0;
  store.save = async () => {
    saveCalls += 1;
  };
  const generateResponse = createResponse();
  await generateCollaboratorRequestCode(
    { store, user: { _id: "507f1f77bcf86cd799439012" } },
    generateResponse,
  );
  const revokeResponse = createResponse();
  await revokeCollaboratorRequestCode(
    { store, user: { _id: "507f1f77bcf86cd799439012" } },
    revokeResponse,
  );

  assert.equal(generateResponse.statusCode, 403);
  assert.equal(revokeResponse.statusCode, 403);
  assert.equal(saveCalls, 0);
});

test("stores default to no active collaborator request code", () => {
  const store = new Store({
    owner: "507f1f77bcf86cd799439011",
    name: "Test Store",
    handle: "test-store",
  });

  assert.equal(store.settings.security.collaboratorRequestCode, "");
  assert.equal(store.settings.security.collaboratorCodeGeneratedAt, null);
});
