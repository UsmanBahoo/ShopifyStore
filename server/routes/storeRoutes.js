const express = require("express");
const {
  listStores,
  addStore,
  deleteStore,
  getGeneralSettings,
  patchGeneralSettings,
  generateCollaboratorRequestCode,
  revokeCollaboratorRequestCode,
  getOnboarding,
  patchOnboarding,
  getMarkets,
  patchMarkets,
} = require("../controllers/storeController");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");

const router = express.Router();

router.route("/").get(protect, listStores).post(protect, addStore);
router
  .route("/settings")
  .get(protect, resolveStore, getGeneralSettings)
  .patch(protect, resolveStore, patchGeneralSettings);
router
  .route("/onboarding")
  .get(
    protect,
    (req, res, next) => resolveStore(req, res, next, { allowMissing: true }),
    getOnboarding,
  )
  .patch(protect, resolveStore, patchOnboarding);
router
  .route("/markets")
  .get(protect, resolveStore, getMarkets)
  .patch(protect, resolveStore, patchMarkets);
router.post(
  "/security/collaborator-code",
  protect,
  resolveStore,
  generateCollaboratorRequestCode,
);
router.delete(
  "/security/collaborator-code",
  protect,
  resolveStore,
  revokeCollaboratorRequestCode,
);
router.delete("/:id", protect, deleteStore);

module.exports = router;
