const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getShippingDetails,
  calculateShippingRates,
} = require("../controllers/shippingController");

const router = express.Router();

router.use(protect, resolveStore);
router.get("/", getShippingDetails);
router.post("/rates", calculateShippingRates);

module.exports = router;
