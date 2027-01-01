const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  trackVisitor,
  getLiveView,
  getAbandonedCheckouts,
  deleteAbandonedCheckout,
} = require("../controllers/liveViewController");

const router = express.Router();

router.post("/track", resolveStore, trackVisitor);
router.get("/", protect, resolveStore, getLiveView);
router.get("/abandoned-checkouts", protect, resolveStore, getAbandonedCheckouts);
router.delete("/abandoned-checkouts/:visitorId", resolveStore, deleteAbandonedCheckout);

module.exports = router;
