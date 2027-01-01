const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getTransfers,
  getTransfer,
  createTransfer,
  updateTransfer,
  deleteTransfer,
} = require("../controllers/transferController");

const router = express.Router();

router.use(protect, resolveStore);
router.route("/").get(getTransfers).post(createTransfer);
router.route("/:id").get(getTransfer).put(updateTransfer).delete(deleteTransfer);

module.exports = router;
