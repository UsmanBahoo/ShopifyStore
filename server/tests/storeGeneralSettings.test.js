const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const Store = require("../model/Store");
const { patchGeneralSettings } = require("../controllers/storeController");

const originalExists = Store.exists;

afterEach(() => {
  Store.exists = originalExists;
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

function createStore() {
  const store = {
    _id: "507f1f77bcf86cd799439012",
    handle: "old-store",
    name: "Old Store",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    settings: {
      customerAccountMenu: {
        name: "Customer account main menu",
        items: [
          { id: "orders", label: "Orders", link: "" },
          { id: "profile", label: "Profile", link: "" },
        ],
      },
      customerAccounts: {
        signInLinks: true,
        selfServeReturns: false,
        storeCredit: true,
        lastSavedAt: null,
      },
      customerPrivacy: {
        networkIntelligenceEnabled: true,
        checkoutMarketingEnabled: true,
        marketingDoubleOptInEnabled: false,
        lastSavedAt: null,
      },
      customerEvents: {
        pixels: [
          {
            id: "meta",
            name: "Facebook & Instagram",
            provider: "meta",
            pixelId: "",
            webEnabled: true,
            serverEnabled: true,
            dataSharing: "optimized",
            active: true,
          },
        ],
      },
      domains: {
        customDomains: [],
        lastSavedAt: null,
      },
      languages: {
        locales: [{ code: "en" }],
        lastSavedAt: null,
      },
      locations: {
        entries: [
          {
            id: "main",
            name: "Gulberg III",
            address: "Gulberg III",
            city: "Lahore",
            country: "Pakistan",
            active: true,
          },
        ],
        lastSavedAt: null,
      },
      notifications: {
        senderEmail: "",
        customerNotificationsEnabled: true,
        staffNotificationsEnabled: true,
        fulfillmentNotificationsEnabled: false,
        lastSavedAt: null,
      },
      payments: {
        captureMethod: "automatic",
        manualMethods: [],
        giftCardExpirationDays: 0,
        appleWalletPassesEnabled: false,
        lastSavedAt: null,
      },
      policies: {
        written: {
          returnRefund: "",
          privacy: "",
          terms: "",
          shipping: "",
          contact: "",
          legalNotice: "",
        },
        defaultRules: "",
        additionalRules: [],
        lastSavedAt: null,
      },
      roles: { customRoles: [], lastSavedAt: null },
      salesChannels: {
        entries: [
          { id: "online-store", listed: true },
          { id: "google-youtube", listed: true },
          { id: "facebook-instagram", listed: true },
          { id: "point-of-sale", listed: true },
        ],
        lastSavedAt: null,
      },
      taxesAndDuties: {
        regions: [],
        includeTaxInPrice: false,
        chargeTaxOnShipping: false,
        chargeVatOnDigitalGoods: false,
        dutiesAtCheckout: false,
        lastSavedAt: null,
      },
      businessDetails: { name: "", country: "Pakistan", type: "" },
      contact: { email: "", phone: "" },
      address: {
        company: "",
        country: "Pakistan",
        address: "",
        apartment: "",
        city: "",
        province: "",
        postal: "",
      },
      defaults: {
        currency: "Pakistani Rupee (PKR Rs)",
        currencyFormat: "symbol_before",
        backupRegion: "Pakistan",
        unitSystem: "Metric system",
        weightUnit: "Kilogram (kg)",
        timeZone: "(GMT+05:00) Islamabad, Karachi",
      },
      checkout: {
        contactMethod: "email",
        showShopTracking: true,
        requireSignIn: false,
        customerInformation: {
          fullName: "last_name_only",
          companyName: "omit",
          addressLine2: "optional",
          shippingAddressPhone: "required",
        },
        marketingOptIn: {
          email: "checkout_and_signin",
          sms: "none",
          whatsapp: "none",
          preselectRegions: ["all"],
        },
        tippingEnabled: false,
        language: "English",
        addressCollection: "shipping_and_billing",
        addToCartLimit: true,
        lastSavedAt: null,
      },
      orderIdFormat: { prefix: "#", suffix: "" },
      orderProcessing: { fulfill: "all", notify: false, fraud: false, archive: true },
      toObject() {
        return {
          customerAccountMenu: this.customerAccountMenu,
          customerAccounts: this.customerAccounts,
          customerPrivacy: this.customerPrivacy,
          customerEvents: this.customerEvents,
          domains: this.domains,
          languages: this.languages,
          locations: this.locations,
          notifications: this.notifications,
          payments: this.payments,
          policies: this.policies,
          roles: this.roles,
          salesChannels: this.salesChannels,
          taxesAndDuties: this.taxesAndDuties,
          businessDetails: this.businessDetails,
          contact: this.contact,
          address: this.address,
          defaults: this.defaults,
          checkout: this.checkout,
          orderIdFormat: this.orderIdFormat,
          orderProcessing: this.orderProcessing,
        };
      },
    },
    set(path, value) {
      const [root, ...parts] = path.split(".");
      let target = this[root];
      for (const part of parts.slice(0, -1)) target = target[part];
      target[parts.at(-1)] = value;
    },
    async save() {
      this.saved = true;
    },
  };
  return store;
}

test("general settings save the store name, login email fallback, phone, and location", async () => {
  const store = createStore();
  const response = createResponse();
  Store.exists = async () => null;

  await patchGeneralSettings(
    {
      body: {
        storeName: "  My New Shop  ",
        contact: { phone: "03001234567" },
        address: { address: "Main Road", city: "Lahore", postal: "54000" },
      },
      store,
      user: { email: "login@example.com", name: "Store Owner" },
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.name, "My New Shop");
  assert.equal(store.settings.contact.phone, "03001234567");
  assert.equal(store.settings.address.address, "Main Road");
  assert.equal(store.settings.address.city, "Lahore");
  assert.equal(response.body.contact.email, "login@example.com");
  assert.equal(store.saved, true);
});

test("store contact details persist the explicit store email and phone", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        contact: {
          email: "  support@example.com  ",
          phone: " 03001234567 ",
        },
      },
      store,
      user: { email: "login@example.com" },
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.contact.email, "support@example.com");
  assert.equal(store.settings.contact.phone, "03001234567");
  assert.equal(response.body.contact.email, "support@example.com");
  assert.equal(store.saved, true);
});

