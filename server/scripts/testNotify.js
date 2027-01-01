// Run:  npm run test:notify
// Sends a FAKE order: admin email + customer confirmation email + WhatsApp.
// Customer email goes to TEST_CUSTOMER_EMAIL if set, otherwise to your own NOTIFY_EMAIL.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { sendEmail, sendCustomerEmail, sendWhatsApp } = require("../services/notificationService");

const order = {
  _id: "TEST000000000000000000",
  currency: "PKR",
  totalAmount: 2200,
  shippingAmount: 200,
  paymentMethod: "Cash on Delivery",
  paymentStatus: "Pending",
  customer: {
    name: "Test Customer",
    phone: "03001234567",
    email: process.env.TEST_CUSTOMER_EMAIL || process.env.NOTIFY_EMAIL || process.env.GMAIL_USER,
    location: "Lahore, Pakistan",
  },
  items: [{ product: { title: "Test Product" }, quantity: 2, price: 1000, variantOption: "M" }],
};

async function run(label, fn, okMsg, skipMsg) {
  console.log(`---- ${label} ----`);
  try { console.log((await fn(order)) ? okMsg : skipMsg); }
  catch (e) { console.error(`${label} FAILED:`, e.message); }
}

(async () => {
  await run("ADMIN EMAIL TEST", sendEmail, "OK: admin inbox/spam check karein", "NAHI BHEJI: .env mein GMAIL_APP_PASSWORD bharein");
  await run("CUSTOMER EMAIL TEST", sendCustomerEmail, `OK: ${order.customer.email} par confirmation gayi`, "NAHI BHEJI: .env check karein");
  await run("WHATSAPP TEST", sendWhatsApp, "OK: phone check karein", "SKIP: owner WhatsApp alert band hai (sirf WHATSAPP_PROVIDER=twilio par chalta hai)");
})();
