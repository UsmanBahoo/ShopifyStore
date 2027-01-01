const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  getCatalogs,
  getCatalog,
  createCatalog,
  updateCatalog,
  deleteCatalog,
} = require("../controllers/catalogController");

const router = express.Router();

router.use(protect, resolveStore);
router.route("/").get(getCatalogs).post(createCatalog);
router.route("/:id").get(getCatalog).put(updateCatalog).delete(deleteCatalog);

module.exports = router;
