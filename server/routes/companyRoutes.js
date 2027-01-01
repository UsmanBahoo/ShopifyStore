const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");
const {
  listCompanies,
  getCompany,
  createCompany,
  updateCompany,
  deleteCompany,
} = require("../controllers/companyController");

const router = express.Router();

router.use(protect, resolveStore);
router.route("/").get(listCompanies).post(createCompany);
router.route("/:id").get(getCompany).put(updateCompany).delete(deleteCompany);

module.exports = router;
