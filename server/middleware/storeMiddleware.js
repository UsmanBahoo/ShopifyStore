const mongoose = require("mongoose");
const Store = require("../model/Store");
const storeService = require("../services/storeService");
const { protect } = require("./authMiddleware");

const optionalProtect = (req, res, next) => {
  if (!req.headers.authorization) return next();
  return protect(req, res, next);
};

const resolveStore = async (req, res, next, { allowMissing = false } = {}) => {
  try {
    if (req.user) {
      const defaultStore = await storeService.ensureDefaultStore(req.user);
      const requestedId = req.get("x-store-id");
      if (requestedId) {
        if (!mongoose.isValidObjectId(requestedId)) {
          return res.status(400).json({ message: "Invalid store id" });
        }
        const store = await Store.findOne({ _id: requestedId, owner: req.user._id });
        if (!store) return res.status(404).json({ message: "Store not found" });
        req.store = store;
      } else {
        if (!defaultStore) {
          if (allowMissing) {
            req.store = null;
            return next();
          }
          return res.status(409).json({
            message: "Create a store to continue",
            code: "STORE_SETUP_REQUIRED",
          });
        }
        req.store = defaultStore;
      }
    } else {
      const handle = req.query.store || req.get("x-store-handle");
      const store = await storeService.getPublicStore(handle);
      if (!store) {
        return res.status(404).json({ message: "Store not found. Provide a valid store handle." });
      }
      req.store = store;
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { optionalProtect, resolveStore };
