const mongoose = require("mongoose");
const DraftOrder = require("../model/DraftOrder");
const Customer = require("../model/Customer");
const Product = require("../model/Product");

const CURRENCIES = new Set(["USD", "PKR", "EUR", "GBP"]);

function normalizeDraft(body) {
  const tags = Array.isArray(body.tags)
    ? body.tags
    : typeof body.tags === "string"
      ? body.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : [];

  return {
    name: typeof body.name === "string" ? body.name.trim() : "",
    notes: typeof body.notes === "string" ? body.notes.trim() : "",
    tags: [...new Set(tags.filter((tag) => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean))],
    currency: CURRENCIES.has(body.currency) ? body.currency : "USD",
    market: typeof body.market === "string" ? body.market.trim() : "United States",
    discountAmount: Number(body.discountAmount || 0),
    shippingAmount: Number(body.shippingAmount || 0),
  };
}

async function prepareItems(items, storeId) {
  if (!Array.isArray(items) || items.length > 500) {
    return { error: "Items must be an array containing at most 500 entries" };
  }

  const prepared = [];
  for (const item of items) {
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const price = Number(item.price);
    const quantity = Number(item.quantity);
    if (!name || name.length > 200) {
      return { error: "Each draft item needs a valid name" };
    }
    if (!Number.isFinite(price) || price < 0) {
      return { error: "Draft item prices must be valid non-negative numbers" };
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { error: "Draft item quantities must be positive whole numbers" };
    }

    let product = null;
    if (item.product) {
      if (!mongoose.isValidObjectId(item.product)) {
        return { error: "Invalid product ID" };
      }
      product = await Product.findOne({ _id: item.product, storeId });
      if (!product) return { error: "Product not found" };
    }

    prepared.push({
      product: product?._id || null,
      name,
      price,
      quantity,
      taxable: item.taxable !== false,
      physical: item.physical !== false,
      weight: {
        value: item.weight?.value === undefined ? 0 : Number(item.weight.value) || 0,
        unit: ["kg", "g", "lb", "oz"].includes(item.weight?.unit) ? item.weight.unit : "kg",
      },
    });
  }
  return { prepared };
}

async function getDrafts(req, res) {
  try {
    const drafts = await DraftOrder.find({ storeId: req.store._id })
      .populate("customer")
      .populate("items.product")
      .sort({ updatedAt: -1 });
    res.json({ count: drafts.length, drafts });
  } catch (error) {
    res.status(500).json({ message: "Could not load draft orders" });
  }
}

async function getDraft(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid draft order ID" });
  }
  const draft = await DraftOrder.findOne({
    _id: req.params.id,
    storeId: req.store._id,
  })
    .populate("customer")
    .populate("items.product");
  if (!draft) return res.status(404).json({ message: "Draft order not found" });
  res.json({ draft });
}

async function createDraft(req, res) {
  try {
    const normalized = normalizeDraft(req.body || {});
    if (normalized.discountAmount < 0 || normalized.shippingAmount < 0) {
      return res.status(400).json({ message: "Discount and shipping amounts must be non-negative" });
    }

    let customer = null;
    if (req.body.customer) {
      if (!mongoose.isValidObjectId(req.body.customer)) {
        return res.status(400).json({ message: "Invalid customer ID" });
      }
      customer = await Customer.findOne({ _id: req.body.customer, storeId: req.store._id });
      if (!customer) return res.status(404).json({ message: "Customer not found" });
    }

    const itemResult = await prepareItems(req.body.items || [], req.store._id);
    if (itemResult.error) return res.status(400).json({ message: itemResult.error });

    const draft = await DraftOrder.create({
      storeId: req.store._id,
      customer: customer?._id || null,
      ...normalized,
      items: itemResult.prepared,
    });
    const populated = await DraftOrder.findById(draft._id)
      .populate("customer")
      .populate("items.product");
    res.status(201).json({ message: "Draft order created", draft: populated });
  } catch (error) {
    res.status(500).json({ message: "Could not create draft order" });
  }
}

async function updateDraft(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid draft order ID" });
  }

  try {
    const existing = await DraftOrder.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!existing) return res.status(404).json({ message: "Draft order not found" });

    const updates = normalizeDraft({ ...existing.toObject(), ...(req.body || {}) });
    if (updates.discountAmount < 0 || updates.shippingAmount < 0) {
      return res.status(400).json({ message: "Discount and shipping amounts must be non-negative" });
    }

    if (req.body.customer !== undefined) {
      if (req.body.customer === null || req.body.customer === "") {
        updates.customer = null;
      } else {
        if (!mongoose.isValidObjectId(req.body.customer)) {
          return res.status(400).json({ message: "Invalid customer ID" });
        }
        const customer = await Customer.findOne({
          _id: req.body.customer,
          storeId: req.store._id,
        });
        if (!customer) return res.status(404).json({ message: "Customer not found" });
        updates.customer = customer._id;
      }
    }

    if (Array.isArray(req.body.items)) {
      const itemResult = await prepareItems(req.body.items, req.store._id);
      if (itemResult.error) return res.status(400).json({ message: itemResult.error });
      updates.items = itemResult.prepared;
    }

    const draft = await DraftOrder.findOneAndUpdate(
      { _id: req.params.id, storeId: req.store._id },
      updates,
      { new: true, runValidators: true },
    )
      .populate("customer")
      .populate("items.product");
    res.json({ message: "Draft order updated", draft });
  } catch (error) {
    res.status(500).json({ message: "Could not update draft order" });
  }
}

async function deleteDraft(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid draft order ID" });
  }
  const deleted = await DraftOrder.findOneAndDelete({
    _id: req.params.id,
    storeId: req.store._id,
  });
  if (!deleted) return res.status(404).json({ message: "Draft order not found" });
  res.json({ message: "Draft order deleted" });
}

module.exports = {
  getDrafts,
  getDraft,
  createDraft,
  updateDraft,
  deleteDraft,
};
