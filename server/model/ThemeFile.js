const mongoose = require("mongoose");

const ThemeFileSchema = new mongoose.Schema(
  {
    theme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Theme",
      required: true,
      index: true,
    },
    path: { type: String, required: true }, // e.g. "templates/index.liquid"
    content: { type: String, default: "" },
    contentType: {
      type: String,
      enum: ["liquid", "json", "css", "js", "svg", "other"],
      default: "liquid",
    },
    encoding: { type: String, enum: ["utf8", "base64"], default: "utf8" },
    size: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ThemeFileSchema.index({ theme: 1, path: 1 }, { unique: true });

module.exports = mongoose.model("ThemeFile", ThemeFileSchema);
