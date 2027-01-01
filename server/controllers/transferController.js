const mongoose = require("mongoose");
const Transfer = require("../model/Transfer");
const Product = require("../model/Product");

function getLocations(store) {
  const entries = store.settings?.locations?.entries || [];
  if (entries.length) {
    return entries.map((location) => ({
      id: location.id,
      name: location.name,
    }));
  }
  return [{ id: "main", name: "Main location" }];
}

function normalizeLocation(location, fallbackName) {
  if (!location || typeof location !== "object") {
    return { id: "", name: fallbackName };
  }
  return {
    id: typeof location.id === "string" ? location.id.trim() : "",
    name: typeof location.name === "string" && location.name.trim()
      ? location.name.trim()
      : fallbackName,
  };
}

async function prepareItems(items, storeId) {
  if (!Array.isArray(items) || items.length > 500) {
    return { error: "Items must contain at most 500 entries" };
  }
  const prepared = [];
  for (const item of items) {
    if (!mongoose.isValidObjectId(item.product)) {
      return { error: "Invalid product ID" };
    }
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { error: "Transfer quantities must be positive whole numbers" };
    }
    const product = await Product.findOne({ _id: item.product, storeId });
    if (!product) return { error: "Product not found" };

    let title = product.title;
    let sku = product.sku || "";
    if (item.variantId) {
      if (!mongoose.isValidObjectId(item.variantId)) {
        return { error: "Invalid variant ID" };
      }
      const variant = product.variants.id(item.variantId);
      if (!variant) return { error: "Variant not found" };
      title = `${product.title} - ${variant.title || variant.option || "Variant"}`;
      sku = variant.sku || "";
    }

    prepared.push({
      product: product._id,
      variantId: item.variantId || null,
      title,
      sku,
      quantity,
    });
  }
  return { prepared };
}

async function getTransfers(req, res) {
  try {
    const status = String(req.query.status || "").trim();
    const filter = { storeId: req.store._id };
    if (["Draft", "In Transit", "Received", "Cancelled"].includes(status)) {
      filter.status = status;
    }
    const transfers = await Transfer.find(filter)
      .populate("items.product", "title imageUrl")
      .sort({ createdAt: -1 });
    res.json({
      locations: getLocations(req.store),
      count: transfers.length,
      transfers,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load transfers" });
  }
}

async function getTransfer(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid transfer ID" });
  }
  const transfer = await Transfer.findOne({
    _id: req.params.id,
    storeId: req.store._id,
  }).populate("items.product", "title imageUrl");
  if (!transfer) return res.status(404).json({ message: "Transfer not found" });
  res.json({ transfer });
}

async function createTransfer(req, res) {
  try {
    const locations = getLocations(req.store);
    const origin = normalizeLocation(req.body.origin, locations[0]?.name || "Main location");
    const destination = normalizeLocation(req.body.destination, "Destination");
    if (!origin.name || !destination.name) {
      return res.status(400).json({ message: "Origin and destination are required" });
    }
    if (origin.id && destination.id && origin.id === destination.id) {
      return res.status(400).json({ message: "Origin and destination must be different" });
    }

    const itemResult = await prepareItems(req.body.items || [], req.store._id);
    if (itemResult.error) return res.status(400).json({ message: itemResult.error });

    const tags = Array.isArray(req.body.tags)
      ? req.body.tags
      : typeof req.body.tags === "string"
        ? req.body.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
        : [];
    const transfer = await Transfer.create({
      storeId: req.store._id,
      referenceName: String(req.body.referenceName || "").trim().slice(0, 200),
      note: String(req.body.note || "").trim().slice(0, 5000),
      tags: [...new Set(tags.map((tag) => String(tag).trim()).filter(Boolean))],
      origin,
      destination,
      status: req.body.status === "In Transit" ? "In Transit" : "Draft",
      shipmentDate: req.body.shipmentDate ? new Date(req.body.shipmentDate) : null,
      expectedDate: req.body.expectedDate ? new Date(req.body.expectedDate) : null,
      items: itemResult.prepared,
    });
    res.status(201).json({ message: "Transfer created", transfer });
  } catch (error) {
    res.status(500).json({ message: "Could not create transfer" });
  }
}

async function updateTransfer(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid transfer ID" });
  }
  try {
    const transfer = await Transfer.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!transfer) return res.status(404).json({ message: "Transfer not found" });

    if (req.body.status !== undefined) {
      if (!["Draft", "In Transit", "Received", "Cancelled"].includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid transfer status" });
      }
      transfer.status = req.body.status;
    }
    if (req.body.referenceName !== undefined) {
      transfer.referenceName = String(req.body.referenceName).trim().slice(0, 200);
    }
    if (req.body.note !== undefined) {
      transfer.note = String(req.body.note).trim().slice(0, 5000);
    }
    if (Array.isArray(req.body.tags)) {
      transfer.tags = [...new Set(req.body.tags.map((tag) => String(tag).trim()).filter(Boolean))];
    }
    if (req.body.origin) transfer.origin = normalizeLocation(req.body.origin, transfer.origin.name);
    if (req.body.destination) {
      transfer.destination = normalizeLocation(req.body.destination, transfer.destination.name);
    }
    if (Array.isArray(req.body.items)) {
      const itemResult = await prepareItems(req.body.items, req.store._id);
      if (itemResult.error) return res.status(400).json({ message: itemResult.error });
      transfer.items = itemResult.prepared;
    }
    await transfer.save();
    res.json({ message: "Transfer updated", transfer });
  } catch (error) {
    res.status(500).json({ message: "Could not update transfer" });
  }
}

async function deleteTransfer(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid transfer ID" });
  }
  const deleted = await Transfer.findOneAndDelete({
    _id: req.params.id,
    storeId: req.store._id,
  });
  if (!deleted) return res.status(404).json({ message: "Transfer not found" });
  res.json({ message: "Transfer deleted" });
}

module.exports = {
  getTransfers,
  getTransfer,
  createTransfer,
  updateTransfer,
  deleteTransfer,
};
