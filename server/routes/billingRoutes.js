const express = require("express");
const {
  getBilling,
  patchBillingProfile,
  getFinanceSummary,
  getCredit,
  joinCreditWaitlist,
  leaveCreditWaitlist,
  getBillPayStatus,
  verifyBillPayIdentity,
  installBillPay,
  uninstallBillPay,
} = require("../controllers/billingController");
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");

const router = express.Router();

router.get("/", protect, resolveStore, getBilling);
router.get("/summary", protect, resolveStore, getFinanceSummary);
router.get("/credit", protect, resolveStore, getCredit);
router.post("/credit/waitlist", protect, resolveStore, joinCreditWaitlist);
router.delete("/credit/waitlist", protect, resolveStore, leaveCreditWaitlist);
router.get("/bill-pay", protect, resolveStore, getBillPayStatus);
router.post("/bill-pay/verify", protect, resolveStore, verifyBillPayIdentity);
router.post("/bill-pay/install", protect, resolveStore, installBillPay);
router.delete("/bill-pay/install", protect, resolveStore, uninstallBillPay);
router.patch("/profile", protect, resolveStore, patchBillingProfile);

module.exports = router;
