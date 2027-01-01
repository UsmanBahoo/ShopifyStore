
const mongoose = require("mongoose");

const Order = require("../model/Order");
const Customer = require("../model/Customer");
const Product = require("../model/Product");
const {
  notifyNewOrder,
  sendCustomerStatusEmail,
  verifyOrderAction,
} = require("../services/notificationService");
const { ACTIONS, applyOrderAction } = require("../services/orderActions");

const CHECKOUT_SHIPPING_AMOUNT = 200;
const PAYMENT_METHODS = new Set(["PayFast", "Bank Deposit", "Cash on Delivery"]);
const ORDER_VIEWS = new Set(["All", "Unfulfilled", "Unpaid", "Fulfilled", "Archived"]);

async function getTodayOrderSummary(storeId, timezoneOffsetMinutes = 0, now = new Date()) {
  const localNow = new Date(now.getTime() - timezoneOffsetMinutes * 60_000);
  const start = new Date(Date.UTC(
    localNow.getUTCFullYear(),
    localNow.getUTCMonth(),
    localNow.getUTCDate(),
  ) + timezoneOffsetMinutes * 60_000);
  const end = new Date(start.getTime() + 24 * 60 * 60_000);
  const [summary = {}] = await Order.aggregate([
    {
      $match: {
        storeId,
        $or: [
          { date: { $gte: start, $lt: end } },
          { date: { $exists: false }, createdAt: { $gte: start, $lt: end } },
        ],
      },
    },
    {
      $group: {
        _id: null,
        orders: { $sum: 1 },
        items: {
          $sum: {
            $reduce: {
              input: { $ifNull: ["$items", []] },
              initialValue: 0,
              in: {
                $add: [
                  "$$value",
                  { $ifNull: ["$$this.quantity", 0] },
                ],
              },
            },
          },
        },
        fulfilled: {
          $sum: {
            $cond: [{ $in: ["$fulfillmentStatus", ["Shipped", "Delivered"]] }, 1, 0],
          },
        },
        delivered: {
          $sum: { $cond: [{ $eq: ["$fulfillmentStatus", "Delivered"] }, 1, 0] },
        },
      },
    },
  ]);
  return {
    orders: summary.orders || 0,
    items: summary.items || 0,
    fulfilled: summary.fulfilled || 0,
    delivered: summary.delivered || 0,
  };
}

async function prepareOrderItems(
  items,
  { activeProductsOnly = false, storeId } = {},
) {
  if (!Array.isArray(items) || items.length === 0) {
    return { status: 400, message: "Order must contain at least one product" };
  }

  const orderItems = [];
  let subtotal = 0;
  for (const item of items) {
    if (!item?.product || !mongoose.Types.ObjectId.isValid(item.product)) {
      return { status: 400, message: "Valid product ID is required" };
    }
    if (!Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
      return { status: 400, message: "Quantity must be a positive integer" };
    }

    const product = await Product.findOne({ _id: item.product, storeId });
    if (!product || (activeProductsOnly && product.status !== "Active")) {
      return { status: 404, message: `Product not found: ${item.product}` };
    }

    let variant;
    if (item.variantId) {
      if (!mongoose.Types.ObjectId.isValid(item.variantId)) {
        return { status: 400, message: "Invalid product variant" };
      }
      variant = product.variants.id(item.variantId);
      if (!variant) {
        return { status: 400, message: "Selected product variant was not found" };
      }
    }

    const price = Number(variant?.price ?? product.price);
    if (!Number.isFinite(price) || price < 0) {
      return { status: 400, message: "Product price is invalid" };
    }
    const quantity = Number(item.quantity);
    orderItems.push({
      product: product._id,
      variantId: variant?._id,
      variantOption: variant?.option || item.option || "",
      quantity,
      price,
    });
    subtotal += price * quantity;
  }

  return { orderItems, subtotal };
}

async function addOrderToCustomer(customerId, orderId, storeId) {
  await Customer.updateOne(
    { _id: customerId, storeId },
    { $addToSet: { orders: orderId } },
  );
}

