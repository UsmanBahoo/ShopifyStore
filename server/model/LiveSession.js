const mongoose = require("mongoose");

const liveSessionSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    visitorHash: { type: String, required: true },
    pagePath: { type: String, default: "/" },
    cartCount: { type: Number, min: 0, default: 0 },
    deviceType: { type: String, enum: ["desktop", "mobile", "tablet", "unknown"], default: "unknown" },
    lastSeenAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

liveSessionSchema.index({ storeId: 1, visitorHash: 1 }, { unique: true });
liveSessionSchema.index({ lastSeenAt: 1 }, { expireAfterSeconds: 1800 });

module.exports = mongoose.model("LiveSession", liveSessionSchema);
