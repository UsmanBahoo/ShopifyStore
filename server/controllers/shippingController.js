const Order = require("../model/Order");

const CARRIER_RATES = {
  USPS: {
    name: "Ground Advantage",
    base: 4.8,
    perKg: 0.8,
  },
  UPS: {
    name: "Ground Saver",
    base: 6.2,
    perKg: 1.05,
  },
  DHL: {
    name: "DHL Express Shipping",
    base: 9.5,
    perKg: 1.4,
  },
};

function getOrigin(store) {
  const settings = store.settings || {};
  const address = settings.address || {};
  return {
    name: settings.locations?.entries?.find((location) => location.active)?.name
      || settings.businessDetails?.name
      || store.name,
    address: address.address || settings.locations?.entries?.[0]?.address || "",
    city: address.city || settings.locations?.entries?.[0]?.city || "",
    country: address.country || settings.locations?.entries?.[0]?.country || "",
    postal: address.postal || "",
  };
}

async function getShippingDetails(req, res) {
  try {
    const eligibleOrders = await Order.countDocuments({
      storeId: req.store._id,
      archived: { $ne: true },
      fulfillmentStatus: { $nin: ["Shipped", "Delivered", "Cancelled"] },
    });
    res.json({
      origin: getOrigin(req.store),
      eligibleOrders,
      carriers: Object.values(CARRIER_RATES).map((carrier) => carrier.name),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load shipping information" });
  }
}

async function calculateShippingRates(req, res) {
  const destination = typeof req.body.destination === "string"
    ? req.body.destination.trim()
    : "";
  const weight = Number(req.body.weight);
  const weightUnit = req.body.weightUnit === "kg" ? "kg" : "lb";

  if (!destination || destination.length > 200) {
    return res.status(400).json({ message: "A valid shipping destination is required" });
  }
  if (!Number.isFinite(weight) || weight <= 0 || weight > 1000) {
    return res.status(400).json({ message: "Weight must be greater than 0 and at most 1000" });
  }

  const weightKg = weightUnit === "lb" ? weight * 0.45359237 : weight;
  const origin = getOrigin(req.store);
  const destinationLower = destination.toLowerCase();
  const international = origin.country
    && !destinationLower.includes(String(origin.country).toLowerCase());

  const rates = Object.entries(CARRIER_RATES).map(([code, carrier], index) => {
    const internationalMultiplier = international ? 1.35 : 1;
    const rate = (carrier.base + carrier.perKg * weightKg) * internationalMultiplier;
    return {
      code,
      name: carrier.name,
      days: code === "USPS" ? "4-5 business days" : "1-2 business days",
      badge: index === 0 ? "Cheapest" : index === 1 ? "Fastest" : null,
      currency: "USD",
      amount: Number(rate.toFixed(2)),
    };
  }).sort((a, b) => a.amount - b.amount);

  res.json({
    origin,
    destination,
    weight: {
      value: weight,
      unit: weightUnit,
    },
    rates,
  });
}

module.exports = {
  getShippingDetails,
  calculateShippingRates,
};
