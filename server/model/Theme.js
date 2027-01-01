const mongoose = require("mongoose");

const ThemeSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: String,
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isDefault: { type: Boolean, default: false },
    previewImage: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // reference to current version
    currentVersion: { type: mongoose.Schema.Types.ObjectId, ref: "ThemeVersion" },
    settings: { type: mongoose.Schema.Types.Mixed, default: {} },
    // for gallery themes
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: "ThemeListing" },
  },
  { timestamps: true }
);

ThemeSchema.index({ storeId: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model("Theme", ThemeSchema);
