const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// Routes
const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes");
const productRoutes = require("./routes/productRoutes");
const collectionRoutes = require("./routes/collectionRoutes");
const blogRoutes = require("./routes/blogRoutes");
const customerRoutes = require("./routes/customerRoutes");
const metafieldRoutes = require("./routes/metafield");
const orderRoutes = require("./routes/orderRoutes");
const themeRoutes = require("./routes/themeRoutes");
const whatsappRoutes = require("./routes/whatsappRoutes");
const billingRoutes = require("./routes/billingRoutes");
const growthRoutes = require("./routes/growthRoutes");
const attributionRoutes = require("./routes/attributionRoutes");
const companyRoutes = require("./routes/companyRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const reportsRoutes = require("./routes/reportsRoutes");
const liveViewRoutes = require("./routes/liveViewRoutes");
const draftOrderRoutes = require("./routes/draftOrderRoutes");
const shippingRoutes = require("./routes/shippingRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const transferRoutes = require("./routes/transferRoutes");
const giftCardRoutes = require("./routes/giftCardRoutes");
const catalogRoutes = require("./routes/catalogRoutes");
const rolloutRoutes = require("./routes/rolloutRoutes");
const sidebarRoutes = require("./routes/sidebarRoutes");


dotenv.config({ path: path.join(__dirname, ".env") });

connectDB();

const app = express();
const clientDist = path.join(__dirname, "..", "client", "dist");
const hasClientBuild = fs.existsSync(path.join(clientDist, "index.html"));

// Middleware
const clientOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors(clientOrigins.length ? { origin: clientOrigins } : undefined));
app.use(
  express.json({
    limit: "10mb",
    // raw body is needed to verify WhatsApp webhook signatures
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  }),
); // limit badhaya hai kyunke media/images base64 me bhi aa sakti hain
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

if (hasClientBuild) {
  app.use(express.static(clientDist));
} else {
  app.get("/", (req, res) => {
    res.send("Welcome to the Shopify Admin API");
  });
}

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/products", productRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/metafields", metafieldRoutes);
app.use("/api/order", orderRoutes); 
app.use("/api/themes", themeRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/growth", growthRoutes);
app.use("/api/attribution", attributionRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/live-view", liveViewRoutes);
app.use("/api/drafts", draftOrderRoutes);
app.use("/api/shipping", shippingRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/transfers", transferRoutes);
app.use("/api/gift-cards", giftCardRoutes);
app.use("/api/catalogs", catalogRoutes);
app.use("/api/rollouts", rolloutRoutes);
app.use("/api/sidebar", sidebarRoutes);

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

if (hasClientBuild) {
  app.get(/^\/(?!api\/|health(?:\/|$)).*/, (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Error handling (hamesha sab routes ke baad)
app.use(notFound);
app.use(errorHandler);

// Port
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  require("./services/notificationService").verifyEmail().catch(() => {}); // logs whether Gmail login works
  // Customer WhatsApp from your own number (QR login: Baileys or whatsapp-web.js) - only if enabled in .env
  const customerMode = String(process.env.WHATSAPP_CUSTOMER_MODE || "").toLowerCase();
  if (customerMode === "baileys") {
    require("./services/whatsappBaileysService").start();
  } else if (customerMode === "web") {
    require("./services/whatsappWebService").start();
  }
});
