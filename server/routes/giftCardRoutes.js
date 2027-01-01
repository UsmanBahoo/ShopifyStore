const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getGiftCards,
  getGiftCard,
  createGiftCard,
  updateGiftCard,
  deleteGiftCard,
} = require("../controllers/giftCardController");

const router = express.Router();

router.use(protect, resolveStore);
router.route("/").get(getGiftCards).post(createGiftCard);
router.route("/:id").get(getGiftCard).put(updateGiftCard).delete(deleteGiftCard);

module.exports = router;