test("store defaults persist validated currency, formatting, region, units, and time zone", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        defaults: {
          currency: "United States Dollar (USD $)",
          currencyFormat: "symbol_after",
          backupRegion: "United States",
          unitSystem: "Imperial system",
          weightUnit: "Pound (lb)",
          timeZone: "(GMT-05:00) Eastern Time",
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.defaults, {
    currency: "United States Dollar (USD $)",
    currencyFormat: "symbol_after",
    backupRegion: "United States",
    unitSystem: "Imperial system",
    weightUnit: "Pound (lb)",
    timeZone: "(GMT-05:00) Eastern Time",
  });
  assert.deepEqual(response.body.defaults, store.settings.defaults);
  assert.equal(store.saved, true);
});

test("store defaults reject invalid enums, unknown fields, and empty updates", async () => {
  const invalidUpdates = [
    { currencyFormat: "symbol_middle" },
    { unitSystem: "Intergalactic" },
    { weightUnit: "Stone" },
    { regionCode: "US" },
    {},
  ];

  for (const defaults of invalidUpdates) {
    const store = createStore();
    const response = createResponse();
    await patchGeneralSettings({ body: { defaults }, store, user: {} }, response);
    assert.equal(response.statusCode, 400, JSON.stringify(defaults));
    assert.equal(store.saved, undefined, JSON.stringify(defaults));
  }
});

test("general settings persist business name, country, and type", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        businessDetails: {
          name: "  Example Business  ",
          country: "Canada",
          type: "Private Corporation",
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.businessDetails, {
    name: "Example Business",
    country: "Canada",
    type: "Private Corporation",
  });
  assert.deepEqual(response.body.businessDetails, store.settings.businessDetails);
  assert.equal(store.saved, true);
});

test("switching business details persists the selected entity name and country", async () => {
  const store = createStore();
  store.settings.businessDetails.type = "Existing entity type";
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        businessDetails: {
          name: "Selected business entity",
          country: "Canada",
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.businessDetails, {
    name: "Selected business entity",
    country: "Canada",
    type: "Existing entity type",
  });
  assert.deepEqual(response.body.businessDetails, store.settings.businessDetails);
  assert.equal(store.saved, true);
});

