const mongoose = require("mongoose");
const DEFAULT_STORE_ROLES = require("../constants/storeRoles");
const DEFAULT_SALES_CHANNELS = require("../constants/salesChannels");
const TAX_REGION_CODES = require("../constants/taxRegions");

const storeSettingsSchema = new mongoose.Schema(
  {
    customerAccountMenu: {
      name: {
        type: String,
        trim: true,
        maxlength: 120,
        default: "Customer account main menu",
      },
      items: {
        type: [
          new mongoose.Schema(
            {
              id: { type: String, required: true, trim: true, maxlength: 100 },
              label: { type: String, required: true, trim: true, maxlength: 80 },
              link: { type: String, trim: true, maxlength: 500, default: "" },
            },
            { _id: false },
          ),
        ],
        default: () => [
          { id: "orders", label: "Orders", link: "" },
          { id: "profile", label: "Profile", link: "" },
        ],
      },
    },
    customerAccounts: {
      signInLinks: { type: Boolean, default: true },
      selfServeReturns: { type: Boolean, default: false },
      storeCredit: { type: Boolean, default: true },
      lastSavedAt: { type: Date, default: null },
    },
    customerPrivacy: {
      networkIntelligenceEnabled: { type: Boolean, default: true },
      checkoutMarketingEnabled: { type: Boolean, default: true },
      marketingDoubleOptInEnabled: { type: Boolean, default: false },
      lastSavedAt: { type: Date, default: null },
    },
    customerEvents: {
      pixels: {
        type: [
          new mongoose.Schema(
            {
              id: { type: String, required: true, trim: true, maxlength: 100 },
              name: { type: String, required: true, trim: true, maxlength: 80 },
              provider: {
                type: String,
                enum: ["meta", "google", "custom"],
                required: true,
              },
              pixelId: { type: String, trim: true, maxlength: 160, default: "" },
              webEnabled: { type: Boolean, default: true },
              serverEnabled: { type: Boolean, default: false },
              dataSharing: {
                type: String,
                enum: ["standard", "optimized"],
                default: "optimized",
              },
              active: { type: Boolean, default: true },
            },
            { _id: false },
          ),
        ],
        default: () => [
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
          {
            id: "google",
            name: "Google & YouTube",
            provider: "google",
            pixelId: "",
            webEnabled: true,
            serverEnabled: true,
            dataSharing: "optimized",
            active: true,
          },
        ],
      },
    },
    domains: {
      customDomains: {
        type: [
          new mongoose.Schema(
            {
              hostname: {
                type: String,
                required: true,
                trim: true,
                lowercase: true,
                maxlength: 253,
              },
            },
            { _id: false },
          ),
        ],
        default: () => [],
      },
      lastSavedAt: { type: Date, default: null },
    },
    languages: {
      locales: {
        type: [
          new mongoose.Schema(
            {
              code: {
                type: String,
                required: true,
                trim: true,
                lowercase: true,
                maxlength: 6,
              },
            },
            { _id: false },
          ),
        ],
        default: () => [{ code: "en" }],
      },
      lastSavedAt: { type: Date, default: null },
    },
    locations: {
      entries: {
        type: [
          new mongoose.Schema(
            {
              id: { type: String, required: true, trim: true, maxlength: 100 },
              name: { type: String, required: true, trim: true, maxlength: 100 },
              address: { type: String, required: true, trim: true, maxlength: 200 },
              city: { type: String, required: true, trim: true, maxlength: 100 },
              country: { type: String, required: true, trim: true, maxlength: 80 },
              active: { type: Boolean, default: true },
            },
            { _id: false },
          ),
        ],
        default: () => [
          {
            id: "main",
            name: "Gulberg III",
            address: "Gulberg III",
            city: "Lahore",
            country: "Pakistan",
            active: true,
          },
        ],
      },
      lastSavedAt: { type: Date, default: null },
    },
    notifications: {
      senderEmail: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
      customerNotificationsEnabled: { type: Boolean, default: true },
      staffNotificationsEnabled: { type: Boolean, default: true },
      fulfillmentNotificationsEnabled: { type: Boolean, default: false },
      lastSavedAt: { type: Date, default: null },
    },
    payments: {
      captureMethod: {
        type: String,
        enum: ["automatic", "manual"],
        default: "automatic",
      },
      manualMethods: {
        type: [{ type: String, trim: true, maxlength: 80 }],
        default: () => [],
      },
      giftCardExpirationDays: { type: Number, min: 0, max: 3650, default: 0 },
      appleWalletPassesEnabled: { type: Boolean, default: false },
      lastSavedAt: { type: Date, default: null },
    },
    policies: {
      written: {
        returnRefund: { type: String, trim: false, maxlength: 50000, default: "" },
        privacy: { type: String, trim: false, maxlength: 50000, default: "" },
        terms: { type: String, trim: false, maxlength: 50000, default: "" },
        shipping: { type: String, trim: false, maxlength: 50000, default: "" },
        contact: { type: String, trim: false, maxlength: 50000, default: "" },
        legalNotice: { type: String, trim: false, maxlength: 50000, default: "" },
      },
      defaultRules: { type: String, trim: false, maxlength: 50000, default: "" },
      additionalRules: {
        type: [
          new mongoose.Schema(
            {
              title: { type: String, required: true, trim: true, maxlength: 100 },
              content: { type: String, trim: false, maxlength: 5000, default: "" },
            },
            { _id: false },
          ),
        ],
        default: () => [],
      },
      lastSavedAt: { type: Date, default: null },
    },
    roles: {
      customRoles: {
        type: [
          new mongoose.Schema(
            {
              id: { type: String, required: true, trim: true, maxlength: 80 },
              name: { type: String, required: true, trim: true, maxlength: 80 },
              category: {
                type: String,
                enum: ["Organization", "Store", "Point of Sale"],
                required: true,
              },
            },
            { _id: false },
          ),
        ],
        default: () => [],
      },
      lastSavedAt: { type: Date, default: null },
    },
    salesChannels: {
      entries: {
        type: [
          new mongoose.Schema(
            {
              id: {
                type: String,
                required: true,
                enum: DEFAULT_SALES_CHANNELS.map((channel) => channel.id),
              },
              listed: { type: Boolean, default: true },
            },
            { _id: false },
          ),
        ],
        default: () => DEFAULT_SALES_CHANNELS.map(({ id }) => ({ id, listed: true })),
      },
      lastSavedAt: { type: Date, default: null },
    },
    markets: {
      entries: {
        type: [
          new mongoose.Schema(
            {
              id: { type: String, required: true, trim: true, maxlength: 100 },
              name: { type: String, required: true, trim: true, maxlength: 100 },
              countries: {
                type: [{ type: String, trim: true, maxlength: 80 }],
                default: () => [],
              },
              status: {
                type: String,
                enum: ["Active", "Inactive"],
                default: "Active",
              },
              currency: { type: String, trim: true, maxlength: 80, default: "" },
            },
            { _id: false },
          ),
        ],
        default: () => [],
      },
      lastSavedAt: { type: Date, default: null },
    },
    security: {
      collaboratorRequestCode: {
        type: String,
        match: /^\d{8}$/,
        default: "",
      },
      collaboratorCodeGeneratedAt: { type: Date, default: null },
    },
    taxesAndDuties: {
      regions: {
        type: [{ type: String, enum: TAX_REGION_CODES }],
        default: () => [],
      },
      includeTaxInPrice: { type: Boolean, default: false },
      chargeTaxOnShipping: { type: Boolean, default: false },
      chargeVatOnDigitalGoods: { type: Boolean, default: false },
      dutiesAtCheckout: { type: Boolean, default: false },
      lastSavedAt: { type: Date, default: null },
    },
    businessDetails: {
      name: { type: String, trim: true, maxlength: 120, default: "" },
      country: { type: String, trim: true, maxlength: 80, default: "Pakistan" },
      type: { type: String, trim: true, maxlength: 120, default: "" },
    },
    contact: {
      email: { type: String, trim: true, maxlength: 254, default: "" },
      phone: { type: String, trim: true, maxlength: 40, default: "" },
    },
    address: {
      company: { type: String, trim: true, maxlength: 120, default: "" },
      country: { type: String, trim: true, maxlength: 80, default: "Pakistan" },
      address: { type: String, trim: true, maxlength: 200, default: "Gulberg 3" },
      apartment: { type: String, trim: true, maxlength: 120, default: "" },
      city: { type: String, trim: true, maxlength: 100, default: "Lahore" },
      province: { type: String, trim: true, maxlength: 100, default: "" },
      postal: { type: String, trim: true, maxlength: 20, default: "54000" },
    },
    defaults: {
      currency: { type: String, trim: true, maxlength: 80, default: "Pakistani Rupee (PKR Rs)" },
      currencyFormat: {
        type: String,
        enum: ["symbol_before", "symbol_after"],
        default: "symbol_before",
      },
      backupRegion: { type: String, trim: true, maxlength: 80, default: "Pakistan" },
      unitSystem: {
        type: String,
        enum: ["Metric system", "Imperial system"],
        default: "Metric system",
      },
      weightUnit: {
        type: String,
        enum: ["Kilogram (kg)", "Gram (g)", "Pound (lb)", "Ounce (oz)"],
        default: "Kilogram (kg)",
      },
      timeZone: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "(GMT+05:00) Islamabad, Karachi",
      },
    },
    orderIdFormat: {
      prefix: { type: String, trim: true, maxlength: 20, default: "#" },
      suffix: { type: String, trim: true, maxlength: 20, default: "" },
    },
    orderProcessing: {
      fulfill: { type: String, enum: ["all", "gift", "none"], default: "all" },
      notify: { type: Boolean, default: false },
      fraud: { type: Boolean, default: false },
      archive: { type: Boolean, default: true },
    },
    checkout: {
      contactMethod: {
        type: String,
        enum: ["phone_or_email", "email"],
        default: "email",
      },
      showShopTracking: { type: Boolean, default: true },
      requireSignIn: { type: Boolean, default: false },
      customerInformation: {
        fullName: {
          type: String,
          enum: ["last_name_only", "first_and_last", "omit"],
          default: "last_name_only",
        },
        companyName: {
          type: String,
          enum: ["omit", "optional", "required"],
          default: "omit",
        },
        addressLine2: {
          type: String,
          enum: ["omit", "optional", "required"],
          default: "optional",
        },
        shippingAddressPhone: {
          type: String,
          enum: ["omit", "optional", "required"],
          default: "required",
        },
      },
      marketingOptIn: {
        email: {
          type: String,
          enum: ["none", "checkout_and_signin", "checkout", "signin"],
          default: "checkout_and_signin",
        },
        sms: {
          type: String,
          enum: ["none", "checkout_and_signin", "checkout", "signin"],
          default: "none",
        },
        whatsapp: {
          type: String,
          enum: ["none", "checkout_and_signin", "checkout", "signin"],
          default: "none",
        },
        preselectRegions: { type: [String], default: ["all"] },
      },
      tippingEnabled: { type: Boolean, default: false },
      language: { type: String, trim: true, maxlength: 80, default: "English" },
      addressCollection: {
        type: String,
        enum: ["shipping_and_billing", "shipping_only"],
        default: "shipping_and_billing",
      },
      addToCartLimit: { type: Boolean, default: true },
      lastSavedAt: { type: Date, default: null },
    },
  },
  { _id: false },
);

const billingProfileSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 120, default: "" },
    company: { type: String, trim: true, maxlength: 120, default: "" },
    email: { type: String, trim: true, maxlength: 254, default: "" },
    address: { type: String, trim: true, maxlength: 200, default: "" },
    city: { type: String, trim: true, maxlength: 100, default: "" },
    country: { type: String, trim: true, maxlength: 80, default: "Pakistan" },
    postal: { type: String, trim: true, maxlength: 20, default: "" },
  },
  { _id: false },
);

const billingSchema = new mongoose.Schema(
  {
    profile: { type: billingProfileSchema, default: () => ({}) },
    paymentMethod: {
      brand: { type: String, trim: true, maxlength: 40, default: "" },
      last4: { type: String, match: /^\d{4}$/, default: "" },
    },
    upcomingBill: {
      amount: { type: Number, min: 0, default: 0 },
      currency: { type: String, trim: true, uppercase: true, maxlength: 3, default: "USD" },
      dueAt: { type: Date, default: null },
      thresholdAmount: { type: Number, min: 0, default: 60 },
    },
  },
  { _id: false },
);

const creditSchema = new mongoose.Schema(
  {
    waitlistJoined: { type: Boolean, default: false },
    waitlistJoinedAt: { type: Date, default: null },
  },
  { _id: false },
);

