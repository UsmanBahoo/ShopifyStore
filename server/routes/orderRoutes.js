
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { resolveStore } = require("../middleware/storeMiddleware");

const {
  createOrder,
  createCheckoutOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  respondToOrder,
} = require("../controllers/orderController");

// Create a new order
router.post("/checkout", resolveStore, createCheckoutOrder);
router.post("/", protect, resolveStore, createOrder);

// Owner taps Confirm / Cancel link from WhatsApp or email (signed link)
router.get("/:id/respond", respondToOrder);
router.post("/:id/respond", respondToOrder);

// Get all orders
router.get("/", protect, resolveStore, getOrders);

// Get a single order
router.get("/:id", protect, resolveStore, getOrderById);

// Update an order
router.put("/:id", protect, resolveStore, updateOrder);

// Delete an order
router.delete("/:id", protect, resolveStore, deleteOrder);

module.exports = router;
