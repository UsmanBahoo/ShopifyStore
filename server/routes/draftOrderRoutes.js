const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getDrafts,
  getDraft,
  createDraft,
  updateDraft,
  deleteDraft,
} = require("../controllers/draftOrderController");

const router = express.Router();

router.use(protect, resolveStore);
router.route("/").get(getDrafts).post(createDraft);
router.route("/:id").get(getDraft).put(updateDraft).delete(deleteDraft);

module.exports = router;
