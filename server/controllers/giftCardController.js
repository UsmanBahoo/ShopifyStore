const mongoose = require("mongoose");
const crypto = require("crypto");
const GiftCard = require("../model/GiftCard");
const Customer = require("../model/Customer");

function generateCode() {
  return `GC-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
}

async function getGiftCards(req, res) {
  try {
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim();
    const filter = { storeId: req.store._id };
    if (search) {
      filter.code = { $regex: search, $options: "i" };
    }
    if (["Active", "Disabled", "Expired"].includes(status)) {
      filter.status = status;
    }

    await GiftCard.updateMany(
      {
        storeId: req.store._id,
        status: "Active",
        expiresAt: { $ne: null, $lt: new Date() },
      },
      { $set: { status: "Expired" } },
    );

    const cards = await GiftCard.find(filter)
      .populate("customer", "name email")
      .sort({ createdAt: -1 });
    res.json({ count: cards.length, giftCards: cards });
  } catch (error) {
    res.status(500).json({ message: "Could not load gift cards" });
  }
}

async function getGiftCard(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid gift card ID" });
  }
  const card = await GiftCard.findOne({
    _id: req.params.id,
    storeId: req.store._id,
  }).populate("customer", "name email");
  if (!card) return res.status(404).json({ message: "Gift card not found" });
  res.json({ giftCard: card });
}

async function createGiftCard(req, res) {
  const initialValue = Number(req.body.initialValue);
  if (!Number.isFinite(initialValue) || initialValue < 0.01) {
    return res.status(400).json({ message: "Initial value must be greater than 0" });
  }

  let code = String(req.body.code || "").trim().toUpperCase();
  if (!code) code = generateCode();
  if (!/^[A-Z0-9-]{4,100}$/.test(code)) {
    return res.status(400).json({ message: "Gift card code may contain only letters, numbers and hyphens" });
  }

  let customer = null;
  if (req.body.customer) {
    if (!mongoose.isValidObjectId(req.body.customer)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    customer = await Customer.findOne({
      _id: req.body.customer,
      storeId: req.store._id,
    });
    if (!customer) return res.status(404).json({ message: "Customer not found" });
  }

  let expiresAt = null;
  if (req.body.expiresAt) {
    expiresAt = new Date(req.body.expiresAt);
    if (Number.isNaN(expiresAt.getTime())) {
      return res.status(400).json({ message: "Invalid expiry date" });
    }
  }

  try {
    const card = await GiftCard.create({
      storeId: req.store._id,
      code,
      initialValue,
      balance: initialValue,
      currency: "PKR",
      expiresAt,
      customer: customer?._id || null,
      notes: String(req.body.notes || "").trim().slice(0, 5000),
      transactions: [{
        type: "issued",
        amount: initialValue,
        balanceAfter: initialValue,
        note: "Gift card issued",
      }],
    });
    res.status(201).json({ message: "Gift card created", giftCard: card });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A gift card with this code already exists" });
    }
    res.status(500).json({ message: "Could not create gift card" });
  }
}

async function updateGiftCard(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid gift card ID" });
  }
  try {
    const card = await GiftCard.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!card) return res.status(404).json({ message: "Gift card not found" });

    if (req.body.notes !== undefined) {
      card.notes = String(req.body.notes).trim().slice(0, 5000);
    }
    if (req.body.status !== undefined) {
      if (!["Active", "Disabled"].includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid gift card status" });
      }
      card.status = req.body.status;
      card.transactions.push({
        type: "disabled",
        amount: 0,
        balanceAfter: card.balance,
        note: req.body.status === "Disabled" ? "Gift card disabled" : "Gift card enabled",
      });
    }
    if (req.body.balanceAdjustment !== undefined) {
      const adjustment = Number(req.body.balanceAdjustment);
      if (!Number.isFinite(adjustment)) {
        return res.status(400).json({ message: "Balance adjustment must be a number" });
      }
      const nextBalance = card.balance + adjustment;
      if (nextBalance < 0) {
        return res.status(400).json({ message: "Balance cannot be negative" });
      }
      card.balance = nextBalance;
      card.transactions.push({
        type: "adjusted",
        amount: adjustment,
        balanceAfter: nextBalance,
        note: String(req.body.note || "").trim().slice(0, 500),
      });
    }
    await card.save();
    res.json({ message: "Gift card updated", giftCard: card });
  } catch (error) {
    res.status(500).json({ message: "Could not update gift card" });
  }
}

async function deleteGiftCard(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid gift card ID" });
  }
  const deleted = await GiftCard.findOneAndDelete({
    _id: req.params.id,
    storeId: req.store._id,
  });
  if (!deleted) return res.status(404).json({ message: "Gift card not found" });
  res.json({ message: "Gift card deleted" });
}

module.exports = {
  getGiftCards,
  getGiftCard,
  createGiftCard,
  updateGiftCard,
  deleteGiftCard,
};
