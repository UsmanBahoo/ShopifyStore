const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const BillingInvoice = require("../model/BillingInvoice");
const { getBilling, patchBillingProfile } = require("../controllers/billingController");

const originalFind = BillingInvoice.find;
const originalCountDocuments = BillingInvoice.countDocuments;

afterEach(() => {
  BillingInvoice.find = originalFind;
  BillingInvoice.countDocuments = originalCountDocuments;
});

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

test("billing data only queries invoices for the active store", async () => {
  const storeId = "507f1f77bcf86cd799439012";
  const invoiceQuery = {
    sort(sort) {
      assert.deepEqual(sort, { issuedAt: -1, _id: -1 });
      return this;
    },
    lean: async () => [{ billNumber: "BILL-1" }],
  };
  BillingInvoice.find = (filter) => {
    assert.deepEqual(filter, { storeId });
    return invoiceQuery;
  };
  BillingInvoice.countDocuments = async (filter) => {
    assert.deepEqual(filter, { storeId });
    return 1;
  };
  const response = createResponse();

  await getBilling(
    {
      store: {
        _id: storeId,
        billing: {
          profile: { name: "Shop owner" },
          paymentMethod: {},
          upcomingBill: { amount: 0 },
        },
      },
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.totalCount, 1);
  assert.deepEqual(response.body.invoices, [{ billNumber: "BILL-1" }]);
});

test("billing profile updates are persisted and return the saved profile", async () => {
  const store = {
    billing: { profile: { name: "", email: "" } },
    set(path, value) {
      const [, section, field] = path.split(".");
      this.billing[section][field] = value;
    },
    async save() {
      this.saved = true;
    },
  };
  const response = createResponse();

  await patchBillingProfile(
    { body: { name: "  Shop Owner  ", email: "billing@example.com" }, store },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.billing.profile.name, "Shop Owner");
  assert.equal(store.billing.profile.email, "billing@example.com");
  assert.equal(store.saved, true);
  assert.deepEqual(response.body.profile, store.billing.profile);
});

test("billing profile rejects invalid email and unsupported fields", async () => {
  const store = {
    billing: { profile: { email: "" } },
    set() {
      assert.fail("Invalid billing data should not be written");
    },
    async save() {
      assert.fail("Invalid billing data should not be saved");
    },
  };

  const invalidEmailResponse = createResponse();
  await patchBillingProfile(
    { body: { email: "invalid" }, store },
    invalidEmailResponse,
  );
  assert.equal(invalidEmailResponse.statusCode, 400);

  const unsupportedFieldResponse = createResponse();
  await patchBillingProfile(
    { body: { paymentMethod: { last4: "1234" } }, store },
    unsupportedFieldResponse,
  );
  assert.equal(unsupportedFieldResponse.statusCode, 400);
});
