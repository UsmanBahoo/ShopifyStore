const express = require("express");
const mongoose = require("mongoose");
const {
  getCollections,
  getCollectionById,
  createCollection,
  updateCollection,
  deleteCollection,
} = require("../controllers/collectionController");
const { protect } = require("../middleware/authMiddleware");
const { optionalProtect, resolveStore } = require("../middleware/storeMiddleware");

const router = express.Router();
router.param("id", (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid collection id" });
  }
  return next();
});

router.route("/")
  .get(optionalProtect, resolveStore, getCollections)
  .post(protect, resolveStore, createCollection);

router.route("/:id")
  .get(optionalProtect, resolveStore, getCollectionById)
  .put(protect, resolveStore, updateCollection)
  .delete(protect, resolveStore, deleteCollection);

module.exports = router;
