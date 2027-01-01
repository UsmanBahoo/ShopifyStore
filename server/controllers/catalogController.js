const mongoose = require("mongoose");
const Catalog = require("../model/Catalog");
const Product = require("../model/Product");

async function validateProducts(productIds, storeId) {
  if (!Array.isArray(productIds) || productIds.length === 0) return true;
  const ids = [...new Set(productIds.map(String))];
  if (ids.some((id) => !mongoose.isValidObjectId(id))) return false;
  return (await Product.countDocuments({ _id: { $in: ids }, storeId })) === ids.length;
}

async function getCatalogs(req, res) {
  try {
    const search = String(req.query.search || "").trim();
    const filter = { storeId: req.store._id };
    if (search) filter.title = { $regex: search, $options: "i" };
    const catalogs = await Catalog.find(filter)
      .populate("products", "title price imageUrl media")
      .populate("excludedProducts", "title price imageUrl media")
      .sort({ createdAt: -1 });
    res.json({ count: catalogs.length, catalogs });
  } catch (error) {
    res.status(500).json({ message: "Could not load catalogs" });
  }
}

async function getCatalog(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid catalog ID" });
  }
  const catalog = await Catalog.findOne({
    _id: req.params.id,
    storeId: req.store._id,
  })
    .populate("products", "title price imageUrl media")
    .populate("excludedProducts", "title price imageUrl media");
  if (!catalog) return res.status(404).json({ message: "Catalog not found" });
  res.json({ catalog });
}

async function createCatalog(req, res) {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  if (!title || title.length > 255) {
    return res.status(400).json({ message: "Catalog title is required" });
  }
  if (!await validateProducts(req.body.products, req.store._id)
    || !await validateProducts(req.body.excludedProducts, req.store._id)) {
    return res.status(400).json({ message: "Catalog products must belong to this store" });
  }

  const adjustment = Number(req.body.priceAdjustment || 0);
  if (!Number.isFinite(adjustment) || adjustment < 0 || adjustment > 100) {
    return res.status(400).json({ message: "Price adjustment must be between 0 and 100" });
  }

  try {
    const catalog = await Catalog.create({
      storeId: req.store._id,
      title,
      status: ["Active", "Draft"].includes(req.body.status) ? req.body.status : "Active",
      markets: Array.isArray(req.body.markets)
        ? [...new Set(req.body.markets.filter((market) => typeof market === "string").map((market) => market.trim()).filter(Boolean))]
        : [],
      currency: typeof req.body.currency === "string" ? req.body.currency.slice(0, 100) : "Store currency",
      priceAdjustment: adjustment,
      adjustmentDirection: req.body.adjustmentDirection === "Increase" ? "Increase" : "Decrease",
      includeCompareAt: req.body.includeCompareAt !== false,
      autoInclude: req.body.autoInclude !== false,
      products: Array.isArray(req.body.products) ? req.body.products : [],
      excludedProducts: Array.isArray(req.body.excludedProducts) ? req.body.excludedProducts : [],
    });
    res.status(201).json({ message: "Catalog created", catalog });
  } catch (error) {
    res.status(500).json({ message: "Could not create catalog" });
  }
}

async function updateCatalog(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid catalog ID" });
  }
  try {
    const catalog = await Catalog.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!catalog) return res.status(404).json({ message: "Catalog not found" });

    if (req.body.title !== undefined) {
      const title = String(req.body.title).trim();
      if (!title || title.length > 255) {
        return res.status(400).json({ message: "Catalog title is required" });
      }
      catalog.title = title;
    }
    if (req.body.status !== undefined) {
      if (!["Active", "Draft"].includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid catalog status" });
      }
      catalog.status = req.body.status;
    }
    if (Array.isArray(req.body.markets)) catalog.markets = req.body.markets;
    if (typeof req.body.currency === "string") catalog.currency = req.body.currency;
    if (req.body.priceAdjustment !== undefined) {
      const adjustment = Number(req.body.priceAdjustment);
      if (!Number.isFinite(adjustment) || adjustment < 0 || adjustment > 100) {
        return res.status(400).json({ message: "Price adjustment must be between 0 and 100" });
      }
      catalog.priceAdjustment = adjustment;
    }
    if (req.body.adjustmentDirection !== undefined) {
      catalog.adjustmentDirection = req.body.adjustmentDirection === "Increase" ? "Increase" : "Decrease";
    }
    if (typeof req.body.includeCompareAt === "boolean") catalog.includeCompareAt = req.body.includeCompareAt;
    if (typeof req.body.autoInclude === "boolean") catalog.autoInclude = req.body.autoInclude;
    for (const field of ["products", "excludedProducts"]) {
      if (Array.isArray(req.body[field])) {
        if (!await validateProducts(req.body[field], req.store._id)) {
          return res.status(400).json({ message: "Catalog products must belong to this store" });
        }
        catalog[field] = req.body[field];
      }
    }
    await catalog.save();
    res.json({ message: "Catalog updated", catalog });
  } catch (error) {
    res.status(500).json({ message: "Could not update catalog" });
  }
}

async function deleteCatalog(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid catalog ID" });
  }
  const deleted = await Catalog.findOneAndDelete({
    _id: req.params.id,
    storeId: req.store._id,
  });
  if (!deleted) return res.status(404).json({ message: "Catalog not found" });
  res.json({ message: "Catalog deleted" });
}

module.exports = {
  getCatalogs,
  getCatalog,
  createCatalog,
  updateCatalog,
  deleteCatalog,
};