test("general settings reject an oversized business type without saving", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: { businessDetails: { type: "x".repeat(121) } },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("checkout settings persist validated contact and customer information options", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        checkout: {
          contactMethod: "phone_or_email",
          showShopTracking: false,
          customerInformation: {
            companyName: "required",
            shippingAddressPhone: "optional",
          },
          addressCollection: "shipping_only",
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.checkout.contactMethod, "phone_or_email");
  assert.equal(store.settings.checkout.showShopTracking, false);
  assert.equal(store.settings.checkout.customerInformation.companyName, "required");
  assert.equal(
    store.settings.checkout.customerInformation.shippingAddressPhone,
    "optional",
  );
  assert.equal(store.settings.checkout.addressCollection, "shipping_only");
  assert.ok(store.settings.checkout.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.checkout, store.settings.checkout);
  assert.equal(store.saved, true);
});

test("checkout settings reject invalid enum values and unknown fields", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    { body: { checkout: { contactMethod: "fax" } }, store, user: {} },
    response,
  );
  assert.equal(response.statusCode, 400);
  assert.equal(store.saved, undefined);

  const unknownFieldResponse = createResponse();
  await patchGeneralSettings(
    { body: { checkout: { paymentMethod: "card" } }, store, user: {} },
    unknownFieldResponse,
  );
  assert.equal(unknownFieldResponse.statusCode, 400);
});

test("customer account menu saves a validated name and ordered links", async () => {
  const store = createStore();
  const response = createResponse();
  const menu = {
    name: "  Main account menu  ",
    items: [
      { id: "orders", label: "Orders", link: "/account/orders" },
      { id: "about", label: "About us", link: "https://example.com/about" },
    ],
  };

  await patchGeneralSettings({ body: { customerAccountMenu: menu }, store, user: {} }, response);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.customerAccountMenu, {
    name: "Main account menu",
    items: menu.items,
  });
  assert.deepEqual(response.body.customerAccountMenu, store.settings.customerAccountMenu);
  assert.equal(store.saved, true);
});

