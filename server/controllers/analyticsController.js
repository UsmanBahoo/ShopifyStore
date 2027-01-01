const Order = require("../model/Order");

const getAnalytics = async (req, res) => {
  try {
    const requestedDays = Number(req.query.days || 30);
    const days = [1, 7, 30, 90].includes(requestedDays) ? requestedDays : 30;
    const now = new Date();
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

    const orders = await Order.find({
      storeId: req.store._id,
      createdAt: { $gte: start, $lte: end },
      archived: { $ne: true },
      fulfillmentStatus: { $ne: "Cancelled" },
    })
      .select("createdAt totalAmount shippingAmount currency paymentStatus fulfillmentStatus channel customer items")
      .populate("customer", "orders")
      .populate("items.product", "title");

    const daily = new Map();
    for (let offset = 0; offset < days; offset += 1) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + offset);
      daily.set(date.toISOString().slice(0, 10), {
        date: date.toISOString().slice(0, 10),
        orders: 0,
        ordersByCurrency: {},
        salesByCurrency: {},
      });
    }

    const salesByCurrency = {};
    const ordersByCurrency = {};
    const breakdownByCurrency = {};
    const channels = new Map();
    const products = new Map();
    let fulfilledOrders = 0;
    let returningOrders = 0;

    for (const order of orders) {
      const currency = order.currency || "USD";
      const total = Number(order.totalAmount) || 0;
      const shipping = Number(order.shippingAmount) || 0;
      const net = Math.max(0, total - shipping);
      const day = daily.get(new Date(order.createdAt).toISOString().slice(0, 10));

      salesByCurrency[currency] = (salesByCurrency[currency] || 0) + total;
      ordersByCurrency[currency] = (ordersByCurrency[currency] || 0) + 1;
      const breakdown = breakdownByCurrency[currency] || {
        productSales: 0,
        shipping: 0,
        totalSales: 0,
      };
      breakdown.productSales += net;
      breakdown.shipping += shipping;
      breakdown.totalSales += total;
      breakdownByCurrency[currency] = breakdown;

      if (day) {
        day.orders += 1;
        day.ordersByCurrency[currency] =
          (day.ordersByCurrency[currency] || 0) + 1;
        day.salesByCurrency[currency] =
          (day.salesByCurrency[currency] || 0) + total;
      }
      if (["Confirmed", "Processing", "Shipped", "Delivered"].includes(order.fulfillmentStatus)) {
        fulfilledOrders += 1;
      }
      if ((order.customer?.orders?.length || 0) > 1) returningOrders += 1;

      const orderChannels = [...new Set(
        (Array.isArray(order.channel) ? order.channel : [])
          .map((channel) => String(channel).trim())
          .filter(Boolean),
      )];
      const creditedChannels = orderChannels.length ? orderChannels : ["Unknown"];
      for (const channelName of creditedChannels) {
        const key = `${channelName}:${currency}`;
        const row = channels.get(key) || { name: channelName, currency, sales: 0, orders: 0 };
        row.sales += total / creditedChannels.length;
        row.orders += 1 / creditedChannels.length;
        channels.set(key, row);
      }

      for (const item of order.items || []) {
        const product = item.product;
        const key = `${product?._id || "deleted"}:${currency}`;
        const row = products.get(key) || {
          id: product?._id || null,
          name: product?.title || "Deleted product",
          currency,
          sales: 0,
          unitsSold: 0,
        };
        row.sales += (Number(item.price) || 0) * (Number(item.quantity) || 0);
        row.unitsSold += Number(item.quantity) || 0;
        products.set(key, row);
      }
    }

    res.json({
      period: { days, start, end },
      summary: {
        orders: orders.length,
        fulfilledOrders,
        returningCustomerRate: orders.length ? (returningOrders / orders.length) * 100 : 0,
        ordersByCurrency,
        salesByCurrency,
        breakdownByCurrency,
      },
      daily: [...daily.values()],
      channels: [...channels.values()].sort((a, b) => b.sales - a.sales),
      products: [...products.values()].sort((a, b) => b.sales - a.sales).slice(0, 10),
      unavailableMetrics: [
        "sessions",
        "landingPages",
        "referrers",
        "bounceRate",
        "adSpend",
        "cohorts",
        "posLocation",
      ],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAnalytics };
