const mongoose = require("mongoose");
const { randomInt, randomUUID } = require("crypto");
const Store = require("../model/Store");
const User = require("../model/User");
const DEFAULT_STORE_ROLES = require("../constants/storeRoles");
const DEFAULT_SALES_CHANNELS = require("../constants/salesChannels");
const TAX_REGION_CODES = require("../constants/taxRegions");
const BlogPost = require("../model/BlogPost");
const Collection = require("../model/Collection");
const Customer = require("../model/Customer");
const MetaField = require("../model/MetaField");
const Order = require("../model/Order");
const Product = require("../model/Product");
const Theme = require("../model/Theme");
const ThemeFile = require("../model/ThemeFile");
const ThemeVersion = require("../model/ThemeVersion");
const { createStore, ensureDefaultStore } = require("../services/storeService");

const listStores = async (req, res) => {
  try {
    const defaultStore = await ensureDefaultStore(req.user);
    const stores = await Store.find({ owner: req.user._id }).sort({ createdAt: 1 });
    const requestedId = req.get("x-store-id");
    const activeStore =
      stores.find((store) => String(store._id) === requestedId) ||
      defaultStore ||
      stores[0] ||
      null;
    res.json({
      stores,
      activeStoreId: activeStore?._id || null,
      needsStoreSetup: req.user.storeSetupCompleted === false,
    });
  } catch (error) {
    console.error("Could not load stores:", error);
    res.status(500).json({ message: "Could not load stores" });
  }
};

const addStore = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ message: "Store name must be between 2 and 80 characters" });
  }
  try {
    const allowedGoals = new Set([
      "Sell online",
      "Sell in-store",
      "Dropshipping",
      "Print on demand",
      "Sell digital products",
      "Move existing store",
    ]);
    const setupGoals = req.body.setupGoals || [];
    if (
      !Array.isArray(setupGoals) ||
      setupGoals.some((goal) => !allowedGoals.has(goal))
    ) {
      return res.status(400).json({ message: "Invalid store setup options" });
    }
    const store = await createStore(req.user, name, setupGoals);
    if (req.user.storeSetupCompleted === false) {
      req.user.storeSetupCompleted = true;
      await req.user.save();
    }
    res.status(201).json(store);
  } catch (error) {
    if (error.code === "STORE_NAME_CONFLICT") {
      return res.status(409).json({ message: error.message });
    }
    console.error("Could not create store:", error);
    res.status(500).json({ message: "Could not create store" });
  }
};

const deleteStore = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid store id" });
  }

  try {
    const owner = req.user._id;
    const store = await Store.findOne({ _id: req.params.id, owner });
    if (!store) return res.status(404).json({ message: "Store not found" });

    const nextStore = await Store.findOne({
      owner,
      _id: { $ne: store._id },
      ...(store.isDefault ? {} : { isDefault: true }),
    });

    const themeIds = await Theme.distinct("_id", { storeId: store._id });
    await Promise.all([
      BlogPost.deleteMany({ storeId: store._id }),
      Collection.deleteMany({ storeId: store._id }),
      Customer.deleteMany({ storeId: store._id }),
      MetaField.deleteMany({ storeId: store._id }),
      Order.deleteMany({ storeId: store._id }),
      Product.deleteMany({ storeId: store._id }),
      Theme.deleteMany({ storeId: store._id }),
      ThemeFile.deleteMany({ theme: { $in: themeIds } }),
      ThemeVersion.deleteMany({ theme: { $in: themeIds } }),
    ]);

    const deleted = await Store.deleteOne({ _id: store._id, owner });
    if (!deleted.deletedCount) {
      return res.status(404).json({ message: "Store not found" });
    }
    let activeStoreId = nextStore?._id || null;
    let accountDeleted = false;
    if (store.isDefault && nextStore) {
      nextStore.isDefault = true;
      await nextStore.save();
      activeStoreId = nextStore._id;
    } else if (!nextStore) {
      await Store.deleteMany({ owner });
      await User.deleteOne({ _id: owner });
      accountDeleted = true;
    }

    res.json({
      message: "Store deleted",
      activeStoreId,
      accountDeleted,
    });
  } catch (error) {
    console.error("Could not delete store:", error);
    res.status(500).json({ message: "Could not delete store" });
  }
};

const ONBOARDING_TASK_IDS = new Set([
  "store-design",
  "payments",
  "store-name",
  "custom-domain",
  "shipping-rates",
  "b2b",
  "collective",
]);

const getMarkets = async (req, res) => {
  const settings = req.store.settings.toObject();
  const primaryCountry = settings.address?.country || "Pakistan";
  let entries = settings.markets?.entries || [];
  if (!entries.length) {
    entries = [{
      id: "primary",
      name: primaryCountry,
      countries: [primaryCountry],
      status: "Active",
      currency: settings.defaults?.currency || "",
    }];
  }
  res.json({
    market: entries,
    markets: entries,
    primaryCountry,
  });
};

const patchMarkets = async (req, res) => {
  const updates = req.body?.markets ?? req.body?.entries ?? req.body;
  if (!Array.isArray(updates)) {
    return res.status(400).json({ message: "Markets must be an array" });
  }
  if (updates.length > 100) {
    return res.status(400).json({ message: "A store may have at most 100 markets" });
  }

  const ids = new Set();
  const entries = [];
  for (const market of updates) {
    if (!market || typeof market !== "object" || Array.isArray(market)) {
      return res.status(400).json({ message: "Invalid market" });
    }
    const id = typeof market.id === "string" ? market.id.trim() : "";
    const name = typeof market.name === "string" ? market.name.trim() : "";
    if (!id || id.length > 100 || !name || name.length > 100) {
      return res.status(400).json({ message: "Each market needs a valid id and name" });
    }
    if (ids.has(id)) {
      return res.status(400).json({ message: "Market IDs must be unique" });
    }
    ids.add(id);
    if (!Array.isArray(market.countries) || market.countries.length > 250) {
      return res.status(400).json({ message: "Market countries must be an array" });
    }
    const countries = [...new Set(market.countries
      .filter((country) => typeof country === "string" && country.trim())
      .map((country) => country.trim()))];
    if (market.status !== undefined && !["Active", "Inactive"].includes(market.status)) {
      return res.status(400).json({ message: "Invalid market status" });
    }
    entries.push({
      id,
      name,
      countries,
      status: market.status || "Active",
      currency: typeof market.currency === "string" ? market.currency.slice(0, 80) : "",
    });
  }

  req.store.set("settings.markets.entries", entries);
  req.store.set("settings.markets.lastSavedAt", new Date());
  await req.store.save();
  return getMarkets(req, res);
};

const getOnboarding = async (req, res) => {
  if (!req.store) {
    return res.json({
      store: null,
      dismissedCards: [],
      completedTasks: [],
      needsStoreSetup: true,
    });
  }
  const onboarding = req.store.onboarding?.toObject?.() || req.store.onboarding || {};
  res.json({
    store: {
      id: req.store._id,
      name: req.store.name,
      handle: req.store.handle,
    },
    dismissedCards: onboarding.dismissedCards || [],
    completedTasks: onboarding.completedTasks || [],
  });
};

const patchOnboarding = async (req, res) => {
  const body = req.body || {};

  for (const field of ["dismissedCards", "completedTasks"]) {
    if (body[field] === undefined) continue;
    if (
      !Array.isArray(body[field]) ||
      body[field].some(
        (taskId) =>
          typeof taskId !== "string" || !ONBOARDING_TASK_IDS.has(taskId),
      )
    ) {
      return res.status(400).json({ message: `Invalid ${field}` });
    }
  }

  if (!req.store.onboarding) {
    req.store.onboarding = {};
  }

  if (body.dismissedCards !== undefined) {
    req.store.onboarding.dismissedCards = [...new Set(body.dismissedCards)];
  }
  if (body.completedTasks !== undefined) {
    req.store.onboarding.completedTasks = [...new Set(body.completedTasks)];
  }

  await req.store.save();
  return getOnboarding(req, res);
};

const getGeneralSettings = async (req, res) => {
  const settings = req.store.settings.toObject();
  settings.contact.email = settings.contact.email || req.user.email || "";
  settings.notifications.senderEmail =
    settings.notifications.senderEmail || settings.contact.email || "";
  settings.businessDetails.name =
    settings.businessDetails.name || req.user.name || "";
  settings.roles = {
    entries: [
      ...DEFAULT_STORE_ROLES.map((role) => ({ ...role, builtIn: true })),
      ...(settings.roles.customRoles || []).map((role) => ({ ...role, builtIn: false })),
    ],
    lastSavedAt: settings.roles.lastSavedAt,
  };
  const listedById = new Map(
    (settings.salesChannels.entries || []).map((channel) => [channel.id, channel.listed]),
  );
  settings.salesChannels = {
    entries: DEFAULT_SALES_CHANNELS.map((channel) => ({
      ...channel,
      listed: listedById.has(channel.id) ? listedById.get(channel.id) : true,
    })),
    lastSavedAt: settings.salesChannels.lastSavedAt,
  };
  res.json({
    storeName: req.store.name,
    storeDomain: `${req.store.handle}.myshopify.com`,
    createdAt: req.store.createdAt,
    ...settings,
  });
};

