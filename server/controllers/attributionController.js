const Order = require("../model/Order");

const getAttribution = async (req, res) => {
  try {
    const now = new Date();
    let start;
    let end;

    if (req.query.start && req.query.end) {
      start = new Date(`${req.query.start}T00:00:00.000Z`);
      end = new Date(`${req.query.end}T23:59:59.999Z`);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
        return res.status(400).json({ message: "Invalid attribution date range" });
      }
    } else {
      const requestedDays = Number(req.query.days || 30);
      const days = [1, 7, 30, 90, 365].includes(requestedDays) ? requestedDays : 30;
      start = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - (days - 1),
      ));
      end = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        23,
        59,
        59,
        999,
      ));
    }

    const days = Math.max(
      1,
      Math.floor((end.getTime() - start.getTime()) / 86400000) + 1,
    );

    const orders = await Order.find({
      storeId: req.store._id,
      createdAt: { $gte: start, $lte: end },
      archived: { $ne: true },
      fulfillmentStatus: { $ne: "Cancelled" },
    })
      .select("channel totalAmount currency customer createdAt fulfillmentStatus")
      .populate("customer", "orders");

    const channels = new Map();
    const daily = new Map();

    for (let offset = 0; offset < days; offset += 1) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + offset);
      daily.set(date.toISOString().slice(0, 10), {
        date: date.toISOString().slice(0, 10),
        orders: 0,
      });
    }

    for (const order of orders) {
      const dayKey = new Date(order.createdAt).toISOString().slice(0, 10);
      const day = daily.get(dayKey);
      if (day) {
        day.orders += 1;
      }

      const currency = order.currency || "USD";
      const orderChannels = [...new Set(
        (Array.isArray(order.channel) ? order.channel : [])
          .map((channel) => String(channel).trim())
          .filter(Boolean),
      )];
      const creditedChannels = orderChannels.length ? orderChannels : ["Unknown"];
      const isReturning = (order.customer?.orders?.length || 0) > 1;

      for (const channelName of creditedChannels) {
        const key = `${channelName}:${currency}`;
        const row = channels.get(key) || {
          channel: channelName,
          currency,
          sessions: null,
          sales: 0,
          orders: 0,
          newCustomerOrders: 0,
          returningCustomerOrders: 0,
        };
        row.sales += (Number(order.totalAmount) || 0) / creditedChannels.length;
        row.orders += 1 / creditedChannels.length;
        if (isReturning) row.returningCustomerOrders += 1 / creditedChannels.length;
        else row.newCustomerOrders += 1 / creditedChannels.length;
        channels.set(key, row);
      }
    }

    const channelRows = [...channels.values()]
      .map((row) => ({
        ...row,
        averageOrderValue: row.orders ? row.sales / row.orders : 0,
      }))
      .sort((a, b) => a.channel.localeCompare(b.channel) || a.currency.localeCompare(b.currency));

    res.json({
      period: { days, start, end },
      summary: {
        orders: orders.length,
        salesByCurrency: orders.reduce((totals, order) => {
          const currency = order.currency || "USD";
          totals[currency] = (totals[currency] || 0) + (Number(order.totalAmount) || 0);
          return totals;
        }, {}),
        sessions: null,
      },
      channels: channelRows,
      daily: [...daily.values()],
      unavailableMetrics: ["sessions", "conversionRate", "cost", "roas", "cpa", "ctr"],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAttribution };
