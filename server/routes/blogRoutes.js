const express = require("express");
const {
  getBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} = require("../controllers/blogController");
const { protect } = require("../middleware/authMiddleware");
const { optionalProtect, resolveStore } = require("../middleware/storeMiddleware");

const router = express.Router();

router.route("/")
  .get(optionalProtect, resolveStore, getBlogPosts)
  .post(protect, resolveStore, createBlogPost);

router.route("/:id")
  .get(optionalProtect, resolveStore, getBlogPostById)
  .put(protect, resolveStore, updateBlogPost)
  .delete(protect, resolveStore, deleteBlogPost);

module.exports = router;
