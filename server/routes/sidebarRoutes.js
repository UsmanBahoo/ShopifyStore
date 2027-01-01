const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  listSidebarSections,
  listSidebarResources,
  getSidebarResource,
  upsertSidebarState,
  getSidebarState,
  createSidebarResource,
  updateSidebarResource,
  deleteSidebarResource,
} = require("../controllers/sidebarController");

const router = express.Router();

router.use(protect, resolveStore);
router.get("/sections", listSidebarSections);
router.get("/:section/state", getSidebarState);
router.put("/:section/state", upsertSidebarState);
router.route("/:section").get(listSidebarResources).post(createSidebarResource);
router.route("/:section/:id").get(getSidebarResource).put(updateSidebarResource).delete(deleteSidebarResource);

module.exports = router;