// CREATE ORDER
const createOrder = async (req, res) => {
  try {
    const { customer, items } = req.body;

    if (!customer || !mongoose.Types.ObjectId.isValid(customer)) {
      return res.status(400).json({
        message: "Valid customer ID is required",
      });
    }

    const customerExists = await Customer.findOne({
      _id: customer,
      storeId: req.store._id,
    });

    if (!customerExists) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    const preparedItems = await prepareOrderItems(items, { storeId: req.store._id });
    if (preparedItems.status) {
      return res.status(preparedItems.status).json({ message: preparedItems.message });
    }
    const shippingAmount = Number(req.body.shippingAmount || 0);
    if (!Number.isFinite(shippingAmount) || shippingAmount < 0) {
      return res.status(400).json({ message: "Shipping amount must be a valid non-negative number" });
    }

    const order = await Order.create({
      ...req.body,
      storeId: req.store._id,
      customer,
      items: preparedItems.orderItems,
      shippingAmount,
      totalAmount: preparedItems.subtotal + shippingAmount,
    });
    await addOrderToCustomer(customer, order._id, req.store._id);

    const populatedOrder = await Order.findById(order._id)
      .populate("customer")
      .populate("items.product");

    res.status(201).json({
      message: "Order created successfully",
      order: populatedOrder,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create order",
      error: error.message,
    });
  }
};

// Customer storefront checkout: find or create the customer, then save an order.
const createCheckoutOrder = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const location = String(req.body.location || "").trim();
    const paymentMethod = String(req.body.paymentMethod || "Cash on Delivery");

    if (!name) return res.status(400).json({ message: "Customer name is required" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "A valid email address is required" });
    }
    if (name.length > 120 || email.length > 254 || phone.length > 40 || location.length > 500) {
      return res.status(400).json({ message: "Customer details exceed the allowed length" });
    }
    if (!PAYMENT_METHODS.has(paymentMethod)) {
      return res.status(400).json({ message: "Invalid payment method" });
    }

    const preparedItems = await prepareOrderItems(req.body.items, {
      activeProductsOnly: true,
      storeId: req.store._id,
    });
    if (preparedItems.status) {
      return res.status(preparedItems.status).json({ message: preparedItems.message });
    }

    const customer = await Customer.findOneAndUpdate(
      { email, storeId: req.store._id },
      { $set: { name, email, phone, location, storeId: req.store._id } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    const order = await Order.create({
      storeId: req.store._id,
      customer: customer._id,
      channel: ["Online"],
      items: preparedItems.orderItems,
      totalAmount: preparedItems.subtotal + CHECKOUT_SHIPPING_AMOUNT,
      shippingAmount: CHECKOUT_SHIPPING_AMOUNT,
      currency: "PKR",
      paymentMethod,
      paymentStatus: "Pending",
      fulfillmentStatus: "Pending",
      deliveryMethod: "Standard",
    });
    await addOrderToCustomer(customer._id, order._id, req.store._id);

    const populatedOrder = await Order.findById(order._id)
      .populate("customer")
      .populate("items.product");

    // Admin email + customer confirmation email + WhatsApp (fire-and-forget)
    notifyNewOrder(populatedOrder).catch((e) => console.error("[notify]", e.message));

    res.status(201).json({
      message: "Order placed successfully",
      order: populatedOrder,
    });
  } catch (error) {
    const status =
      error.code === 11000
        ? 409
        : error.name === "ValidationError" || error.name === "CastError"
          ? 400
          : 500;
    res.status(status).json({
      message: status === 409
        ? "A customer with this email already exists; please retry the order"
        : "Failed to place order",
      error: error.message,
    });
  }
};