const patchGeneralSettings = async (req, res) => {
  const body = req.body || {};
  const stringSections = {
    businessDetails: { name: 120, country: 80, type: 120 },
    contact: { email: 254, phone: 40 },
    address: {
      company: 120,
      country: 80,
      address: 200,
      apartment: 120,
      city: 100,
      province: 100,
      postal: 20,
    },
    defaults: {
      currency: 80,
      currencyFormat: 20,
      backupRegion: 80,
      unitSystem: 30,
      weightUnit: 30,
      timeZone: 100,
    },
    orderIdFormat: { prefix: 20, suffix: 20 },
  };
  const enumValues = {
    "defaults.currencyFormat": ["symbol_before", "symbol_after"],
    "defaults.unitSystem": ["Metric system", "Imperial system"],
    "defaults.weightUnit": [
      "Kilogram (kg)",
      "Gram (g)",
      "Pound (lb)",
      "Ounce (oz)",
    ],
  };

  if (body.storeName !== undefined) {
    if (
      typeof body.storeName !== "string" ||
      body.storeName.trim().length < 2 ||
      body.storeName.trim().length > 80
    ) {
      return res.status(400).json({
        message: "Store name must be between 2 and 80 characters",
      });
    }
    const newName = body.storeName.trim();
    const escapedName = newName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try {
      const duplicate = await Store.exists({
        _id: { $ne: req.store._id },
        owner: req.user._id,
        name: { $regex: `^${escapedName}$`, $options: "i" },
      });
      if (duplicate) {
        return res.status(409).json({ message: "A store with this name already exists" });
      }
    } catch (error) {
      console.error("Could not check store name:", error);
      return res.status(500).json({ message: "Could not save store settings" });
    }
    req.store.name = newName;
  }

  for (const [section, fields] of Object.entries(stringSections)) {
    const updates = body[section];
    if (updates === undefined) continue;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: `Invalid ${section} settings` });
    }
    if (section === "defaults") {
      const fieldsToUpdate = Object.keys(updates);
      if (!fieldsToUpdate.length) {
        return res.status(400).json({ message: "No store defaults to update" });
      }
      if (fieldsToUpdate.some((field) => !Object.prototype.hasOwnProperty.call(fields, field))) {
        return res.status(400).json({ message: "Unsupported store default setting" });
      }
    }

    for (const [field, maxLength] of Object.entries(fields)) {
      if (updates[field] === undefined) continue;
      if (typeof updates[field] !== "string" || updates[field].length > maxLength) {
        return res.status(400).json({ message: `Invalid ${field}` });
      }
      const value = updates[field].trim();
      const enumOptions = enumValues[`${section}.${field}`];
      if (enumOptions && !enumOptions.includes(value)) {
        return res.status(400).json({ message: `Invalid ${field}` });
      }
      if (
        section === "contact" &&
        field === "email" &&
        value &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ) {
        return res.status(400).json({ message: "Enter a valid store email" });
      }
      req.store.set(`settings.${section}.${field}`, value);
    }
  }

  if (body.customerAccountMenu !== undefined) {
    const menu = body.customerAccountMenu;
    if (!menu || typeof menu !== "object" || Array.isArray(menu)) {
      return res.status(400).json({ message: "Invalid customer account menu" });
    }

    const unsupportedFields = Object.keys(menu).filter(
      (field) => !["name", "items"].includes(field),
    );
    if (unsupportedFields.length) {
      return res.status(400).json({ message: "Customer account menu contains unsupported fields" });
    }
    if (
      typeof menu.name !== "string" ||
      menu.name.trim().length === 0 ||
      menu.name.length > 120
    ) {
      return res.status(400).json({ message: "Menu name must be between 1 and 120 characters" });
    }
    if (!Array.isArray(menu.items) || menu.items.length > 25) {
      return res.status(400).json({ message: "Menu must contain no more than 25 items" });
    }

    const itemIds = new Set();
    const items = [];
    for (const item of menu.items) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return res.status(400).json({ message: "Invalid customer account menu item" });
      }
      if (Object.keys(item).some((field) => !["id", "label", "link"].includes(field))) {
        return res.status(400).json({ message: "Customer account menu item contains unsupported fields" });
      }

      const id = typeof item.id === "string" ? item.id.trim() : "";
      const label = typeof item.label === "string" ? item.label.trim() : "";
      const link = typeof item.link === "string" ? item.link.trim() : "";
      if (!id || id.length > 100 || itemIds.has(id)) {
        return res.status(400).json({ message: "Menu item IDs must be unique and valid" });
      }
      if (!label || label.length > 80) {
        return res.status(400).json({ message: "Menu item labels must be between 1 and 80 characters" });
      }
      if (link.length > 500) {
        return res.status(400).json({ message: "Menu item links cannot exceed 500 characters" });
      }
      if (link) {
        const isRelativeLink = /^\/(?!\/)/.test(link) || link.startsWith("#");
        let isWebLink = false;
        try {
          const parsedUrl = new URL(link);
          isWebLink = ["http:", "https:"].includes(parsedUrl.protocol);
        } catch {
          isWebLink = false;
        }
        if (!isRelativeLink && !isWebLink) {
          return res.status(400).json({ message: "Menu links must be relative paths or HTTP(S) URLs" });
        }
      }

      itemIds.add(id);
      items.push({ id, label, link });
    }

    req.store.set("settings.customerAccountMenu.name", menu.name.trim());
    req.store.set("settings.customerAccountMenu.items", items);
  }

  if (body.customerAccounts !== undefined) {
    const updates = body.customerAccounts;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid customer account settings" });
    }

    const allowedFields = ["signInLinks", "selfServeReturns", "storeCredit"];
    const unsupportedFields = Object.keys(updates).filter(
      (field) => !allowedFields.includes(field),
    );
    if (unsupportedFields.length) {
      return res.status(400).json({ message: "Customer account settings contain unsupported fields" });
    }
    const fieldsToUpdate = Object.entries(updates);
    if (!fieldsToUpdate.length) {
      return res.status(400).json({ message: "No customer account settings to update" });
    }
    for (const [field, value] of fieldsToUpdate) {
      if (!allowedFields.includes(field) || typeof value !== "boolean") {
        return res.status(400).json({ message: `Invalid customer account setting: ${field}` });
      }
    }
    for (const [field, value] of fieldsToUpdate) {
      req.store.set(`settings.customerAccounts.${field}`, value);
    }
    req.store.set("settings.customerAccounts.lastSavedAt", new Date());
  }

  if (body.customerPrivacy !== undefined) {
    const updates = body.customerPrivacy;
    const allowedFields = [
      "networkIntelligenceEnabled",
      "checkoutMarketingEnabled",
      "marketingDoubleOptInEnabled",
    ];
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid customer privacy settings" });
    }

    const fieldsToUpdate = Object.entries(updates);
    if (
      !fieldsToUpdate.length ||
      fieldsToUpdate.some(([field, value]) => !allowedFields.includes(field) || typeof value !== "boolean")
    ) {
      return res.status(400).json({ message: "Customer privacy settings must contain supported boolean values" });
    }

    for (const [field, value] of fieldsToUpdate) {
      req.store.set(`settings.customerPrivacy.${field}`, value);
    }
    req.store.set("settings.customerPrivacy.lastSavedAt", new Date());
  }

  if (body.domains !== undefined) {
    const updates = body.domains;
    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates) ||
      Object.keys(updates).some((field) => field !== "customDomains")
    ) {
      return res.status(400).json({ message: "Invalid domain settings" });
    }
    if (!Array.isArray(updates.customDomains) || updates.customDomains.length > 50) {
      return res.status(400).json({ message: "Custom domains must be an array with no more than 50 entries" });
    }

    const hostnames = new Set();
    const customDomains = [];
    for (const domain of updates.customDomains) {
      if (
        !domain ||
        typeof domain !== "object" ||
        Array.isArray(domain) ||
        Object.keys(domain).some((field) => field !== "hostname")
      ) {
        return res.status(400).json({ message: "Invalid custom domain entry" });
      }

      const hostname = typeof domain.hostname === "string"
        ? domain.hostname.trim().toLowerCase().replace(/\.$/, "")
        : "";
      const labels = hostname.split(".");
      const topLevelLabel = labels[labels.length - 1] || "";
      const isValidHostname =
        hostname.length <= 253 &&
        labels.length >= 2 &&
        topLevelLabel.length >= 2 &&
        /[a-z]/.test(topLevelLabel) &&
        labels.every(
          (label) =>
            label.length >= 1 &&
            label.length <= 63 &&
            /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label),
        );
      if (
        !isValidHostname ||
        hostname === "myshopify.com" ||
        hostname.endsWith(".myshopify.com")
      ) {
        return res.status(400).json({ message: "Enter a valid public domain name" });
      }
      if (hostnames.has(hostname)) {
        return res.status(400).json({ message: "Custom domains must be unique" });
      }

      hostnames.add(hostname);
      customDomains.push({ hostname });
    }

    try {
      for (const { hostname } of customDomains) {
        const assignedToAnotherStore = await Store.exists({
          _id: { $ne: req.store._id },
          "settings.domains.customDomains.hostname": hostname,
        });
        if (assignedToAnotherStore) {
          return res.status(409).json({ message: "This domain is already saved to another store" });
        }
      }
    } catch (error) {
      console.error("Could not check custom domain assignments:", error);
      return res.status(500).json({ message: "Could not save domain settings" });
    }

    req.store.set("settings.domains.customDomains", customDomains);
    req.store.set("settings.domains.lastSavedAt", new Date());
  }

  if (body.languages !== undefined) {
    const updates = body.languages;
    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates) ||
      Object.keys(updates).some((field) => field !== "locales")
    ) {
      return res.status(400).json({ message: "Invalid language settings" });
    }
    if (!Array.isArray(updates.locales) || updates.locales.length > 50) {
      return res.status(400).json({ message: "Languages must be an array with no more than 50 entries" });
    }

    const localeCodes = new Set();
    const locales = [];
    for (const locale of updates.locales) {
      if (
        !locale ||
        typeof locale !== "object" ||
        Array.isArray(locale) ||
        Object.keys(locale).some((field) => field !== "code")
      ) {
        return res.status(400).json({ message: "Invalid language entry" });
      }

      const code = typeof locale.code === "string" ? locale.code.trim().toLowerCase() : "";
      if (!/^[a-z]{2,3}(?:-[a-z]{2})?$/.test(code) || localeCodes.has(code)) {
        return res.status(400).json({ message: "Language codes must be valid and unique" });
      }
      localeCodes.add(code);
      locales.push({ code });
    }

    if (!localeCodes.has("en")) {
      return res.status(400).json({ message: "English must remain the default language" });
    }

    req.store.set("settings.languages.locales", locales);
    req.store.set("settings.languages.lastSavedAt", new Date());
  }

  if (body.locations !== undefined) {
    const updates = body.locations;
    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates) ||
      Object.keys(updates).some((field) => field !== "entries")
    ) {
      return res.status(400).json({ message: "Invalid location settings" });
    }
    if (!Array.isArray(updates.entries) || updates.entries.length > 50) {
      return res.status(400).json({ message: "Locations must be an array with no more than 50 entries" });
    }

    const locationIds = new Set();
    const entries = [];
    const stringFields = { id: 100, name: 100, address: 200, city: 100, country: 80 };
    for (const location of updates.entries) {
      const allowedFields = new Set([...Object.keys(stringFields), "active"]);
      if (
        !location ||
        typeof location !== "object" ||
        Array.isArray(location) ||
        Object.keys(location).some((field) => !allowedFields.has(field))
      ) {
        return res.status(400).json({ message: "Invalid location entry" });
      }

      const normalized = {};
      for (const [field, maxLength] of Object.entries(stringFields)) {
        const value = typeof location[field] === "string" ? location[field].trim() : "";
        if (!value || value.length > maxLength) {
          return res.status(400).json({ message: `Location ${field} must be between 1 and ${maxLength} characters` });
        }
        normalized[field] = value;
      }
      if (locationIds.has(normalized.id)) {
        return res.status(400).json({ message: "Location IDs must be unique" });
      }
      if (typeof location.active !== "boolean") {
        return res.status(400).json({ message: "Location active status must be a boolean" });
      }

      locationIds.add(normalized.id);
      entries.push({ ...normalized, active: location.active });
    }

    req.store.set("settings.locations.entries", entries);
    req.store.set("settings.locations.lastSavedAt", new Date());
  }

  if (body.notifications !== undefined) {
    const updates = body.notifications;
    const allowedFields = new Set([
      "senderEmail",
      "customerNotificationsEnabled",
      "staffNotificationsEnabled",
      "fulfillmentNotificationsEnabled",
    ]);
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid notification settings" });
    }

    const fieldsToUpdate = Object.entries(updates);
    if (!fieldsToUpdate.length) {
      return res.status(400).json({ message: "No notification settings to update" });
    }
    for (const [field, value] of fieldsToUpdate) {
      if (!allowedFields.has(field)) {
        return res.status(400).json({ message: `Unsupported notification setting: ${field}` });
      }
      if (field === "senderEmail") {
        if (
          typeof value !== "string" ||
          value.length > 254 ||
          (value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
        ) {
          return res.status(400).json({ message: "Enter a valid sender email" });
        }
      } else if (typeof value !== "boolean") {
        return res.status(400).json({ message: `Invalid notification setting: ${field}` });
      }
    }

    for (const [field, value] of fieldsToUpdate) {
      req.store.set(
        `settings.notifications.${field}`,
        field === "senderEmail" ? value.trim().toLowerCase() : value,
      );
    }
    req.store.set("settings.notifications.lastSavedAt", new Date());
  }

  if (body.customerEvents !== undefined) {
    const updates = body.customerEvents;
    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates) ||
      Object.keys(updates).some((field) => field !== "pixels")
    ) {
      return res.status(400).json({ message: "Invalid customer events settings" });
    }
    if (!Array.isArray(updates.pixels) || updates.pixels.length > 50) {
      return res.status(400).json({ message: "Pixels must be an array with no more than 50 entries" });
    }

    const pixelIds = new Set();
    const allowedProviders = new Set(["meta", "google", "custom"]);
    const normalizedPixels = [];
    for (const pixel of updates.pixels) {
      const allowedFields = new Set([
        "id",
        "name",
        "provider",
        "pixelId",
        "webEnabled",
        "serverEnabled",
        "dataSharing",
        "active",
      ]);
      if (!pixel || typeof pixel !== "object" || Array.isArray(pixel)) {
        return res.status(400).json({ message: "Invalid pixel configuration" });
      }
      if (Object.keys(pixel).some((field) => !allowedFields.has(field))) {
        return res.status(400).json({ message: "Pixel configuration contains unsupported fields" });
      }

      const id = typeof pixel.id === "string" ? pixel.id.trim() : "";
      const name = typeof pixel.name === "string" ? pixel.name.trim() : "";
      const provider = pixel.provider;
      const pixelId = typeof pixel.pixelId === "string" ? pixel.pixelId.trim() : "";
      const dataSharing = pixel.dataSharing;
      if (!id || id.length > 100 || pixelIds.has(id)) {
        return res.status(400).json({ message: "Pixel IDs must be unique and valid" });
      }
      if (!name || name.length > 80) {
        return res.status(400).json({ message: "Pixel names must be between 1 and 80 characters" });
      }
      if (!allowedProviders.has(provider)) {
        return res.status(400).json({ message: "Invalid pixel provider" });
      }
      if (pixelId.length > 160) {
        return res.status(400).json({ message: "Pixel ID cannot exceed 160 characters" });
      }
      if (!["standard", "optimized"].includes(dataSharing)) {
        return res.status(400).json({ message: "Invalid pixel data sharing setting" });
      }
      for (const field of ["webEnabled", "serverEnabled", "active"]) {
        if (typeof pixel[field] !== "boolean") {
          return res.status(400).json({ message: `Pixel ${field} must be a boolean` });
        }
      }

      pixelIds.add(id);
      normalizedPixels.push({
        id,
        name,
        provider,
        pixelId,
        webEnabled: pixel.webEnabled,
        serverEnabled: pixel.serverEnabled,
        dataSharing,
        active: pixel.active,
      });
    }

    req.store.set("settings.customerEvents.pixels", normalizedPixels);
  }

  if (body.checkout !== undefined) {
    const updates = body.checkout;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid checkout settings" });
    }

    const enumFields = {
      contactMethod: ["phone_or_email", "email"],
      "customerInformation.fullName": [
        "last_name_only",
        "first_and_last",
        "omit",
      ],
      "customerInformation.companyName": ["omit", "optional", "required"],
      "customerInformation.addressLine2": ["omit", "optional", "required"],
      "customerInformation.shippingAddressPhone": [
        "omit",
        "optional",
        "required",
      ],
      "marketingOptIn.email": [
        "none",
        "checkout_and_signin",
        "checkout",
        "signin",
      ],
      "marketingOptIn.sms": [
        "none",
        "checkout_and_signin",
        "checkout",
        "signin",
      ],
      "marketingOptIn.whatsapp": [
        "none",
        "checkout_and_signin",
        "checkout",
        "signin",
      ],
      addressCollection: ["shipping_and_billing", "shipping_only"],
    };
    const booleanFields = new Set([
      "showShopTracking",
      "requireSignIn",
      "tippingEnabled",
      "addToCartLimit",
    ]);
    const allowedFields = new Set([
      ...Object.keys(enumFields),
      ...booleanFields,
      "language",
    ]);
    const fieldsToUpdate = [];

    for (const [field, value] of Object.entries(updates)) {
      if (field === "customerInformation" || field === "marketingOptIn") {
        if (!value || typeof value !== "object" || Array.isArray(value)) {
          return res.status(400).json({ message: `Invalid checkout ${field}` });
        }
        for (const [nestedField, nestedValue] of Object.entries(value)) {
          const path = `${field}.${nestedField}`;
          if (!allowedFields.has(path)) {
            return res.status(400).json({ message: `Invalid checkout setting: ${path}` });
          }
          const options = enumFields[path];
          if (!options || !options.includes(nestedValue)) {
            return res.status(400).json({ message: `Invalid checkout setting: ${path}` });
          }
          fieldsToUpdate.push([path, nestedValue]);
        }
        continue;
      }

      if (!allowedFields.has(field)) {
        return res.status(400).json({ message: `Invalid checkout setting: ${field}` });
      }
      if (enumFields[field]) {
        if (!enumFields[field].includes(value)) {
          return res.status(400).json({ message: `Invalid checkout setting: ${field}` });
        }
      } else if (booleanFields.has(field)) {
        if (typeof value !== "boolean") {
          return res.status(400).json({ message: `Invalid checkout setting: ${field}` });
        }
      } else if (typeof value !== "string" || value.trim().length === 0 || value.length > 80) {
        return res.status(400).json({ message: "Invalid checkout language" });
      }
      fieldsToUpdate.push([field, typeof value === "string" ? value.trim() : value]);
    }

    if (fieldsToUpdate.length === 0) {
      return res.status(400).json({ message: "No checkout settings to update" });
    }
    for (const [field, value] of fieldsToUpdate) {
      req.store.set(`settings.checkout.${field}`, value);
    }
    req.store.set("settings.checkout.lastSavedAt", new Date());
  }

  if (body.orderProcessing !== undefined) {
    const updates = body.orderProcessing;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid order processing settings" });
    }
    const allowedFields = new Set(["fulfill", "notify", "fraud", "archive"]);
    const fieldsToUpdate = Object.entries(updates);
    if (!fieldsToUpdate.length) {
      return res.status(400).json({ message: "No order processing settings to update" });
    }

    for (const [field, value] of fieldsToUpdate) {
      if (!allowedFields.has(field)) {
        return res.status(400).json({ message: `Unsupported order processing setting: ${field}` });
      }
      if (field === "fulfill") {
        if (!["all", "gift", "none"].includes(value)) {
          return res.status(400).json({ message: "Invalid order fulfillment setting" });
        }
      } else if (typeof value !== "boolean") {
        return res.status(400).json({ message: `Invalid ${field} setting` });
      }
    }

    for (const [field, value] of fieldsToUpdate) {
      req.store.set(`settings.orderProcessing.${field}`, value);
    }
  }

  if (body.payments !== undefined) {
    const updates = body.payments;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid payment settings" });
    }

    const allowedFields = new Set([
      "captureMethod",
      "manualMethods",
      "giftCardExpirationDays",
      "appleWalletPassesEnabled",
    ]);
    const entries = Object.entries(updates);
    if (!entries.length) {
      return res.status(400).json({ message: "No payment settings to update" });
    }

    const fieldsToUpdate = [];
    for (const [field, value] of entries) {
      if (!allowedFields.has(field)) {
        return res.status(400).json({ message: `Unsupported payment setting: ${field}` });
      }
      if (field === "captureMethod") {
        if (!["automatic", "manual"].includes(value)) {
          return res.status(400).json({ message: "Invalid payment capture method" });
        }
        fieldsToUpdate.push([field, value]);
      } else if (field === "manualMethods") {
        if (!Array.isArray(value) || value.length > 10) {
          return res.status(400).json({ message: "Manual payment methods must be a list of up to 10 names" });
        }
        const normalizedMethods = [];
        const methodNames = new Set();
        for (const method of value) {
          if (typeof method !== "string" || !method.trim() || method.trim().length > 80) {
            return res.status(400).json({ message: "Manual payment method names must be between 1 and 80 characters" });
          }
          const normalized = method.trim();
          const comparisonKey = normalized.toLowerCase();
          if (methodNames.has(comparisonKey)) {
            return res.status(400).json({ message: "Manual payment method names must be unique" });
          }
          methodNames.add(comparisonKey);
          normalizedMethods.push(normalized);
        }
        fieldsToUpdate.push([field, normalizedMethods]);
      } else if (field === "giftCardExpirationDays") {
        if (!Number.isInteger(value) || value < 0 || value > 3650) {
          return res.status(400).json({ message: "Gift card expiration must be 0 to 3650 days" });
        }
        fieldsToUpdate.push([field, value]);
      } else if (typeof value !== "boolean") {
        return res.status(400).json({ message: "Apple Wallet passes setting must be a boolean" });
      } else {
        fieldsToUpdate.push([field, value]);
      }
    }

    for (const [field, value] of fieldsToUpdate) {
      req.store.set(`settings.payments.${field}`, value);
    }
    req.store.set("settings.payments.lastSavedAt", new Date());
  }

  if (body.policies !== undefined) {
    const updates = body.policies;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid policy drafts" });
    }

    const allowedFields = new Set(["written", "defaultRules", "additionalRules"]);
    const entries = Object.entries(updates);
    if (!entries.length) {
      return res.status(400).json({ message: "No policy drafts to update" });
    }

    const writtenPolicyKeys = new Set([
      "returnRefund",
      "privacy",
      "terms",
      "shipping",
      "contact",
      "legalNotice",
    ]);
    const fieldsToUpdate = [];
    for (const [field, value] of entries) {
      if (!allowedFields.has(field)) {
        return res.status(400).json({ message: `Unsupported policy draft field: ${field}` });
      }

      if (field === "written") {
        if (!value || typeof value !== "object" || Array.isArray(value)) {
          return res.status(400).json({ message: "Invalid written policy drafts" });
        }
        const writtenEntries = Object.entries(value);
        if (!writtenEntries.length) {
          return res.status(400).json({ message: "No written policy drafts to update" });
        }
        for (const [key, content] of writtenEntries) {
          if (!writtenPolicyKeys.has(key)) {
            return res.status(400).json({ message: `Unsupported written policy: ${key}` });
          }
          if (typeof content !== "string" || content.length > 50000) {
            return res.status(400).json({ message: `${key} policy draft must be text of up to 50000 characters` });
          }
          fieldsToUpdate.push([`written.${key}`, content]);
        }
        continue;
      }

      if (field === "defaultRules") {
        if (typeof value !== "string" || value.length > 50000) {
          return res.status(400).json({ message: "Default rules draft must be text of up to 50000 characters" });
        }
        fieldsToUpdate.push([field, value]);
        continue;
      }

      if (!Array.isArray(value) || value.length > 20) {
        return res.status(400).json({ message: "Additional policy rules must be a list of up to 20 rules" });
      }
      const ruleTitles = new Set();
      const normalizedRules = [];
      for (const rule of value) {
        if (!rule || typeof rule !== "object" || Array.isArray(rule)) {
          return res.status(400).json({ message: "Invalid additional policy rule" });
        }
        const ruleFields = Object.keys(rule);
        if (ruleFields.some((ruleField) => !["title", "content"].includes(ruleField))) {
          return res.status(400).json({ message: "Unsupported additional policy rule field" });
        }
        const title = typeof rule.title === "string" ? rule.title.trim() : "";
        if (!title || title.length > 100) {
          return res.status(400).json({ message: "Policy rule titles must be between 1 and 100 characters" });
        }
        if (typeof rule.content !== "string" || rule.content.length > 5000) {
          return res.status(400).json({ message: "Policy rule content must be text of up to 5000 characters" });
        }
        const titleKey = title.toLowerCase();
        if (ruleTitles.has(titleKey)) {
          return res.status(400).json({ message: "Policy rule titles must be unique" });
        }
        ruleTitles.add(titleKey);
        normalizedRules.push({ title, content: rule.content });
      }
      fieldsToUpdate.push([field, normalizedRules]);
    }

    for (const [field, value] of fieldsToUpdate) {
      req.store.set(`settings.policies.${field}`, value);
    }
    req.store.set("settings.policies.lastSavedAt", new Date());
  }

  if (body.roles !== undefined) {
    const updates = body.roles;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid role catalog" });
    }

    const updateFields = Object.keys(updates);
    if (updateFields.length !== 1 || updateFields[0] !== "customRoles") {
      return res.status(400).json({ message: "Only custom role catalog entries can be changed" });
    }
    if (!Array.isArray(updates.customRoles) || updates.customRoles.length > 50) {
      return res.status(400).json({ message: "Custom roles must be a list of up to 50 entries" });
    }

    const roleNames = new Set(
      DEFAULT_STORE_ROLES.map((role) => role.name.toLowerCase()),
    );
    const roleIds = new Set(DEFAULT_STORE_ROLES.map((role) => role.id));
    const customRoles = [];
    for (const role of updates.customRoles) {
      if (!role || typeof role !== "object" || Array.isArray(role)) {
        return res.status(400).json({ message: "Invalid custom role entry" });
      }
      if (Object.keys(role).some((field) => !["id", "name", "category"].includes(field))) {
        return res.status(400).json({ message: "Unsupported custom role field" });
      }

      const name = typeof role.name === "string" ? role.name.trim() : "";
      const category = role.category;
      if (!name || name.length > 80) {
        return res.status(400).json({ message: "Role names must be between 1 and 80 characters" });
      }
      if (!["Organization", "Store", "Point of Sale"].includes(category)) {
        return res.status(400).json({ message: "Invalid custom role category" });
      }
      const nameKey = name.toLowerCase();
      if (roleNames.has(nameKey)) {
        return res.status(400).json({ message: "Role names must be unique" });
      }

      const id = role.id === undefined ? randomUUID() : role.id;
      if (
        typeof id !== "string" ||
        !/^[a-zA-Z0-9_-]{1,80}$/.test(id) ||
        roleIds.has(id)
      ) {
        return res.status(400).json({ message: "Invalid or duplicate custom role ID" });
      }

      roleNames.add(nameKey);
      roleIds.add(id);
      customRoles.push({ id, name, category });
    }

    req.store.set("settings.roles.customRoles", customRoles);
    req.store.set("settings.roles.lastSavedAt", new Date());
  }

  if (body.salesChannels !== undefined) {
    const updates = body.salesChannels;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid sales channel settings" });
    }
    if (
      Object.keys(updates).length !== 1 ||
      !Array.isArray(updates.entries) ||
      updates.entries.length !== DEFAULT_SALES_CHANNELS.length
    ) {
      return res.status(400).json({ message: "Provide the complete sales channel catalog" });
    }

    const supportedIds = new Set(DEFAULT_SALES_CHANNELS.map((channel) => channel.id));
    const seenIds = new Set();
    const normalizedChannels = [];
    for (const channel of updates.entries) {
      if (!channel || typeof channel !== "object" || Array.isArray(channel)) {
        return res.status(400).json({ message: "Invalid sales channel entry" });
      }
      if (Object.keys(channel).some((field) => !["id", "listed"].includes(field))) {
        return res.status(400).json({ message: "Unsupported sales channel field" });
      }
      if (!supportedIds.has(channel.id) || seenIds.has(channel.id)) {
        return res.status(400).json({ message: "Unknown or duplicate sales channel" });
      }
      if (typeof channel.listed !== "boolean") {
        return res.status(400).json({ message: "Sales channel listed status must be a boolean" });
      }
      seenIds.add(channel.id);
      normalizedChannels.push({ id: channel.id, listed: channel.listed });
    }
    if (seenIds.size !== supportedIds.size) {
      return res.status(400).json({ message: "Provide every supported sales channel" });
    }

    req.store.set("settings.salesChannels.entries", normalizedChannels);
    req.store.set("settings.salesChannels.lastSavedAt", new Date());
  }

  if (body.taxesAndDuties !== undefined) {
    const updates = body.taxesAndDuties;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid taxes and duties settings" });
    }

    const allowedFields = new Set([
      "regions",
      "includeTaxInPrice",
      "chargeTaxOnShipping",
      "chargeVatOnDigitalGoods",
      "dutiesAtCheckout",
    ]);
    const entries = Object.entries(updates);
    if (!entries.length) {
      return res.status(400).json({ message: "No taxes and duties settings to update" });
    }

    const fieldsToUpdate = [];
    for (const [field, value] of entries) {
      if (!allowedFields.has(field)) {
        return res.status(400).json({ message: `Unsupported taxes and duties setting: ${field}` });
      }
      if (field === "regions") {
        if (!Array.isArray(value) || value.length > TAX_REGION_CODES.length) {
          return res.status(400).json({ message: "Tax regions must be a list of supported regions" });
        }
        const selectedRegions = new Set();
        for (const region of value) {
          if (!TAX_REGION_CODES.includes(region) || selectedRegions.has(region)) {
            return res.status(400).json({ message: "Tax regions contain an unsupported or duplicate region" });
          }
          selectedRegions.add(region);
        }
        fieldsToUpdate.push([field, [...selectedRegions]]);
      } else if (typeof value !== "boolean") {
        return res.status(400).json({ message: `${field} must be a boolean` });
      } else {
        fieldsToUpdate.push([field, value]);
      }
    }

    for (const [field, value] of fieldsToUpdate) {
      req.store.set(`settings.taxesAndDuties.${field}`, value);
    }
    req.store.set("settings.taxesAndDuties.lastSavedAt", new Date());
  }

  try {
    await req.store.save();
    return getGeneralSettings(req, res);
  } catch (error) {
    console.error("Could not save general store settings:", error);
    return res.status(500).json({ message: "Could not save store settings" });
  }
};

