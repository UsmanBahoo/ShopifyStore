const mongoose = require("mongoose");

const SidebarResourceSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    section: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 80,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true },
);

SidebarResourceSchema.index({ storeId: 1, section: 1, createdAt: -1 });

module.exports = mongoose.model("SidebarResource", SidebarResourceSchema);