test("customer account menu rejects unsafe links and duplicate item IDs", async () => {
  const store = createStore();
  const unsafeLinkResponse = createResponse();

  await patchGeneralSettings(
    {
      body: {
        customerAccountMenu: {
          name: "Menu",
          items: [{ id: "x", label: "Link", link: "javascript:alert(1)" }],
        },
      },
      store,
      user: {},
    },
    unsafeLinkResponse,
  );
  assert.equal(unsafeLinkResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const duplicateIdResponse = createResponse();
  await patchGeneralSettings(
    {
      body: {
        customerAccountMenu: {
          name: "Menu",
          items: [
            { id: "same", label: "One", link: "" },
            { id: "same", label: "Two", link: "" },
          ],
        },
      },
      store,
      user: {},
    },
    duplicateIdResponse,
  );
  assert.equal(duplicateIdResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("customer account preferences persist per-store boolean switches", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        customerAccounts: {
          signInLinks: false,
          selfServeReturns: true,
          storeCredit: false,
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.customerAccounts.signInLinks, false);
  assert.equal(store.settings.customerAccounts.selfServeReturns, true);
  assert.equal(store.settings.customerAccounts.storeCredit, false);
  assert.ok(store.settings.customerAccounts.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.customerAccounts, store.settings.customerAccounts);
  assert.equal(store.saved, true);
});

test("customer account preferences reject non-boolean values and unknown fields", async () => {
  const store = createStore();
  const invalidValueResponse = createResponse();

  await patchGeneralSettings(
    {
      body: { customerAccounts: { signInLinks: "yes" } },
      store,
      user: {},
    },
    invalidValueResponse,
  );
  assert.equal(invalidValueResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const unknownFieldResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { customerAccounts: { adminEnabled: true } },
      store,
      user: {},
    },
    unknownFieldResponse,
  );
  assert.equal(unknownFieldResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("customer privacy preferences persist per-store boolean switches", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        customerPrivacy: {
          networkIntelligenceEnabled: false,
          checkoutMarketingEnabled: true,
          marketingDoubleOptInEnabled: true,
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.customerPrivacy.networkIntelligenceEnabled, false);
  assert.equal(store.settings.customerPrivacy.checkoutMarketingEnabled, true);
  assert.equal(store.settings.customerPrivacy.marketingDoubleOptInEnabled, true);
  assert.ok(store.settings.customerPrivacy.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.customerPrivacy, store.settings.customerPrivacy);
  assert.equal(store.saved, true);
});

test("customer privacy settings reject non-boolean and unsupported values", async () => {
  const store = createStore();
  const invalidValueResponse = createResponse();

  await patchGeneralSettings(
    {
      body: { customerPrivacy: { checkoutMarketingEnabled: "yes" } },
      store,
      user: {},
    },
    invalidValueResponse,
  );
  assert.equal(invalidValueResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const unsupportedFieldResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { customerPrivacy: { privacyPolicy: "custom text" } },
      store,
      user: {},
    },
    unsupportedFieldResponse,
  );
  assert.equal(unsupportedFieldResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("custom domains save normalized hostnames with pending verification implied", async () => {
  const store = createStore();
  const response = createResponse();
  Store.exists = async () => null;
  const customDomains = [{ hostname: " WWW.Example.COM. " }];

  await patchGeneralSettings(
    { body: { domains: { customDomains } }, store, user: {} },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.domains.customDomains, [
    { hostname: "www.example.com" },
  ]);
  assert.ok(store.settings.domains.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.domains, store.settings.domains);
  assert.equal(response.body.storeDomain, "old-store.myshopify.com");
  assert.equal(store.saved, true);
});

test("custom domains reject malformed, duplicate, reserved, and unsupported entries", async () => {
  const store = createStore();
  const invalidDomainResponse = createResponse();
  Store.exists = async () => null;

  await patchGeneralSettings(
    {
      body: { domains: { customDomains: [{ hostname: "https://example.com/path" }] } },
      store,
      user: {},
    },
    invalidDomainResponse,
  );
  assert.equal(invalidDomainResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const duplicateDomainResponse = createResponse();
  await patchGeneralSettings(
    {
      body: {
        domains: {
          customDomains: [
            { hostname: "example.com" },
            { hostname: "EXAMPLE.COM." },
          ],
        },
      },
      store,
      user: {},
    },
    duplicateDomainResponse,
  );
  assert.equal(duplicateDomainResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const reservedDomainResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { domains: { customDomains: [{ hostname: "shop.myshopify.com" }] } },
      store,
      user: {},
    },
    reservedDomainResponse,
  );
  assert.equal(reservedDomainResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("custom domains cannot be assigned to multiple stores", async () => {
  const store = createStore();
  const response = createResponse();
  Store.exists = async () => ({ _id: "507f1f77bcf86cd799439099" });

  await patchGeneralSettings(
    {
      body: { domains: { customDomains: [{ hostname: "example.com" }] } },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 409);
  assert.equal(store.saved, undefined);
});

test("language settings persist unique normalized locale codes per store", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        languages: {
          locales: [{ code: "EN" }, { code: "ur" }, { code: "pt-BR" }],
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.languages.locales, [
    { code: "en" },
    { code: "ur" },
    { code: "pt-br" },
  ]);
  assert.ok(store.settings.languages.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.languages, store.settings.languages);
  assert.equal(store.saved, true);
});

test("language settings reject duplicate, invalid, unpublished-status, or missing-default entries", async () => {
  const store = createStore();
  const invalidLocaleResponse = createResponse();

  await patchGeneralSettings(
    {
      body: { languages: { locales: [{ code: "en" }, { code: "not a locale" }] } },
      store,
      user: {},
    },
    invalidLocaleResponse,
  );
  assert.equal(invalidLocaleResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const duplicateLocaleResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { languages: { locales: [{ code: "en" }, { code: "EN" }] } },
      store,
      user: {},
    },
    duplicateLocaleResponse,
  );
  assert.equal(duplicateLocaleResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const unsupportedFieldResponse = createResponse();
  await patchGeneralSettings(
    {
      body: {
        languages: { locales: [{ code: "en", published: true }] },
      },
      store,
      user: {},
    },
    unsupportedFieldResponse,
  );
  assert.equal(unsupportedFieldResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const missingDefaultResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { languages: { locales: [{ code: "fr" }] } },
      store,
      user: {},
    },
    missingDefaultResponse,
  );
  assert.equal(missingDefaultResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("locations persist normalized store-scoped entries and active status", async () => {
  const store = createStore();
  const response = createResponse();
  const entries = [
    {
      id: "main",
      name: " Main location ",
      address: " 1 Main Street ",
      city: " Lahore ",
      country: " Pakistan ",
      active: true,
    },
    {
      id: "warehouse",
      name: "Warehouse",
      address: "2 Industrial Road",
      city: "Karachi",
      country: "Pakistan",
      active: false,
    },
  ];

  await patchGeneralSettings(
    { body: { locations: { entries } }, store, user: {} },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.locations.entries, [
    {
      id: "main",
      name: "Main location",
      address: "1 Main Street",
      city: "Lahore",
      country: "Pakistan",
      active: true,
    },
    {
      id: "warehouse",
      name: "Warehouse",
      address: "2 Industrial Road",
      city: "Karachi",
      country: "Pakistan",
      active: false,
    },
  ]);
  assert.ok(store.settings.locations.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.locations, store.settings.locations);
  assert.equal(store.saved, true);
});

test("locations reject duplicate IDs, invalid statuses, and unsupported fields", async () => {
  const store = createStore();
  const baseLocation = {
    id: "warehouse",
    name: "Warehouse",
    address: "2 Industrial Road",
    city: "Karachi",
    country: "Pakistan",
    active: true,
  };
  const duplicateResponse = createResponse();

  await patchGeneralSettings(
    {
      body: { locations: { entries: [baseLocation, baseLocation] } },
      store,
      user: {},
    },
    duplicateResponse,
  );
  assert.equal(duplicateResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const invalidStatusResponse = createResponse();
  await patchGeneralSettings(
    {
      body: {
        locations: { entries: [{ ...baseLocation, active: "active" }] },
      },
      store,
      user: {},
    },
    invalidStatusResponse,
  );
  assert.equal(invalidStatusResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const unsupportedFieldResponse = createResponse();
  await patchGeneralSettings(
    {
      body: {
        locations: { entries: [{ ...baseLocation, inventory: 100 }] },
      },
      store,
      user: {},
    },
    unsupportedFieldResponse,
  );
  assert.equal(unsupportedFieldResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("notification sender and category preferences persist per store", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        notifications: {
          senderEmail: "  INFO@Example.com ",
          customerNotificationsEnabled: false,
          staffNotificationsEnabled: true,
          fulfillmentNotificationsEnabled: true,
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.notifications, {
    senderEmail: "info@example.com",
    customerNotificationsEnabled: false,
    staffNotificationsEnabled: true,
    fulfillmentNotificationsEnabled: true,
    lastSavedAt: store.settings.notifications.lastSavedAt,
  });
  assert.ok(store.settings.notifications.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.notifications, store.settings.notifications);
  assert.equal(store.saved, true);
});

test("notification settings reject invalid email, non-booleans, and unsupported fields", async () => {
  const store = createStore();
  const invalidEmailResponse = createResponse();

  await patchGeneralSettings(
    {
      body: { notifications: { senderEmail: "not-an-email" } },
      store,
      user: {},
    },
    invalidEmailResponse,
  );
  assert.equal(invalidEmailResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const invalidBooleanResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { notifications: { staffNotificationsEnabled: "yes" } },
      store,
      user: {},
    },
    invalidBooleanResponse,
  );
  assert.equal(invalidBooleanResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const unsupportedFieldResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { notifications: { webhooksEnabled: true } },
      store,
      user: {},
    },
    unsupportedFieldResponse,
  );
  assert.equal(unsupportedFieldResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("order processing settings persist validated fulfillment and archive preferences", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        orderProcessing: {
          fulfill: "gift",
          notify: true,
          fraud: true,
          archive: false,
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.orderProcessing, {
    fulfill: "gift",
    notify: true,
    fraud: true,
    archive: false,
  });
  assert.deepEqual(response.body.orderProcessing, store.settings.orderProcessing);
  assert.equal(store.saved, true);
});

test("order processing settings reject invalid values, unknown fields, and empty updates", async () => {
  const store = createStore();
  const invalidFulfillmentResponse = createResponse();

  await patchGeneralSettings(
    {
      body: { orderProcessing: { fulfill: "partial" } },
      store,
      user: {},
    },
    invalidFulfillmentResponse,
  );
  assert.equal(invalidFulfillmentResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const invalidBooleanResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { orderProcessing: { archive: "yes" } },
      store,
      user: {},
    },
    invalidBooleanResponse,
  );
  assert.equal(invalidBooleanResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const unknownFieldResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { orderProcessing: { shipper: "unknown" } },
      store,
      user: {},
    },
    unknownFieldResponse,
  );
  assert.equal(unknownFieldResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const emptyUpdateResponse = createResponse();
  await patchGeneralSettings(
    {
      body: { orderProcessing: {} },
      store,
      user: {},
    },
    emptyUpdateResponse,
  );
  assert.equal(emptyUpdateResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("payment settings persist per-store preferences and normalize manual method names", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        payments: {
          captureMethod: "manual",
          manualMethods: [" Bank Deposit ", "Cash on Delivery"],
          giftCardExpirationDays: 365,
          appleWalletPassesEnabled: true,
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.payments.captureMethod, "manual");
  assert.deepEqual(store.settings.payments.manualMethods, [
    "Bank Deposit",
    "Cash on Delivery",
  ]);
  assert.equal(store.settings.payments.giftCardExpirationDays, 365);
  assert.equal(store.settings.payments.appleWalletPassesEnabled, true);
  assert.ok(store.settings.payments.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.payments, store.settings.payments);
  assert.equal(store.saved, true);
});

test("payment settings reject invalid fields and values without saving", async () => {
  const invalidUpdates = [
    { captureMethod: "instant" },
    { manualMethods: ["Bank Deposit", " bank deposit "] },
    { manualMethods: [""] },
    { giftCardExpirationDays: 3651 },
    { appleWalletPassesEnabled: "yes" },
    { connectedProvider: "ExamplePay" },
    {},
  ];

  for (const payments of invalidUpdates) {
    const store = createStore();
    const response = createResponse();
    await patchGeneralSettings({ body: { payments }, store, user: {} }, response);
    assert.equal(response.statusCode, 400, JSON.stringify(payments));
    assert.equal(store.saved, undefined, JSON.stringify(payments));
  }
});

test("policy drafts persist per store without changing published behavior", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        policies: {
          written: {
            privacy: "Draft privacy text.\nSecond line.",
            terms: "Draft terms.",
          },
          defaultRules: "Draft return and cancellation rules.",
          additionalRules: [
            { title: "Final sale items", content: "Draft rule text." },
          ],
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.policies.written.privacy, "Draft privacy text.\nSecond line.");
  assert.equal(store.settings.policies.written.terms, "Draft terms.");
  assert.equal(store.settings.policies.written.shipping, "");
  assert.equal(store.settings.policies.defaultRules, "Draft return and cancellation rules.");
  assert.deepEqual(store.settings.policies.additionalRules, [
    { title: "Final sale items", content: "Draft rule text." },
  ]);
  assert.ok(store.settings.policies.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.policies, store.settings.policies);
  assert.equal(store.saved, true);
});

test("policy drafts reject unsupported keys and invalid rule entries", async () => {
  const invalidUpdates = [
    {},
    { published: true },
    { written: {} },
    { written: { unknown: "Not supported" } },
    { written: { privacy: 42 } },
    { defaultRules: 42 },
    { additionalRules: [{ title: " ", content: "" }] },
    {
      additionalRules: [
        { title: "Sale items", content: "" },
        { title: " sale ITEMS ", content: "" },
      ],
    },
    { additionalRules: [{ title: "Valid", content: "", published: true }] },
  ];

  for (const policies of invalidUpdates) {
    const store = createStore();
    const response = createResponse();
    await patchGeneralSettings({ body: { policies }, store, user: {} }, response);
    assert.equal(response.statusCode, 400, JSON.stringify(policies));
    assert.equal(store.saved, undefined, JSON.stringify(policies));
  }
});

test("role catalog returns built-in roles and persists custom roles per store", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        roles: {
          customRoles: [
            { name: "  Content editor  ", category: "Store" },
          ],
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.equal(store.settings.roles.customRoles.length, 1);
  assert.match(store.settings.roles.customRoles[0].id, /^[a-f0-9-]{36}$/);
  assert.equal(store.settings.roles.customRoles[0].name, "Content editor");
  assert.equal(store.settings.roles.customRoles[0].category, "Store");
  assert.ok(store.settings.roles.lastSavedAt instanceof Date);
  assert.ok(response.body.roles.entries.some((role) => role.name === "Administrator" && role.builtIn));
  assert.deepEqual(
    response.body.roles.entries.find((role) => role.name === "Content editor"),
    { ...store.settings.roles.customRoles[0], builtIn: false },
  );
  assert.equal(store.saved, true);
});

test("role catalog rejects built-in edits, duplicate names, and invalid custom entries", async () => {
  const invalidUpdates = [
    {},
    { entries: [] },
    { customRoles: "not-an-array" },
    { customRoles: [{ name: "Administrator", category: "Store" }] },
    { customRoles: [{ name: "Editor", category: "Other" }] },
    { customRoles: [{ name: "  ", category: "Store" }] },
    { customRoles: [{ name: "Editor", category: "Store", permissions: ["write"] }] },
    {
      customRoles: [
        { name: "Editor", category: "Store" },
        { name: " editor ", category: "Organization" },
      ],
    },
    { customRoles: [{ id: "administrator", name: "Custom admin", category: "Store" }] },
  ];

  for (const roles of invalidUpdates) {
    const store = createStore();
    const response = createResponse();
    await patchGeneralSettings({ body: { roles }, store, user: {} }, response);
    assert.equal(response.statusCode, 400, JSON.stringify(roles));
    assert.equal(store.saved, undefined, JSON.stringify(roles));
  }
});

test("sales channel visibility preferences persist per store", async () => {
  const store = createStore();
  const response = createResponse();
  const entries = [
    { id: "online-store", listed: true },
    { id: "google-youtube", listed: false },
    { id: "facebook-instagram", listed: true },
    { id: "point-of-sale", listed: false },
  ];

  await patchGeneralSettings(
    { body: { salesChannels: { entries } }, store, user: {} },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.salesChannels.entries, entries);
  assert.ok(store.settings.salesChannels.lastSavedAt instanceof Date);
  assert.deepEqual(
    response.body.salesChannels.entries.map(({ id, listed }) => ({ id, listed })),
    entries,
  );
  assert.equal(response.body.salesChannels.entries[0].name, "Online Store");
  assert.equal(store.saved, true);
});

test("sales channel settings reject unsupported, incomplete, duplicate, and invalid entries", async () => {
  const validIds = [
    "online-store",
    "google-youtube",
    "facebook-instagram",
    "point-of-sale",
  ];
  const invalidUpdates = [
    {},
    { entries: validIds.slice(0, 3).map((id) => ({ id, listed: true })) },
    {
      entries: [
        { id: "online-store", listed: true },
        { id: "google-youtube", listed: true },
        { id: "facebook-instagram", listed: true },
        { id: "unknown", listed: true },
      ],
    },
    {
      entries: [
        { id: "online-store", listed: true },
        { id: "online-store", listed: false },
        { id: "facebook-instagram", listed: true },
        { id: "point-of-sale", listed: true },
      ],
    },
    {
      entries: [
        { id: "online-store", listed: true },
        { id: "google-youtube", listed: "false" },
        { id: "facebook-instagram", listed: true },
        { id: "point-of-sale", listed: true },
      ],
    },
    {
      entries: [
        { id: "online-store", listed: true, connected: true },
        { id: "google-youtube", listed: true },
        { id: "facebook-instagram", listed: true },
        { id: "point-of-sale", listed: true },
      ],
    },
  ];

  for (const salesChannels of invalidUpdates) {
    const store = createStore();
    const response = createResponse();
    await patchGeneralSettings({ body: { salesChannels }, store, user: {} }, response);
    assert.equal(response.statusCode, 400, JSON.stringify(salesChannels));
    assert.equal(store.saved, undefined, JSON.stringify(salesChannels));
  }
});

test("tax and duty preferences persist per store as inactive configuration", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    {
      body: {
        taxesAndDuties: {
          regions: ["pk", "ca", "gb"],
          includeTaxInPrice: true,
          chargeTaxOnShipping: true,
          chargeVatOnDigitalGoods: false,
          dutiesAtCheckout: true,
        },
      },
      store,
      user: {},
    },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.taxesAndDuties, {
    regions: ["pk", "ca", "gb"],
    includeTaxInPrice: true,
    chargeTaxOnShipping: true,
    chargeVatOnDigitalGoods: false,
    dutiesAtCheckout: true,
    lastSavedAt: store.settings.taxesAndDuties.lastSavedAt,
  });
  assert.ok(store.settings.taxesAndDuties.lastSavedAt instanceof Date);
  assert.deepEqual(response.body.taxesAndDuties, store.settings.taxesAndDuties);
  assert.equal(store.saved, true);
});

test("tax and duty settings reject unsupported regions, invalid flags, and unknown fields", async () => {
  const invalidUpdates = [
    {},
    { regions: ["us"] },
    { regions: ["pk", "pk"] },
    { regions: "pk" },
    { includeTaxInPrice: "yes" },
    { collectAndRemit: true },
  ];

  for (const taxesAndDuties of invalidUpdates) {
    const store = createStore();
    const response = createResponse();
    await patchGeneralSettings(
      { body: { taxesAndDuties }, store, user: {} },
      response,
    );
    assert.equal(response.statusCode, 400, JSON.stringify(taxesAndDuties));
    assert.equal(store.saved, undefined, JSON.stringify(taxesAndDuties));
  }
});

test("customer event pixel configurations persist as metadata only", async () => {
  const store = createStore();
  const response = createResponse();
  const pixels = [
    {
      id: "meta",
      name: "Facebook & Instagram",
      provider: "meta",
      pixelId: "123456789",
      webEnabled: true,
      serverEnabled: true,
      dataSharing: "optimized",
      active: true,
    },
    {
      id: "custom-1",
      name: "Custom analytics",
      provider: "custom",
      pixelId: "CUSTOM-42",
      webEnabled: true,
      serverEnabled: false,
      dataSharing: "standard",
      active: false,
    },
  ];

  await patchGeneralSettings(
    { body: { customerEvents: { pixels } }, store, user: {} },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(store.settings.customerEvents.pixels, pixels);
  assert.deepEqual(response.body.customerEvents.pixels, pixels);
  assert.equal(store.saved, true);
});

test("customer events reject pixel scripts and duplicate pixel IDs", async () => {
  const store = createStore();
  const scriptResponse = createResponse();

  await patchGeneralSettings(
    {
      body: {
        customerEvents: {
          pixels: [
            {
              id: "custom",
              name: "Custom",
              provider: "custom",
              pixelId: "",
              webEnabled: true,
              serverEnabled: false,
              dataSharing: "optimized",
              active: true,
              script: "window.alert(1)",
            },
          ],
        },
      },
      store,
      user: {},
    },
    scriptResponse,
  );
  assert.equal(scriptResponse.statusCode, 400);
  assert.equal(store.saved, undefined);

  const duplicateIdResponse = createResponse();
  const samePixel = {
    id: "same",
    name: "Pixel",
    provider: "custom",
    pixelId: "",
    webEnabled: true,
    serverEnabled: false,
    dataSharing: "optimized",
    active: true,
  };
  await patchGeneralSettings(
    {
      body: { customerEvents: { pixels: [samePixel, samePixel] } },
      store,
      user: {},
    },
    duplicateIdResponse,
  );
  assert.equal(duplicateIdResponse.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("general settings reject invalid email without saving", async () => {
  const store = createStore();
  const response = createResponse();

  await patchGeneralSettings(
    { body: { contact: { email: "not-an-email" } }, store, user: {} },
    response,
  );

  assert.equal(response.statusCode, 400);
  assert.equal(store.saved, undefined);
});

test("general settings reject a duplicate store name", async () => {
  const store = createStore();
  const response = createResponse();
  Store.exists = async () => ({ _id: "another-store" });

  await patchGeneralSettings(
    {
      body: { storeName: "Existing store" },
      store,
      user: { _id: "owner-1" },
    },
    response,
  );

  assert.equal(response.statusCode, 409);
  assert.equal(store.name, "Old Store");
  assert.equal(store.saved, undefined);
});
