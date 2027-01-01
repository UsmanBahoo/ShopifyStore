const mongoose = require("mongoose");
const Product = require("../model/Product");

function getLocation(store) {
  const locations = store.settings?.locations?.entries || [];
  const active = locations.find((location) => location.active) || locations[0];
  return active
    ? {
        id: active.id,
        name: active.name,
        address: active.address,
        city: active.city,
        country: active.country,
      }
    : {
        id: "main",
        name: "Main location",
        address: "",
        city: "",
        country: "",
      };
}

async function getInventory(req, res) {
  try {
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();
    const filter = { storeId: req.store._id };
    if (search) filter.title = { $regex: search, $options: "i" };
    if (status && ["Active", "Draft", "Archived"].includes(status)) filter.status = status;

    const products = await Product.find(filter).sort({ title: 1 });
    const rows = [];
    for (const product of products) {
      if (product.variants.length) {
        for (const variant of product.variants) {
          rows.push({
            productId: product._id,
            variantId: variant._id,
            title: product.title,
            variantTitle: variant.title || variant.option || "Default",
            sku: variant.sku || "",
            status: product.status,
            inventoryTracked: product.inventoryTracked,
            quantity: Number(variant.inventory || 0),
            price: Number(variant.price || 0),
            imageUrl: variant.img || product.imageUrl || "",
          });
        }
      } else {
        rows.push({
          productId: product._id,
          variantId: null,
          title: product.title,
          variantTitle: "Default",
          sku: product.sku || "",
          status: product.status,
          inventoryTracked: product.inventoryTracked,
          quantity: Number(product.quantity || 0),
          price: Number(product.price || 0),
          imageUrl: product.imageUrl || product.media?.[0]?.url || "",
        });
      }
    }

    res.json({
      location: getLocation(req.store),
      count: rows.length,
      inventory: rows,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load inventory" });
  }
}

async function updateInventory(req, res) {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ message: "Quantity must be a non-negative whole number" });
  }

  try {
    const product = await Product.findOne({ _id: productId, storeId: req.store._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (req.body.variantId) {
      if (!mongoose.isValidObjectId(req.body.variantId)) {
        return res.status(400).json({ message: "Invalid variant ID" });
      }
      const variant = product.variants.id(req.body.variantId);
      if (!variant) return res.status(404).json({ message: "Variant not found" });
      variant.inventory = quantity;
    } else {
      product.quantity = quantity;
    }

    if (typeof req.body.inventoryTracked === "boolean") {
      product.inventoryTracked = req.body.inventoryTracked;
    }

    await product.save();
    res.json({ message: "Inventory updated", inventoryTracked: product.inventoryTracked });
  } catch (error) {
    res.status(500).json({ message: "Could not update inventory" });
  }
}

async function bulkUpdateInventory(req, res) {
  if (!Array.isArray(req.body.updates) || req.body.updates.length === 0) {
    return res.status(400).json({ message: "Updates are required" });
  }
  if (req.body.updates.length > 500) {
    return res.status(400).json({ message: "At most 500 inventory updates are allowed" });
  }

  try {
    let updated = 0;
    for (const update of req.body.updates) {
      if (!mongoose.isValidObjectId(update.productId)) continue;
      const quantity = Number(update.quantity);
      if (!Number.isInteger(quantity) || quantity < 0) continue;
      const product = await Product.findOne({
        _id: update.productId,
        storeId: req.store._id,
      });
      if (!product) continue;

      if (update.variantId) {
        if (!mongoose.isValidObjectId(update.variantId)) continue;
        const variant = product.variants.id(update.variantId);
        if (!variant) continue;
        variant.inventory = quantity;
      } else {
        product.quantity = quantity;
      }
      if (typeof update.inventoryTracked === "boolean") {
        product.inventoryTracked = update.inventoryTracked;
      }
      await product.save();
      updated += 1;
    }
    res.json({ message: "Inventory bulk update completed", updated });
  } catch (error) {
    res.status(500).json({ message: "Could not bulk update inventory" });
  }
}

module.exports = {
  getInventory,
  updateInventory,
  bulkUpdateInventory,
};
