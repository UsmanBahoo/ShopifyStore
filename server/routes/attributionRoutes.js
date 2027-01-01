const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const { getAttribution } = require("../controllers/attributionController");

const router = express.Router();

router.get("/", protect, resolveStore, getAttribution);

module.exports = router;