// GET ALL ORDERS
const getOrders = async (req, res) => {
  try {
    const listingRequested = ["search", "view", "page", "limit", "sortBy", "sortOrder", "hideArchived"].some(
      (key) => req.query[key] !== undefined,
    );
    if (!listingRequested) {
      const orders = await Order.find({ storeId: req.store._id })
        .populate("customer")
        .populate("items.product")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        count: orders.length,
        orders,
      });
    }

    const {
      search,
      view = "All",
      page = "1",
      limit = "20",
      sortBy = "date",
      sortOrder = "desc",
      hideArchived = "true",
      timezoneOffsetMinutes = "0",
    } = req.query;
    const pageNumber = Number(page);
    const pageSize = Number(limit);
    const timezoneOffset = Number(timezoneOffsetMinutes);
    if (!ORDER_VIEWS.has(view)) {
      return res.status(400).json({ message: "Invalid order view" });
    }
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      return res.status(400).json({ message: "Page must be a positive integer" });
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) {
      return res.status(400).json({ message: "Limit must be between 1 and 500" });
    }
    if (!Number.isInteger(timezoneOffset) || Math.abs(timezoneOffset) > 840) {
      return res.status(400).json({ message: "Invalid timezone offset" });
    }
    if (!["date", "orderNumber", "customer", "totalAmount", "items"].includes(String(sortBy))) {
      return res.status(400).json({ message: "Invalid order sort" });
    }
    if (!["asc", "desc"].includes(String(sortOrder))) {
      return res.status(400).json({ message: "Invalid sort order" });
    }
    if (!["true", "false"].includes(String(hideArchived))) {
      return res.status(400).json({ message: "Invalid hideArchived value" });
    }
    if (search && String(search).length > 100) {
      return res.status(400).json({ message: "Search query must be 100 characters or fewer" });
    }

    const filter = { storeId: req.store._id };
    if (view === "Archived") {
      filter.archived = true;
    } else {
      if (hideArchived === "true") filter.archived = { $ne: true };
      if (view === "Unfulfilled") {
        filter.fulfillmentStatus = { $in: ["Pending", "Confirmed", null] };
      } else if (view === "Unpaid") {
        filter.paymentStatus = { $in: ["Pending", null] };
      } else if (view === "Fulfilled") {
        filter.fulfillmentStatus = { $in: ["Shipped", "Delivered"] };
      }
    }

    if (search) {
      const escapedSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = { $regex: escapedSearch, $options: "i" };
      const [customerIds, productIds] = await Promise.all([
        Customer.distinct("_id", {
          storeId: req.store._id,
          $or: [{ name: searchRegex }, { email: searchRegex }],
        }),
        Product.distinct("_id", { storeId: req.store._id, title: searchRegex }),
      ]);
      filter.$or = [
        { orderNumber: searchRegex },
        { tags: searchRegex },
        { channel: searchRegex },
        {
          $expr: {
            $regexMatch: {
              input: { $toString: "$_id" },
              regex: escapedSearch,
              options: "i",
            },
          },
        },
      ];
      if (customerIds.length) filter.$or.push({ customer: { $in: customerIds } });
      if (productIds.length) filter.$or.push({ "items.product": { $in: productIds } });
    }

    const total = await Order.countDocuments(filter);
    const direction = sortOrder === "asc" ? 1 : -1;
    let orders;

    if (sortBy === "customer" || sortBy === "items") {
      const pipeline = [{ $match: filter }];
      if (sortBy === "customer") {
        pipeline.push(
          {
            $lookup: {
              from: "customers",
              localField: "customer",
              foreignField: "_id",
              as: "__customer",
            },
          },
          { $unwind: { path: "$__customer", preserveNullAndEmptyArrays: true } },
          { $set: { customer: "$__customer" } },
          { $unset: "__customer" },
          { $sort: { "customer.name": direction, createdAt: -1, _id: direction } },
        );
      } else {
        pipeline.push(
          {
            $set: {
              __itemCount: {
                $reduce: {
                  input: { $ifNull: ["$items", []] },
                  initialValue: 0,
                  in: { $add: ["$$value", { $ifNull: ["$$this.quantity", 0] }] },
                },
              },
            },
          },
          { $sort: { __itemCount: direction, createdAt: -1, _id: direction } },
          { $unset: "__itemCount" },
        );
      }
      pipeline.push(
        { $skip: (pageNumber - 1) * pageSize },
        { $limit: pageSize },
      );
      orders = await Order.aggregate(pipeline);
      if (orders.length) {
        await Order.populate(orders, [
          { path: "customer" },
          { path: "items.product" },
        ]);
      }
    } else {
      const sort =
        sortBy === "totalAmount"
          ? { totalAmount: direction, createdAt: -1 }
          : sortBy === "orderNumber"
            ? { orderNumber: direction, createdAt: -1 }
            : { date: direction, createdAt: direction, _id: direction };
      orders = await Order.find(filter)
        .populate("customer")
        .populate("items.product")
        .sort(sort)
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize);
    }
    const summary = await getTodayOrderSummary(req.store._id, timezoneOffset);

    res.status(200).json({
      count: total,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      summary,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

// GET SINGLE ORDER
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({ _id: id, storeId: req.store._id })
      .populate("customer")
      .populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch order",
      error: error.message,
    });
  }
};

// UPDATE ORDER
const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const updates = { ...req.body };
    delete updates.storeId;
    if (Array.isArray(updates.items)) {
      const preparedItems = await prepareOrderItems(updates.items, {
        storeId: req.store._id,
      });
      if (preparedItems.status) {
        return res.status(preparedItems.status).json({ message: preparedItems.message });
      }
      updates.items = preparedItems.orderItems;
      if (updates.shippingAmount !== undefined) {
        const shippingAmount = Number(updates.shippingAmount);
        if (!Number.isFinite(shippingAmount) || shippingAmount < 0) {
          return res.status(400).json({
            message: "Shipping amount must be a valid non-negative number",
          });
        }
        updates.shippingAmount = shippingAmount;
      }
      const currentOrder = await Order.findOne({
        _id: id,
        storeId: req.store._id,
      }).select("shippingAmount");
      if (!currentOrder) return res.status(404).json({ message: "Order not found" });
      updates.totalAmount =
        preparedItems.subtotal +
        Number(updates.shippingAmount ?? currentOrder.shippingAmount ?? 0);
    }
    if (updates.customer) {
      if (!mongoose.Types.ObjectId.isValid(updates.customer)) {
        return res.status(400).json({ message: "Invalid customer ID" });
      }
      const customer = await Customer.findOne({
        _id: updates.customer,
        storeId: req.store._id,
      });
      if (!customer) return res.status(404).json({ message: "Customer not found" });
    }

    const order = await Order.findOneAndUpdate(
      { _id: id, storeId: req.store._id },
      updates,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customer")
      .populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order updated successfully",
      order,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update order",
      error: error.message,
    });
  }
};

