const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getRollouts,
  getRollout,
  createRollout,
  updateRollout,
  deleteRollout,
} = require("../controllers/rolloutController");

const router = express.Router();

router.use(protect, resolveStore);
router.route("/").get(getRollouts).post(createRollout);
router.route("/:id").get(getRollout).put(updateRollout).delete(deleteRollout);

module.exports = router;
