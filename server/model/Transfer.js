const mongoose = require("mongoose");

const transferItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
    title: { type: String, trim: true, maxlength: 200, required: true },
    sku: { type: String, trim: true, maxlength: 100, default: "" },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const transferSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    referenceName: { type: String, trim: true, maxlength: 200, default: "" },
    note: { type: String, trim: true, maxlength: 5000, default: "" },
    tags: { type: [String], default: [] },
    origin: {
      id: { type: String, trim: true, maxlength: 100, default: "main" },
      name: { type: String, trim: true, maxlength: 100, required: true },
    },
    destination: {
      id: { type: String, trim: true, maxlength: 100, default: "" },
      name: { type: String, trim: true, maxlength: 100, required: true },
    },
    status: {
      type: String,
      enum: ["Draft", "In Transit", "Received", "Cancelled"],
      default: "Draft",
    },
    shipmentDate: { type: Date, default: null },
    expectedDate: { type: Date, default: null },
    items: { type: [transferItemSchema], default: [] },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Transfer", transferSchema);
