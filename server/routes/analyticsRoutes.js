const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const { getAnalytics } = require("../controllers/analyticsController");

const router = express.Router();

router.get("/", protect, resolveStore, getAnalytics);

module.exports = router;
