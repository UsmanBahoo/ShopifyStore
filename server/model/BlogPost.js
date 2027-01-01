const mongoose = require("mongoose");

const blogPostSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Blog post title is required"],
      trim: true,
    },
    excerpt: {
      type: String,
      default: "",
    },
    content: {
      type: String, // HTML content
      default: "",
    },
    featuredImage: {
      type: String,
      default: null,
    },
    visibility: {
      type: String,
      enum: ["hidden", "visible"],
      default: "hidden",
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    tags: {
      type: [String],
      default: [],
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BlogPost", blogPostSchema);
