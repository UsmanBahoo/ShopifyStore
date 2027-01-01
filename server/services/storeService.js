const crypto = require("crypto");
const User = require("../model/User");
const Store = require("../model/Store");
const BlogPost = require("../model/BlogPost");
const Collection = require("../model/Collection");
const Customer = require("../model/Customer");
const MetaField = require("../model/MetaField");
const Order = require("../model/Order");
const Product = require("../model/Product");
const Theme = require("../model/Theme");

const legacyModels = [BlogPost, Collection, Customer, MetaField, Order, Product, Theme];
let storeIndexMigration;

function createHandle(name) {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `${slug || "store"}-${crypto.randomBytes(3).toString("hex")}`;
}

async function ensureDefaultStore(user) {
  if (user.storeSetupCompleted === false) return null;
  await removeLegacyStoreIndex();
  let store = await Store.findOne({ owner: user._id, isDefault: true });
  if (!store) {
    const firstUser = await User.findOne().sort({ createdAt: 1, _id: 1 }).select("_id");
    const isLegacyOwner = firstUser && String(firstUser._id) === String(user._id);
    try {
      store = await Store.create({
        owner: user._id,
        name: isLegacyOwner
          ? "Argan Deluxe"
          : `${String(user.name || "My").slice(0, 74)} Store`,
        handle: createHandle(isLegacyOwner ? "Argan Deluxe" : user.name || "My Store"),
        isDefault: true,
        legacyDataMigrated: !isLegacyOwner,
        settings: {
          contact: { email: user.email || "" },
          businessDetails: { name: user.name || "" },
        },
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      store = await Store.findOne({ owner: user._id, isDefault: true });
      if (!store) throw error;
    }
  }

  if (store.legacyDataMigrated) return store;

  const firstUser = await User.findOne().sort({ createdAt: 1, _id: 1 }).select("_id");
  const isLegacyOwner = firstUser && String(firstUser._id) === String(user._id);
  if (!isLegacyOwner) {
    store.legacyDataMigrated = true;
    await store.save();
    return store;
  }
  if (!store.legacyDataMigrated) {
    await migrateLegacyData(store);
    store.legacyDataMigrated = true;
    await store.save();
  }

  return store;
}

async function dropLegacyUniqueIndex(model, indexName) {
  let indexes;
  try {
    indexes = await model.collection.indexes();
  } catch (error) {
    if (error.code === 26 || error.codeName === "NamespaceNotFound") return;
    throw error;
  }
  if (indexes.some((index) => index.name === indexName)) {
    try {
      await model.collection.dropIndex(indexName);
    } catch (error) {
      if (error.code !== 27 && error.codeName !== "IndexNotFound") throw error;
    }
  }
}

async function removeLegacyStoreIndex() {
  if (!storeIndexMigration) {
    storeIndexMigration = dropLegacyUniqueIndex(Store, "slug_1").catch((error) => {
      storeIndexMigration = null;
      throw error;
    });
  }
  await storeIndexMigration;
}

async function migrateLegacyData(store) {
  await Promise.all([
    dropLegacyUniqueIndex(Customer, "email_1"),
    dropLegacyUniqueIndex(Theme, "slug_1"),
  ]);
  await Promise.all(
    legacyModels.map((model) =>
      model.updateMany(
        { $or: [{ storeId: { $exists: false } }, { storeId: null }] },
        { $set: { storeId: store._id } },
      ),
    ),
  );
  await Promise.all([
    Customer.collection.createIndex(
      { storeId: 1, email: 1 },
      {
        unique: true,
        partialFilterExpression: { storeId: { $type: "objectId" } },
      },
    ),
    Theme.collection.createIndex({ storeId: 1, slug: 1 }, { unique: true }),
  ]);
}

async function createStore(owner, name, setupGoals = []) {
  await removeLegacyStoreIndex();
  const normalizedName = name.trim();
  const escapedName = normalizedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const duplicate = await Store.exists({
    owner: owner._id,
    name: { $regex: `^${escapedName}$`, $options: "i" },
  });
  if (duplicate) {
    const error = new Error("A store with this name already exists");
    error.code = "STORE_NAME_CONFLICT";
    throw error;
  }

  return Store.create({
    owner: owner._id,
    name: normalizedName,
    handle: createHandle(name),
    isDefault: owner.storeSetupCompleted === false,
    setupGoals,
    settings: {
      contact: { email: owner.email || "" },
      businessDetails: { name: owner.name || "" },
    },
  });
}

async function getPublicStore(handle) {
  if (handle) return Store.findOne({ handle: String(handle).toLowerCase() });
  const firstUser = await User.findOne().sort({ createdAt: 1, _id: 1 });
  if (!firstUser) return null;
  return ensureDefaultStore(firstUser);
}

module.exports = { createHandle, createStore, ensureDefaultStore, getPublicStore };
