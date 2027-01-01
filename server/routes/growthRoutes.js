const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getGrowth,
  joinWaitlist,
  updatePreference,
  createCampaign,
  listCampaigns,
  updateCampaign,
  deleteCampaign,
} = require("../controllers/growthController");

const router = express.Router();

router.use(protect, resolveStore);
router.get("/", getGrowth);
router.patch("/preference", updatePreference);
router.post("/waitlist", joinWaitlist);
router.get("/campaigns", listCampaigns);
router.post("/campaigns", createCampaign);
router.patch("/campaigns/:id", updateCampaign);
router.delete("/campaigns/:id", deleteCampaign);

module.exports = router;
