const mongoose = require("mongoose");

const rolloutSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    status: {
      type: String,
      enum: ["Draft", "Scheduled", "Launched", "Completed", "Cancelled"],
      default: "Draft",
    },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    changes: {
      type: [
        {
          type: String,
          enum: ["Theme", "Discounts", "Catalogs", "Checkout"],
        },
      ],
      default: [],
    },
    trafficAllocation: {
      type: String,
      enum: [
        "All eligible visitors",
        "50% of eligible visitors",
        "10% of eligible visitors",
      ],
      default: "All eligible visitors",
    },
    audienceMarkets: {
      type: [String],
      default: [],
    },
    notes: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Rollout", rolloutSchema);
