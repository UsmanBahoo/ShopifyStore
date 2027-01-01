const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    name: { type: String },
    isVideo: { type: Boolean, default: false },
  },
  { _id: false }
);

// ---------- Variant Schema ----------
const variantSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true }, // "Black / Small"
  option: { type: String, required: true, trim: true }, // "Small" ya "Color: Black"
  price: { type: Number, required: true, min: 0 },
  inventory: { type: Number, default: 0, min: 0 },
  img: { type: String, default: "" },
  sku: { type: String, default: "", trim: true },
  barcode: { type: String, default: "", trim: true },
  barcodes: { type: [String], default: [] },
});

const productSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
    },
    description: { type: String, default: "" },
    imageUrl: {
      type: String,
      default: "",
    },
    media: { type: [mediaSchema], default: [] },
    category: { type: String, default: "Uncategorized" },

    // Pricing
    price: { type: Number, default: 0 },
    compareAtPrice: { type: Number, default: 0 },
    chargeTax: { type: Boolean, default: true },

    // Variants
    options: {
      type: [
        {
          name: { type: String, trim: true },
          values: { type: [String], default: [] },
          colors: { type: [mongoose.Schema.Types.Mixed], default: [] },
        },
      ],
      default: [],
    },
    variants: { type: [variantSchema], default: [] },

    // Inventory
    inventoryTracked: { type: Boolean, default: true },
    quantity: { type: Number, default: 0 },
    sellOutOfStock: { type: Boolean, default: false },
    sku: { type: String, default: "" },
    barcode: { type: String, default: "" },
    barcodes: { type: [String], default: [] },

    // Shipping
    physicalProduct: { type: Boolean, default: true },
    weight: { type: Number, default: 0 },
    weightUnit: {
      type: String,
      enum: ["kg", "g", "lb", "oz"],
      default: "kg",
    },

    // Organization
    status: {
      type: String,
      enum: ["Active", "Draft", "Archived"],
      default: "Active",
    },
    type: { type: String, default: "" },
    vendor: { type: String, default: "My Store" },
    tags: { type: [String], default: [] },
    collections: [{ type: mongoose.Schema.Types.ObjectId, ref: "Collection" }],

    channels: { type: Number, default: 2 },
    template: { type: String, default: "Default product" },
    metafields: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

// Variants hon to product ki quantity/price un se nikalo, aur variant ki
// image khali ho to product ki image laga do
productSchema.pre("save", function () {
  if (this.variants && this.variants.length > 0) {
    this.quantity = this.variants.reduce((sum, v) => sum + (v.inventory || 0), 0);
    this.price = Math.min(...this.variants.map((v) => v.price));
    this.variants.forEach((v) => {
      if (!v.img) v.img = this.imageUrl;
    });
  }
});

// "0 in stock" jaisi string list page ke liye
productSchema.virtual("inventory").get(function () {
  return this.inventoryTracked ? `${this.quantity || 0} in stock` : "Not tracked";
});

productSchema.virtual("hasVariants").get(function () {
  return this.variants.length > 0;
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Product", productSchema);