// DELETE ORDER
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOneAndDelete({ _id: id, storeId: req.store._id });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }
    await Customer.updateOne(
      { _id: order.customer, storeId: req.store._id },
      { $pull: { orders: order._id } },
    );

    res.status(200).json({
      message: "Order deleted successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete order",
      error: error.message,
    });
  }
};

// ---------------------------------------------------------------------------
// OWNER: Confirm / Cancel an order from the signed link sent on WhatsApp/email.
// GET  -> shows a small page with a button (safe: link previews can't change anything)
// POST -> actually applies the change
// ---------------------------------------------------------------------------
const escHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

function actionPage(res, status, title, message, form) {
  res.status(status).type("html").send(`<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(title)}</title>
<style>body{font-family:Arial,sans-serif;background:#f5f5f4;margin:0;display:flex;min-height:100vh;align-items:center;justify-content:center}
.card{background:#fff;max-width:420px;width:90%;padding:28px;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,.08);text-align:center}
h2{margin-top:0}p{color:#444;line-height:1.5}button{border:0;color:#fff;font-size:17px;font-weight:bold;padding:12px 26px;border-radius:8px;cursor:pointer}</style>
</head><body><div class="card"><h2>${escHtml(title)}</h2><p>${message}</p>${form || ""}</div></body></html>`);
}

const respondToOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const action = String(req.query.do || req.body?.do || "");
    const sig = String(req.query.sig || req.body?.sig || "");
    const rule = ACTIONS[action];

    if (!mongoose.Types.ObjectId.isValid(id) || !rule || !verifyOrderAction(id, action, sig)) {
      return actionPage(res, 403, "Invalid link", "Ye link galat ya expire hai.");
    }

    const order = await Order.findById(id).populate("customer").populate("items.product");
    if (!order) return actionPage(res, 404, "Order not found", "Ye order maujood nahi hai.");

    const current = order.fulfillmentStatus || "Pending";
    const shortId = String(order._id).slice(-6).toUpperCase();
    const customerName = escHtml(order.customer?.name || "Customer");

    if (current === rule.to) {
      return actionPage(res, 200, `Order #${shortId}`, `Ye order pehle hi <b>${rule.to}</b> hai.`);
    }
    if (!rule.from.includes(current)) {
      return actionPage(
        res,
        409,
        `Order #${shortId}`,
        `Ye order abhi <b>${escHtml(current)}</b> hai, is liye ${rule.label.toLowerCase()} nahi ho sakta.`,
      );
    }

    if (req.method !== "POST") {
      const form = `<form method="POST" action="${escHtml(req.originalUrl.split("?")[0])}">
        <input type="hidden" name="do" value="${escHtml(action)}"><input type="hidden" name="sig" value="${escHtml(sig)}">
        <button type="submit" style="background:${rule.color}">${rule.label} order #${shortId}</button></form>`;
      return actionPage(
        res,
        200,
        `${rule.label} order #${shortId}?`,
        `Customer: <b>${customerName}</b><br>Total: <b>Rs ${Number(order.totalAmount || 0).toLocaleString("en-US")}</b>`,
        form,
      );
    }

    await applyOrderAction(order, action);

    // Tell the customer (best effort; never blocks the owner's action)
    sendCustomerStatusEmail(order, rule.to).catch((e) => console.error("[notify] status email failed:", e.message));

    return actionPage(
      res,
      200,
      rule.to === "Confirmed" ? "Order confirmed ✅" : "Order cancelled ❌",
      `Order <b>#${shortId}</b> ab <b>${rule.to}</b> hai.<br>Customer ko email bhej di gayi hai.`,
    );
  } catch (error) {
    return actionPage(res, 500, "Error", escHtml(error.message));
  }
};

module.exports = {
  createOrder,
  createCheckoutOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  respondToOrder,
};
