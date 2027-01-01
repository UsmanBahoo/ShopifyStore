const mongoose = require("mongoose");

const draftItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    taxable: { type: Boolean, default: true },
    physical: { type: Boolean, default: true },
    weight: {
      value: { type: Number, min: 0, default: 0 },
      unit: {
        type: String,
        enum: ["kg", "g", "lb", "oz"],
        default: "kg",
      },
    },
  },
  { _id: true },
);

const draftOrderSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
    name: { type: String, trim: true, maxlength: 200, default: "" },
    notes: { type: String, trim: true, maxlength: 5000, default: "" },
    tags: { type: [String], default: [] },
    currency: {
      type: String,
      enum: ["USD", "PKR", "EUR", "GBP"],
      default: "USD",
    },
    market: { type: String, trim: true, maxlength: 100, default: "United States" },
    items: { type: [draftItemSchema], default: [] },
    discountAmount: { type: Number, min: 0, default: 0 },
    shippingAmount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true },
);

draftOrderSchema.virtual("subtotal").get(function () {
  return this.items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
});

draftOrderSchema.virtual("totalAmount").get(function () {
  return Math.max(
    0,
    this.subtotal - Number(this.discountAmount || 0) + Number(this.shippingAmount || 0),
  );
});

draftOrderSchema.set("toJSON", { virtuals: true });
draftOrderSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("DraftOrder", draftOrderSchema);
