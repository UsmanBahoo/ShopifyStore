const { Growth, GrowthCampaign } = require("../model/Growth");
const Order = require("../model/Order");
const Customer = require("../model/Customer");

const parseDateRange = (query) => {
  const hasStart = query.start !== undefined;
  const hasEnd = query.end !== undefined;
  if (hasStart !== hasEnd) return null;

  if (hasStart) {
    const parseDate = (value, endOfDay) => {
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
      const date = new Date(`${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
      if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
      return date;
    };

    const start = parseDate(query.start, false);
    const end = parseDate(query.end, true);
    if (!start || !end || start > end) return null;
    const days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
    if (days > 3660) return null;
    return { start, end, days };
  }

  const now = new Date();
  const days = 30;
  const start = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() - (days - 1),
  ));
  const end = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    23,
    59,
    59,
    999,
  ));
  return { start, end, days };
};

const getGrowth = async (req, res) => {
  try {
    const storeId = req.store._id;
    const period = parseDateRange(req.query);
    if (!period) {
      return res.status(400).json({ message: "Invalid growth date range" });
    }

    let preference = await Growth.findOne({ storeId });
    if (!preference) {
      preference = await Growth.create({ storeId });
    }

    const [campaigns, orders, customerCount] = await Promise.all([
      GrowthCampaign.find({ storeId }).sort({ createdAt: -1 }).limit(10),
      Order.find({
        storeId,
        createdAt: { $gte: period.start, $lte: period.end },
        archived: { $ne: true },
        fulfillmentStatus: { $ne: "Cancelled" },
      }).select("totalAmount currency channel createdAt"),
      Customer.countDocuments({ storeId }),
    ]);

    const salesByCurrency = {};
    const ordersByCurrency = {};
    const salesByChannel = new Map();
    const daily = new Map();

    for (let offset = 0; offset < period.days; offset += 1) {
      const date = new Date(period.start);
      date.setUTCDate(period.start.getUTCDate() + offset);
      const key = date.toISOString().slice(0, 10);
      daily.set(key, { date: key, orders: 0, salesByCurrency: {}, ordersByCurrency: {} });
    }

    for (const order of orders) {
      const currency = order.currency || "USD";
      const amount = Number(order.totalAmount) || 0;
      const day = daily.get(new Date(order.createdAt).toISOString().slice(0, 10));

      salesByCurrency[currency] = (salesByCurrency[currency] || 0) + amount;
      ordersByCurrency[currency] = (ordersByCurrency[currency] || 0) + 1;
      if (day) {
        day.orders += 1;
        day.salesByCurrency[currency] = (day.salesByCurrency[currency] || 0) + amount;
        day.ordersByCurrency[currency] = (day.ordersByCurrency[currency] || 0) + 1;
      }

      const channels = [...new Set(
        (Array.isArray(order.channel) ? order.channel : [])
          .map((channel) => String(channel).trim())
          .filter(Boolean),
      )];
      const creditedChannels = channels.length ? channels : ["Unknown"];
      for (const channel of creditedChannels) {
        const key = `${channel}:${currency}`;
        const row = salesByChannel.get(key) || { channel, currency, sales: 0, orders: 0 };
        row.sales += amount / creditedChannels.length;
        row.orders += 1 / creditedChannels.length;
        salesByChannel.set(key, row);
      }
    }

    res.json({
      period: { start: period.start, end: period.end, days: period.days },
      waitlistJoined: preference.waitlistJoined,
      promoDismissed: preference.promoDismissed,
      campaigns,
      performance: {
        salesByCurrency,
        ordersByCurrency,
        orders: orders.length,
        customers: customerCount,
        attributedSales: null,
        sessions: null,
        salesByChannel: [...salesByChannel.values()].sort((a, b) => b.sales - a.sales),
        daily: [...daily.values()],
        unavailableMetrics: ["attributedSales", "sessions", "trafficType"],
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const joinWaitlist = async (req, res) => {
  try {
    const preference = await Growth.findOneAndUpdate(
      { storeId: req.store._id },
      { $set: { waitlistJoined: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    res.json({ waitlistJoined: preference.waitlistJoined });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePreference = async (req, res) => {
  try {
    const allowed = {};
    if (typeof req.body.promoDismissed === "boolean") {
      allowed.promoDismissed = req.body.promoDismissed;
    }
    if (typeof req.body.waitlistJoined === "boolean") {
      allowed.waitlistJoined = req.body.waitlistJoined;
    }
    const preference = await Growth.findOneAndUpdate(
      { storeId: req.store._id },
      { $set: allowed },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    res.json({
      waitlistJoined: preference.waitlistJoined,
      promoDismissed: preference.promoDismissed,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCampaign = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) {
      return res.status(400).json({ message: "Campaign name is required" });
    }
    const allowedStatuses = ["Draft", "Active", "Completed", "Archived"];
    const status = allowedStatuses.includes(req.body.status) ? req.body.status : "Draft";
    const campaign = await GrowthCampaign.create({
      storeId: req.store._id,
      name,
      status,
      goal: String(req.body.goal || "").trim(),
      budget: Number(req.body.budget) >= 0 ? Number(req.body.budget) : 0,
      startsAt: req.body.startsAt ? new Date(req.body.startsAt) : null,
      endsAt: req.body.endsAt ? new Date(req.body.endsAt) : null,
    });
    res.status(201).json(campaign);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const listCampaigns = async (req, res) => {
  try {
    const campaigns = await GrowthCampaign.find({ storeId: req.store._id })
      .sort({ createdAt: -1 });
    res.json({ campaigns });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCampaign = async (req, res) => {
  try {
    const updates = {};
    if (typeof req.body.name === "string") {
      const name = req.body.name.trim();
      if (!name) return res.status(400).json({ message: "Campaign name is required" });
      updates.name = name;
    }
    if (["Draft", "Active", "Completed", "Archived"].includes(req.body.status)) {
      updates.status = req.body.status;
    }
    if (typeof req.body.goal === "string") updates.goal = req.body.goal.trim();
    if (req.body.budget !== undefined) {
      const budget = Number(req.body.budget);
      if (!Number.isFinite(budget) || budget < 0) {
        return res.status(400).json({ message: "Budget must be zero or a positive number" });
      }
      updates.budget = budget;
    }
    if (req.body.startsAt !== undefined) updates.startsAt = req.body.startsAt ? new Date(req.body.startsAt) : null;
    if (req.body.endsAt !== undefined) updates.endsAt = req.body.endsAt ? new Date(req.body.endsAt) : null;

    const campaign = await GrowthCampaign.findOneAndUpdate(
      { _id: req.params.id, storeId: req.store._id },
      { $set: updates },
      { new: true, runValidators: true },
    );
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    res.json(campaign);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteCampaign = async (req, res) => {
  try {
    const campaign = await GrowthCampaign.findOneAndDelete({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!campaign) return res.status(404).json({ message: "Campaign not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getGrowth,
  joinWaitlist,
  updatePreference,
  createCampaign,
  listCampaigns,
  updateCampaign,
  deleteCampaign,
};
