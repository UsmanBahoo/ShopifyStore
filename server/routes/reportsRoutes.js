const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const { listReports } = require("../controllers/reportsController");

const router = express.Router();

router.get("/", protect, resolveStore, listReports);

module.exports = router;