const billPaySchema = new mongoose.Schema(
  {
    identityVerified: { type: Boolean, default: false },
    identityVerifiedAt: { type: Date, default: null },
    installed: { type: Boolean, default: false },
    installedAt: { type: Date, default: null },
  },
  { _id: false },
);

const onboardingSchema = new mongoose.Schema(
  {
    dismissedCards: {
      type: [String],
      enum: [
        "store-design",
        "payments",
        "store-name",
        "custom-domain",
        "shipping-rates",
        "b2b",
        "collective",
      ],
      default: () => [],
    },
    completedTasks: {
      type: [String],
      enum: [
        "store-design",
        "payments",
        "store-name",
        "custom-domain",
        "shipping-rates",
        "b2b",
        "collective",
      ],
      default: () => [],
    },
  },
  { _id: false },
);

const storeSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    handle: { type: String, required: true, unique: true, lowercase: true, trim: true },
    setupGoals: { type: [String], default: [] },
    isDefault: { type: Boolean, default: false },
    legacyDataMigrated: { type: Boolean, default: false },
    plan: {
      name: { type: String, trim: true, maxlength: 40, default: "Basic" },
      status: { type: String, trim: true, maxlength: 40, default: "development" },
    },
    settings: { type: storeSettingsSchema, default: () => ({}) },
    billing: { type: billingSchema, default: () => ({}) },
    credit: { type: creditSchema, default: () => ({}) },
    billPay: { type: billPaySchema, default: () => ({}) },
    onboarding: { type: onboardingSchema, default: () => ({}) },
  },
  { timestamps: true },
);

storeSchema.index(
  { owner: 1, isDefault: 1 },
  { unique: true, partialFilterExpression: { isDefault: true } },
);

module.exports = mongoose.model("Store", storeSchema);
