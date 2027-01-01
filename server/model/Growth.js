const mongoose = require("mongoose");

const growthSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      unique: true,
      index: true,
    },
    waitlistJoined: { type: Boolean, default: false },
    promoDismissed: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const campaignSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Draft", "Active", "Completed", "Archived"],
      default: "Draft",
    },
    goal: { type: String, trim: true, default: "" },
    budget: { type: Number, min: 0, default: 0 },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const Growth = mongoose.model("Growth", growthSchema);
const GrowthCampaign = mongoose.model("GrowthCampaign", campaignSchema);

module.exports = { Growth, GrowthCampaign };
