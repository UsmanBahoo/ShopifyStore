const mongoose = require("mongoose");

const abandonedItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    name: { type: String, trim: true, maxlength: 200, default: "" },
    variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
    option: { type: String, trim: true, maxlength: 200, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const abandonedCheckoutSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    visitorHash: { type: String, required: true },
    pagePath: { type: String, maxlength: 300, default: "/" },
    status: {
      type: String,
      enum: ["Incomplete", "Blocked"],
      default: "Incomplete",
    },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
    name: { type: String, trim: true, maxlength: 200, default: "" },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    location: { type: String, trim: true, maxlength: 500, default: "" },
    items: { type: [abandonedItemSchema], default: [] },
    totalAmount: { type: Number, min: 0, default: 0 },
    currency: { type: String, default: "PKR" },
    lastSeenAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

abandonedCheckoutSchema.index(
  { storeId: 1, visitorHash: 1 },
  { unique: true },
);

module.exports = mongoose.model("AbandonedCheckout", abandonedCheckoutSchema);
