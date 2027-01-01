const BillingInvoice = require("../model/BillingInvoice");
const Order = require("../model/Order");

const getBilling = async (req, res) => {
  try {
    const [invoices, totalCount] = await Promise.all([
      BillingInvoice.find({ storeId: req.store._id })
        .sort({ issuedAt: -1, _id: -1 })
        .lean(),
      BillingInvoice.countDocuments({ storeId: req.store._id }),
    ]);

    res.json({
      profile: req.store.billing.profile,
      paymentMethod: req.store.billing.paymentMethod,
      upcomingBill: req.store.billing.upcomingBill,
      invoices,
      totalCount,
    });
  } catch (error) {
    console.error("Could not load billing data:", error);
    res.status(500).json({ message: "Could not load billing data" });
  }
};

const getFinanceSummary = async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const [paidOrders, allRecentOrders, unpaidInvoices, invoices] = await Promise.all([
      Order.find({
        storeId: req.store._id,
        archived: { $ne: true },
        paymentStatus: "Paid",
        createdAt: { $gte: thirtyDaysAgo },
      }).select("totalAmount shippingAmount currency createdAt"),
      Order.find({
        storeId: req.store._id,
        archived: { $ne: true },
        createdAt: { $gte: thirtyDaysAgo },
      }).select("totalAmount shippingAmount currency paymentStatus fulfillmentStatus"),
      BillingInvoice.countDocuments({
        storeId: req.store._id,
        status: "Unpaid",
      }),
      BillingInvoice.find({ storeId: req.store._id })
        .sort({ issuedAt: -1 })
        .limit(12)
        .lean(),
    ]);

    const paidSalesByCurrency = {};
    let paidSales = 0;
    for (const order of paidOrders) {
      const currency = order.currency || "PKR";
      const amount = Number(order.totalAmount || 0);
      paidSales += amount;
      paidSalesByCurrency[currency] =
        (paidSalesByCurrency[currency] || 0) + amount;
    }

    const pendingSalesByCurrency = {};
    let pendingCount = 0;
    for (const order of allRecentOrders) {
      if (order.paymentStatus !== "Pending") continue;
      pendingCount += 1;
      const currency = order.currency || "PKR";
      pendingSalesByCurrency[currency] =
        (pendingSalesByCurrency[currency] || 0) +
        Number(order.totalAmount || 0);
    }

    res.json({
      period: {
        days: 30,
        start: thirtyDaysAgo,
        end: now,
      },
      paidSales,
      paidSalesByCurrency,
      paidOrderCount: paidOrders.length,
      pendingOrderCount: pendingCount,
      pendingSalesByCurrency,
      unpaidInvoiceCount: unpaidInvoices,
      upcomingBill: req.store.billing?.upcomingBill || null,
      paymentMethod: req.store.billing?.paymentMethod || null,
      payments: req.store.settings?.payments || null,
      invoices,
      documents: ["Statements", "Tax documents", "Payout reports"],
    });
  } catch (error) {
    console.error("Could not load finance summary:", error);
    res.status(500).json({ message: "Could not load finance summary" });
  }
};

const getCredit = async (req, res) => {
  const credit = req.store.credit || {};
  res.json({
    waitlistJoined: Boolean(credit.waitlistJoined),
    waitlistJoinedAt: credit.waitlistJoinedAt || null,
  });
};

const joinCreditWaitlist = async (req, res) => {
  req.store.set("credit.waitlistJoined", true);
  req.store.set("credit.waitlistJoinedAt", new Date());
  await req.store.save();
  res.json({
    waitlistJoined: true,
    waitlistJoinedAt: req.store.credit.waitlistJoinedAt,
  });
};

const leaveCreditWaitlist = async (req, res) => {
  req.store.set("credit.waitlistJoined", false);
  req.store.set("credit.waitlistJoinedAt", null);
  await req.store.save();
  res.json({
    waitlistJoined: false,
    waitlistJoinedAt: null,
  });
};

const getBillPayStatus = async (req, res) => {
  const billPay = req.store.billPay || {};
  res.json({
    identityVerified: Boolean(billPay.identityVerified),
    identityVerifiedAt: billPay.identityVerifiedAt || null,
    installed: Boolean(billPay.installed),
    installedAt: billPay.installedAt || null,
  });
};

const verifyBillPayIdentity = async (req, res) => {
  req.store.set("billPay.identityVerified", true);
  req.store.set("billPay.identityVerifiedAt", new Date());
  await req.store.save();
  res.json({
    identityVerified: true,
    identityVerifiedAt: req.store.billPay.identityVerifiedAt,
  });
};

const installBillPay = async (req, res) => {
  if (!req.store.billPay?.identityVerified) {
    return res.status(409).json({
      message: "Identity verification is required before installing Bill Pay",
    });
  }
  req.store.set("billPay.installed", true);
  req.store.set("billPay.installedAt", new Date());
  await req.store.save();
  res.status(201).json({
    installed: true,
    installedAt: req.store.billPay.installedAt,
  });
};

const uninstallBillPay = async (req, res) => {
  req.store.set("billPay.installed", false);
  req.store.set("billPay.installedAt", null);
  await req.store.save();
  res.json({ installed: false, installedAt: null });
};

const patchBillingProfile = async (req, res) => {
  const updates = req.body || {};
  const allowedFields = {
    name: 120,
    company: 120,
    email: 254,
    address: 200,
    city: 100,
    country: 80,
    postal: 20,
  };

  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    return res.status(400).json({ message: "Invalid billing profile" });
  }

  const unknownFields = Object.keys(updates).filter(
    (field) => !Object.hasOwn(allowedFields, field),
  );
  if (unknownFields.length) {
    return res.status(400).json({ message: "Billing profile contains unsupported fields" });
  }

  for (const [field, maxLength] of Object.entries(allowedFields)) {
    if (updates[field] === undefined) continue;
    if (typeof updates[field] !== "string" || updates[field].length > maxLength) {
      return res.status(400).json({ message: `Invalid billing ${field}` });
    }
    const value = updates[field].trim();
    if (field === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return res.status(400).json({ message: "Enter a valid billing email" });
    }
    req.store.set(`billing.profile.${field}`, value);
  }

  try {
    await req.store.save();
    return res.json({ profile: req.store.billing.profile });
  } catch (error) {
    console.error("Could not save billing profile:", error);
    return res.status(500).json({ message: "Could not save billing profile" });
  }
};

module.exports = {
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
};
