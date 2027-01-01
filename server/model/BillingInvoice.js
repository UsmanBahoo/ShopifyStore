const mongoose = require("mongoose");

const billingInvoiceSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    billNumber: { type: String, required: true, trim: true, maxlength: 40 },
    issuedAt: { type: Date, required: true },
    reason: { type: String, required: true, trim: true, maxlength: 200 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, trim: true, uppercase: true, maxlength: 3 },
    status: { type: String, required: true, enum: ["Paid", "Unpaid"] },
  },
  { timestamps: true },
);

billingInvoiceSchema.index({ storeId: 1, billNumber: 1 }, { unique: true });
billingInvoiceSchema.index({ storeId: 1, issuedAt: -1 });

module.exports = mongoose.model("BillingInvoice", billingInvoiceSchema);
