const mongoose = require("mongoose");

const giftCardTransactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["issued", "redeemed", "adjusted", "disabled"],
      required: true,
    },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true, maxlength: 500, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const giftCardSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 100,
    },
    initialValue: { type: Number, required: true, min: 0 },
    balance: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "PKR", uppercase: true, maxlength: 3 },
    expiresAt: { type: Date, default: null },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
    notes: { type: String, trim: true, maxlength: 5000, default: "" },
    status: {
      type: String,
      enum: ["Active", "Disabled", "Expired"],
      default: "Active",
    },
    transactions: { type: [giftCardTransactionSchema], default: [] },
  },
  { timestamps: true },
);

giftCardSchema.index({ storeId: 1, code: 1 }, { unique: true });

module.exports = mongoose.model("GiftCard", giftCardSchema);
