const mongoose = require("mongoose");

const catalogSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    status: {
      type: String,
      enum: ["Active", "Draft"],
      default: "Active",
    },
    markets: {
      type: [String],
      default: [],
    },
    currency: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "Store currency",
    },
    priceAdjustment: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    adjustmentDirection: {
      type: String,
      enum: ["Decrease", "Increase"],
      default: "Decrease",
    },
    includeCompareAt: {
      type: Boolean,
      default: true,
    },
    autoInclude: {
      type: Boolean,
      default: true,
    },
    products: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    }],
    excludedProducts: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    }],
  },
  { timestamps: true },
);

catalogSchema.virtual("productsCount").get(function () {
  return this.products ? this.products.length : 0;
});
catalogSchema.set("toJSON", { virtuals: true });
catalogSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Catalog", catalogSchema);
