const { createHash } = require("crypto");
const LiveSession = require("../model/LiveSession");
const Order = require("../model/Order");
const AbandonedCheckout = require("../model/AbandonedCheckout");
const mongoose = require("mongoose");

const trackVisitor = async (req, res) => {
  try {
    const visitorId = String(req.body.visitorId || "");
    if (!/^[a-zA-Z0-9-]{20,100}$/.test(visitorId)) {
      return res.status(400).json({ message: "A valid visitor session ID is required" });
    }

    const pagePath = String(req.body.pagePath || "/").slice(0, 300);
    const cartCount = Number(req.body.cartCount || 0);
    const cartItems = Array.isArray(req.body.cartItems) ? req.body.cartItems : [];
    const contact = req.body.contact && typeof req.body.contact === "object"
      ? req.body.contact
      : {};
    if (!Number.isInteger(cartCount) || cartCount < 0 || cartCount > 100) {
      return res.status(400).json({ message: "Cart count must be between 0 and 100" });
    }

    const userAgent = String(req.get("user-agent") || "").toLowerCase();
    const deviceType = /ipad|tablet/.test(userAgent)
      ? "tablet"
      : /mobile|android|iphone/.test(userAgent)
        ? "mobile"
        : userAgent
          ? "desktop"
          : "unknown";
    const visitorHash = createHash("sha256").update(visitorId).digest("hex");

    const filter = { storeId: req.store._id, visitorHash };
    const update = {
      $set: {
        pagePath,
        cartCount,
        deviceType,
        lastSeenAt: new Date(),
      },
    };
    try {
      await LiveSession.findOneAndUpdate(filter, update, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      await LiveSession.updateOne(filter, update);
    }

    if (cartCount > 0 && cartItems.length > 0) {
      const items = [];
      let totalAmount = 0;
      for (const item of cartItems.slice(0, 100)) {
        const quantity = Number(item.quantity);
        const price = Number(item.price);
        if (!Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(price) || price < 0) continue;
        const productId = mongoose.isValidObjectId(item.id) ? item.id : null;
        const variantId = mongoose.isValidObjectId(item.variantId) ? item.variantId : null;
        items.push({
          product: productId,
          name: String(item.title || item.name || "Cart item").trim().slice(0, 200),
          variantId,
          option: String(item.option || "").trim().slice(0, 200),
          quantity,
          price,
        });
        totalAmount += price * quantity;
      }
      if (items.length > 0) {
        const email = String(contact.email || "").trim().toLowerCase();
        await AbandonedCheckout.findOneAndUpdate(
          filter,
          {
            $set: {
              pagePath,
              status: pagePath === "/checkout" ? "Blocked" : "Incomplete",
              email,
              name: String(contact.name || "").trim().slice(0, 200),
              phone: String(contact.phone || "").trim().slice(0, 40),
              location: String(contact.location || "").trim().slice(0, 500),
              items,
              totalAmount,
              lastSeenAt: new Date(),
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
      }
    } else {
      await AbandonedCheckout.deleteOne(filter);
    }
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLiveView = async (req, res) => {
  try {
    const now = new Date();
    const activeSince = new Date(now.getTime() - 90 * 1000);
    const sessionSince = new Date(now.getTime() - 30 * 60 * 1000);
    const [activeSessions, recentSessionCount, orders] = await Promise.all([
      LiveSession.find({
        storeId: req.store._id,
        lastSeenAt: { $gte: activeSince },
      }).select("pagePath cartCount deviceType lastSeenAt"),
      LiveSession.countDocuments({
        storeId: req.store._id,
        lastSeenAt: { $gte: sessionSince },
      }),
      Order.find({
        storeId: req.store._id,
        createdAt: { $gte: sessionSince },
        archived: { $ne: true },
        paymentStatus: { $ne: "Failed" },
        fulfillmentStatus: { $ne: "Cancelled" },
      })
        .select("totalAmount currency customer items createdAt")
        .populate("customer", "_id")
        .populate("items.product", "title imageUrl"),
    ]);

    const customerIds = [
      ...new Map(
        orders
          .map((order) => order.customer?._id)
          .filter(Boolean)
          .map((id) => [id.toString(), id]),
      ).values(),
    ];
    const firstOrders = customerIds.length
      ? await Order.aggregate([
          {
            $match: {
              storeId: req.store._id,
              customer: { $in: customerIds },
              archived: { $ne: true },
              paymentStatus: { $ne: "Failed" },
              fulfillmentStatus: { $ne: "Cancelled" },
            },
          },
          { $group: { _id: "$customer", firstOrderAt: { $min: "$createdAt" } } },
        ])
      : [];
    const firstOrderAtByCustomer = new Map(
      firstOrders.map((entry) => [entry._id.toString(), entry.firstOrderAt]),
    );

    const salesByCurrency = {};
    const productSales = new Map();
    let returningCustomers = 0;
    for (const order of orders) {
      const currency = order.currency || "USD";
      salesByCurrency[currency] = (salesByCurrency[currency] || 0) + (Number(order.totalAmount) || 0);
      const firstOrderAt = order.customer
        ? firstOrderAtByCustomer.get(order.customer._id.toString())
        : null;
      if (firstOrderAt && firstOrderAt < order.createdAt) returningCustomers += 1;
      for (const item of order.items || []) {
        const product = item.product;
        const key = `${product?._id || "deleted"}:${currency}`;
        const current = productSales.get(key) || {
          id: product?._id || null,
          title: product?.title || "Deleted product",
          imageUrl: product?.imageUrl || "",
          currency,
          sales: 0,
          units: 0,
        };
        current.sales += (Number(item.price) || 0) * (Number(item.quantity) || 0);
        current.units += Number(item.quantity) || 0;
        productSales.set(key, current);
      }
    }

    const activeCarts = activeSessions.filter((session) => session.cartCount > 0).length;
    const checkingOut = activeSessions.filter((session) => session.pagePath === "/checkout").length;
    res.json({
      refreshedAt: now,
      visitorsRightNow: activeSessions.length,
      sessionsLast30Minutes: recentSessionCount,
      activeCarts,
      checkingOut,
      ordersLast30Minutes: orders.length,
      returningCustomerOrders: returningCustomers,
      salesByCurrency,
      devices: activeSessions.reduce((counts, session) => {
        counts[session.deviceType] = (counts[session.deviceType] || 0) + 1;
        return counts;
      }, {}),
      activePages: activeSessions.map((session) => ({
        pagePath: session.pagePath,
        deviceType: session.deviceType,
      })),
      productSales: [...productSales.values()]
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 10),
      locations: [],
      locationTracking: false,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAbandonedCheckouts = async (req, res) => {
  try {
    const status = req.query.status;
    const filter = { storeId: req.store._id };
    if (status === "Incomplete" || status === "Blocked") {
      filter.status = status;
    }
    const checkouts = await AbandonedCheckout.find(filter)
      .populate("items.product", "title imageUrl")
      .sort({ lastSeenAt: -1 });
    res.json({
      count: checkouts.length,
      checkouts,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load abandoned checkouts" });
  }
};

const deleteAbandonedCheckout = async (req, res) => {
  const visitorId = String(req.params.visitorId || "");
  if (!/^[a-zA-Z0-9-]{20,100}$/.test(visitorId)) {
    return res.status(400).json({ message: "A valid visitor session ID is required" });
  }
  const visitorHash = createHash("sha256").update(visitorId).digest("hex");
  await AbandonedCheckout.deleteOne({ storeId: req.store._id, visitorHash });
  res.status(204).end();
};

module.exports = {
  trackVisitor,
  getLiveView,
  getAbandonedCheckouts,
  deleteAbandonedCheckout,
};
