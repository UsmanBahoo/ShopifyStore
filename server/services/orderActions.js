// Shared rules for "Confirm" / "Cancel" (used by the owner's signed link AND by the customer's WhatsApp button).
const ACTIONS = {
  confirm: { to: "Confirmed", from: ["Pending"], label: "Confirm", color: "#16a34a" },
  cancel: { to: "Cancelled", from: ["Pending", "Confirmed", "Processing"], label: "Cancel", color: "#dc2626" },
};

// Returns { result: "changed" | "same" | "blocked" | "invalid", status }
async function applyOrderAction(order, action) {
  const rule = ACTIONS[action];
  if (!rule) return { result: "invalid" };
  const current = order.fulfillmentStatus || "Pending";
  if (current === rule.to) return { result: "same", status: current };
  if (!rule.from.includes(current)) return { result: "blocked", status: current };
  order.fulfillmentStatus = rule.to;
  await order.save();
  return { result: "changed", status: rule.to };
}

module.exports = { ACTIONS, applyOrderAction };
