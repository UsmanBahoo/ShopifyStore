
const express = require("express");

const {
  createMetafield,
  getMetafields,
  getMetafield,
  updateMetafield,
  deleteMetafield,
} = require("../controllers/metafield");

const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");

router.use(protect, resolveStore);
router.post("/", createMetafield);
router.get("/", getMetafields);
router.get("/:id", getMetafield);
router.put("/:id", updateMetafield);
router.delete("/:id", deleteMetafield);

module.exports = router;
