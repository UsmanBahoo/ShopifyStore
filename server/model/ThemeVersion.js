const mongoose = require("mongoose");

const ThemeVersionSchema = new mongoose.Schema(
  {
    theme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Theme",
      required: true,
      index: true,
    },
    version: { type: String, required: true }, // semver or timestamp
    label: String, // "Published", "Auto-save", etc.
    snapshot: { type: mongoose.Schema.Types.Mixed }, // optional full dump
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ThemeVersion", ThemeVersionSchema);
