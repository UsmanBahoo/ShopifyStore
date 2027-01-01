const mongoose = require("mongoose");

/**
 * Public / marketplace theme listing (Horizon, Tinker, etc.)
 */
const ThemeListingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    by: { type: String, default: "Shopify" },
    heroColor: String,
    heroText: String,
    serif: { type: Boolean, default: false },
    cols: { type: Number, default: 4 },
    tiles: [String],
    previewImage: String,
    price: { type: Number, default: 0 }, // 0 = free
    tags: [String],
    isFeatured: { type: Boolean, default: false },
    downloadCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ThemeListing", ThemeListingSchema);
