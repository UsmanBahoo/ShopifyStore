
const mongoose = require("mongoose");

const metaFieldSchema = new mongoose.Schema(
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
    },

    description: {
      type: String,
      default: "",
    },

    type: {
      type: String,
      required: true,
      trim: true,
    },
    fields: {
      type: [
        {
          key: { type: String, required: true, trim: true },
          label: { type: String, required: true, trim: true },
          type: { type: String, required: true, trim: true },
          isList: { type: Boolean, default: false },
          description: { type: String, default: "" },
          required: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    options: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    displayNameField: {
      type: String,
      default: null,
    },
    filterFields: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const MetaField = mongoose.model("MetaField", metaFieldSchema);

module.exports = MetaField;
