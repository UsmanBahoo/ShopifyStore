const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    externalId: { type: String, trim: true, default: null },
    mainContact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
    location: {
      locationId: { type: String, trim: true, default: "" },
      shippingAddress: { type: String, trim: true, default: "" },
      billingAddress: { type: String, trim: true, default: "" },
    },
    paymentTerms: {
      type: String,
      enum: ["No payment terms", "Due on receipt", "Net 7", "Net 15", "Net 30", "Net 45", "Net 60"],
      default: "No payment terms",
    },
    allowOneTimeAddress: { type: Boolean, default: false },
    orderSubmission: {
      type: String,
      enum: ["auto", "draft"],
      default: "auto",
    },
    taxId: { type: String, trim: true, default: "" },
    taxSetting: {
      type: String,
      enum: ["Collect tax", "Don't collect tax", "Collect tax unless exemption applies"],
      default: "Collect tax",
    },
  },
  { timestamps: true },
);

companySchema.index(
  { storeId: 1, externalId: 1 },
  { unique: true, partialFilterExpression: { externalId: { $type: "string" } } },
);

module.exports = mongoose.model("Company", companySchema);
