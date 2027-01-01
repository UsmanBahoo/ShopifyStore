const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getInventory,
  updateInventory,
  bulkUpdateInventory,
} = require("../controllers/inventoryController");

const router = express.Router();

router.use(protect, resolveStore);
router.get("/", getInventory);
router.post("/bulk", bulkUpdateInventory);
router.patch("/:productId", updateInventory);

module.exports = router;
