const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const SidebarResource = require("../model/SidebarResource");
const {
  listSidebarSections,
  listSidebarResources,
  getSidebarState,
  upsertSidebarState,
  createSidebarResource,
  deleteSidebarResource,
} = require("../controllers/sidebarController");

const originalFind = SidebarResource.find;
const originalFindOne = SidebarResource.findOne;
const originalFindOneAndUpdate = SidebarResource.findOneAndUpdate;
const originalCreate = SidebarResource.create;
const originalFindOneAndDelete = SidebarResource.findOneAndDelete;
const originalCountDocuments = SidebarResource.countDocuments;

afterEach(() => {
  SidebarResource.find = originalFind;
  SidebarResource.findOne = originalFindOne;
  SidebarResource.findOneAndUpdate = originalFindOneAndUpdate;
  SidebarResource.create = originalCreate;
  SidebarResource.findOneAndDelete = originalFindOneAndDelete;
  SidebarResource.countDocuments = originalCountDocuments;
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

test("sidebar sections expose the complete admin page manifest", async () => {
  const response = createResponse();
  await listSidebarSections({}, response);
  assert.equal(response.statusCode, 200);
  assert.ok(response.body.sections.includes("orders"));
  assert.ok(response.body.sections.includes("abandoned-checkouts"));
  assert.ok(response.body.sections.includes("theme-store"));
  assert.ok(response.body.sections.length >= 60);
});

test("sidebar resource list is store and section isolated", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const rows = [{ _id: new mongoose.Types.ObjectId(), name: "Supplier A" }];
  let filter;
  SidebarResource.countDocuments = async () => rows.length;
  SidebarResource.find = (value) => {
    filter = value;
    return {
      sort() { return this; },
      skip() { return this; },
      limit: async () => rows,
    };
  };

  const response = createResponse();
  await listSidebarResources(
    { store: { _id: storeId }, params: { section: "Suppliers" }, query: {} },
    response,
  );

  assert.deepEqual(filter, { storeId, section: "suppliers" });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.count, 1);
});

test("sidebar state upsert and get preserve per-store state", async () => {
  const storeId = new mongoose.Types.ObjectId();
  let upsertQuery;
  let upsertUpdate;
  const saved = { data: { theme: "dark", enabled: true } };

  SidebarResource.findOneAndUpdate = async (query, update) => {
    upsertQuery = query;
    upsertUpdate = update;
    return saved;
  };
  const response = createResponse();
  await upsertSidebarState(
    {
      store: { _id: storeId },
      params: { section: "Preferences" },
      body: { theme: "dark", enabled: true },
    },
    response,
  );

  assert.deepEqual(upsertQuery, { storeId, section: "preferences", name: "__state__" });
  assert.equal(upsertUpdate.$set.data.theme, "dark");
  assert.equal(response.statusCode, 200);

  SidebarResource.findOne = async () => saved;
  const getResponse = createResponse();
  await getSidebarState(
    { store: { _id: storeId }, params: { section: "Preferences" } },
    getResponse,
  );
  assert.deepEqual(getResponse.body.state, saved.data);
});

test("sidebar resources reject invalid sections and objects", async () => {
  const badSection = createResponse();
  await createSidebarResource(
    {
      store: { _id: new mongoose.Types.ObjectId() },
      params: { section: "bad section" },
      body: { name: "Test" },
    },
    badSection,
  );
  assert.equal(badSection.statusCode, 400);

  const badBody = createResponse();
  await createSidebarResource(
    {
      store: { _id: new mongoose.Types.ObjectId() },
      params: { section: "suppliers" },
      body: [],
    },
    badBody,
  );
  assert.equal(badBody.statusCode, 400);
});

test("sidebar resource delete is isolated by store, section, and id", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const id = new mongoose.Types.ObjectId();
  let deleteFilter;
  SidebarResource.findOneAndDelete = async (filter) => {
    deleteFilter = filter;
    return { _id: id };
  };

  const response = createResponse();
  await deleteSidebarResource(
    { store: { _id: storeId }, params: { section: "suppliers", id: String(id) } },
    response,
  );
  assert.equal(deleteFilter.storeId, storeId);
  assert.equal(deleteFilter.section, "suppliers");
  assert.equal(deleteFilter._id, String(id));
  assert.equal(response.statusCode, 200);
});
