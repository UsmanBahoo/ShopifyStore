const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Collection title is required"],
      trim: true,
    },
    description: {
      type: String, // HTML content
      default: "",
    },
    image: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["Active", "Draft"],
      default: "Active",
    },
    conditionType: {
      type: String,
      enum: ["manual", "automated"],
      default: "manual",
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
    salesChannels: {
      type: Number,
      default: 2,
    },
  },
  { timestamps: true }
);

// Products list page ko count chahiye hota hai
collectionSchema.virtual("productsCount").get(function () {
  return this.products ? this.products.length : 0;
});

collectionSchema.set("toJSON", { virtuals: true });
collectionSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Collection", collectionSchema);