const generateCollaboratorRequestCode = async (req, res) => {
  if (String(req.store.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only the store owner can manage collaborator request codes" });
  }

  const code = String(randomInt(10000000, 100000000));
  const generatedAt = new Date();
  req.store.set("settings.security.collaboratorRequestCode", code);
  req.store.set("settings.security.collaboratorCodeGeneratedAt", generatedAt);

  try {
    await req.store.save();
    return res.json({ collaboratorRequestCode: code, generatedAt });
  } catch (error) {
    console.error("Could not generate collaborator request code:", error);
    return res.status(500).json({ message: "Could not generate collaborator request code" });
  }
};

const revokeCollaboratorRequestCode = async (req, res) => {
  if (String(req.store.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: "Only the store owner can manage collaborator request codes" });
  }

  req.store.set("settings.security.collaboratorRequestCode", "");
  req.store.set("settings.security.collaboratorCodeGeneratedAt", null);
  try {
    await req.store.save();
    return res.json({ collaboratorRequestCode: "", collaboratorCodeGeneratedAt: null });
  } catch (error) {
    console.error("Could not revoke collaborator request code:", error);
    return res.status(500).json({ message: "Could not revoke collaborator request code" });
  }
};

module.exports = {
  listStores,
  addStore,
  deleteStore,
  getGeneralSettings,
  patchGeneralSettings,
  generateCollaboratorRequestCode,
  revokeCollaboratorRequestCode,
  getOnboarding,
  patchOnboarding,
  getMarkets,
  patchMarkets,
};
