import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { createCheckoutOrder, deleteAbandonedCheckout } from "../lib/api";
import { readStorage, removeStorage } from "../lib/storage";

const ACCENT = "#a3246f";

const HelpIcon = ({ className = "" }) => (
  <svg
    className={className}
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.25c-.7.35-1.1.9-1.1 1.65" />
    <circle cx="12" cy="16.8" r="0.5" fill="currentColor" />
  </svg>
);

const BagIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke={ACCENT}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 8h14l1 12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1L5 8z" />
    <path d="M9 11V7a3 3 0 0 1 6 0v4" />
  </svg>
);

const ChevronDown = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const inputBase =
  "w-full h-[49px] rounded-lg border border-[#dedede] bg-white px-3 text-[14px] text-[#1f1f1f] placeholder-[#6b6b6b] outline-none transition focus:border-[#a3246f] focus:ring-1 focus:ring-[#a3246f]";

function Field({ placeholder, type = "text", help, className = "", ...rest }) {
  return (
    <div className={`relative ${className}`}>
      <input
        type={type}
        placeholder={placeholder}
        className={`${inputBase} ${help ? "pr-10" : ""}`}
        {...rest}
      />
      {help && (
        <HelpIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#707070]" />
      )}
    </div>
  );
}

function Checkbox({ label }) {
  return (
    <label className="mt-3 flex cursor-pointer items-center gap-2 text-[14px] text-[#1f1f1f]">
      <input
        type="checkbox"
        className="h-4.5 w-4.5 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-[#c9c9c9] bg-white checked:border-[#a3246f] checked:bg-[#a3246f]"
      />
      {label}
    </label>
  );
}

const RadioDot = ({ checked }) => (
  <span
    className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
      checked ? "border-[#a3246f] bg-[#a3246f]" : "border-[#c9c9c9] bg-white"
    }`}
  >
    {checked && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
  </span>
);

const CardLogos = () => (
  <div className="flex shrink-0 items-center gap-1">
    <div className="flex h-6 w-9.5 items-center justify-center rounded-[3px] bg-[#1434cb]">
      <span className="text-[11px] font-extrabold italic tracking-tight text-white">
        VISA
      </span>
    </div>
    <div className="flex h-6 w-9.5 items-center justify-center rounded-[3px] bg-[#252525]">
      <span className="-mr-1.25 h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
      <span className="h-3.5 w-3.5 rounded-full bg-[#f79e1b] opacity-90" />
    </div>
    <div className="flex h-6 w-9.5 items-center justify-center overflow-hidden rounded-[3px] bg-linear-to-r from-[#e21836] via-[#00447c] to-[#007b84]">
      <span className="text-[7px] font-bold italic leading-2 text-white">
        UnionPay
      </span>
    </div>
  </div>
);

export default function EvelineCheckout() {
  const navigate = useNavigate();
  const [discount, setDiscount] = useState("");
  const [payment, setPayment] = useState("payfast");
  const [billing, setBilling] = useState("same");
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = JSON.parse(readStorage("shopify-cart") || "[]");
      return Array.isArray(savedCart) ? savedCart : [];
    } catch {
      return [];
    }
  });
  const [contact, setContact] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    apartment: "",
    city: "",
    postalCode: "",
    country: "Pakistan",
  });
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const shipping = 200;
  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0,
      ),
    [cartItems],
  );
  const itemCount = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );
  const returnToProduct = () => {
    const productId = cartItems[0]?.id;
    navigate(productId ? `/products/${productId}` : "/products");
  };
  const fmt = (n) =>
    "Rs " +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const updateContact = (field) => (event) => {
    setContact((current) => ({ ...current, [field]: event.target.value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    setError("");
    if (!cartItems.length) {
      setError("Your cart is empty. Add a product before placing an order.");
      return;
    }

    setPlacingOrder(true);
    try {
      const result = await createCheckoutOrder({
        name: `${contact.firstName} ${contact.lastName}`.trim(),
        email: contact.email.trim(),
        phone: contact.phone.trim(),
        location: [
          contact.address,
          contact.apartment,
          contact.city,
          contact.postalCode,
          contact.country,
        ]
          .filter(Boolean)
          .join(", "),
        paymentMethod:
          payment === "payfast"
            ? "PayFast"
            : payment === "bank"
              ? "Bank Deposit"
              : "Cash on Delivery",
        items: cartItems.map((item) => ({
          product: item.id,
          variantId: item.variantId || undefined,
          option: item.option || "",
          quantity: Number(item.quantity),
        })),
      });
      setPlacedOrder(result.order);
      setCartItems([]);
      removeStorage("shopify-cart");
      window.dispatchEvent(new Event("shopify-cart-updated"));
      const visitorId = readStorage("shopify-live-visitor-id", "session");
      if (visitorId) {
        deleteAbandonedCheckout(visitorId).catch(() => {});
      }
    } catch (orderError) {
      setError(orderError.message || "Order place nahi ho saka. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f5f5] px-4 py-12 text-[#1f1f1f]">
        <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-xl text-green-700">
            ✓
          </div>
          <h1 className="text-2xl font-semibold">Thank you for your order</h1>
          <p className="mt-2 text-sm text-gray-600">
            Order <strong>#{String(placedOrder._id).slice(-6)}</strong> has been saved.
            Payment status is pending until your selected payment is received.
          </p>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="mt-6 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-[#222]"
          >
            Continue shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-[#1f1f1f]">
      {/* Header */}
      <header className="h-35 border-b border-[#e5e5e5]">
        <div className="mx-auto flex h-full max-w-245.25 items-center justify-between px-4 lg:px-0">
          <div className="leading-none">
            <div
              className="text-[22px] font-medium tracking-[0.04em] text-[#1a1a1a]"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              EVELINE
            </div>
            <div className="mt-0.5 text-[6px] font-bold tracking-[0.55em] text-[#1a1a1a]">
              COSMETICS
            </div>
          </div>
          <button aria-label={`Cart, ${itemCount} items`} className="p-1">
            <BagIcon />
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex min-h-[calc(100vh-140px)] flex-col-reverse lg:grid lg:grid-cols-[52.7%_1fr]">
        {/* Left: form */}
        <main className="flex justify-end px-4 pb-16 pt-9 lg:pl-0 lg:pr-10.25">
          <div className="w-full lg:w-125">
            <form onSubmit={placeOrder}>
            {/* Contact */}
            <div className="flex items-baseline justify-between">
              <h2 className="text-[21px] font-semibold">Contact</h2>
              <a
                href="#"
                className="text-[14px] underline"
                style={{ color: ACCENT }}
              >
                Sign in
              </a>
            </div>
            <Field
              placeholder="Email"
              type="email"
              help
              required
              autoComplete="email"
              value={contact.email}
              onChange={updateContact("email")}
              className="mt-4"
            />
            <Checkbox label="Email me with news and offers" />

            {/* Delivery */}
            <h2 className="mb-4 mt-9 text-[21px] font-semibold">Delivery</h2>

            <div className="relative h-12.25 rounded-lg border border-[#dedede] bg-white px-3 focus-within:border-[#a3246f] focus-within:ring-1 focus-within:ring-[#a3246f]">
              <label className="absolute left-3 top-1.75 text-[12px] text-[#6b6b6b]">
                Country/Region
              </label>
              <select
                value={contact.country}
                onChange={updateContact("country")}
                className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-lg bg-transparent px-3 pb-1.5 pt-5.5 text-[14px] outline-none"
              >
                <option>Pakistan</option>
                <option>United Arab Emirates</option>
                <option>United Kingdom</option>
                <option>United States</option>
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#555]">
                <ChevronDown />
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <Field
                placeholder="First name"
                required
                autoComplete="given-name"
                value={contact.firstName}
                onChange={updateContact("firstName")}
              />
              <Field
                placeholder="Last name"
                required
                autoComplete="family-name"
                value={contact.lastName}
                onChange={updateContact("lastName")}
              />
            </div>

            <Field
              placeholder="Address"
              required
              autoComplete="street-address"
              value={contact.address}
              onChange={updateContact("address")}
              className="mt-2.5"
            />
            <Field
              placeholder="Apartment, suite, etc. (optional)"
              value={contact.apartment}
              onChange={updateContact("apartment")}
              className="mt-2.5"
            />

            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <Field
                placeholder="City"
                required
                autoComplete="address-level2"
                value={contact.city}
                onChange={updateContact("city")}
              />
              <Field
                placeholder="Postal code (optional)"
                autoComplete="postal-code"
                value={contact.postalCode}
                onChange={updateContact("postalCode")}
              />
            </div>

            <Field
              placeholder="Phone"
              type="tel"
              help
              required
              autoComplete="tel"
              value={contact.phone}
              onChange={updateContact("phone")}
              className="mt-2.5"
            />
            <Checkbox label="Save this information for next time" />

            {/* Shipping method */}
            <h3 className="mb-3 mt-9 text-[16px] font-semibold">
              Shipping method
            </h3>
            <label
              className="flex h-12.25 cursor-pointer items-center justify-between rounded-lg border px-3.5 text-[14px] font-semibold"
              style={{ borderColor: ACCENT, backgroundColor: "#fbf5f9" }}
            >
              <span>Standard</span>
              <span>{fmt(shipping)}</span>
              <input type="radio" name="shipping" defaultChecked className="hidden" />
            </label>

            {/* Payment */}
            <h2 className="mt-9 text-[21px] font-semibold leading-tight">
              Payment
            </h2>
            <p className="mb-3 mt-0.5 text-[14px] text-[#707070]">
              All transactions are secure and encrypted.
            </p>

            <div className="overflow-hidden rounded-lg border border-[#dedede]">
              {/* PayFast */}
              <label
                className="flex cursor-pointer items-center gap-3 px-3.5 py-3.5"
                style={
                  payment === "payfast"
                    ? { backgroundColor: "#fbf5f9", borderBottom: `1px solid ${ACCENT}` }
                    : { borderBottom: "1px solid #dedede" }
                }
              >
                <input
                  type="radio"
                  name="payment"
                  className="hidden"
                  checked={payment === "payfast"}
                  onChange={() => setPayment("payfast")}
                />
                <RadioDot checked={payment === "payfast"} />
                <span className="flex-1 text-[14px] font-medium leading-4.75">
                  PAYFAST(Pay via Debit/Credit/Wallet/Bank Account)
                </span>
                <CardLogos />
              </label>

              {payment === "payfast" && (
                <div className="border-b border-[#dedede] bg-[#f5f5f5] px-6 py-3.5 text-center text-[14px] leading-4.75">
                  Payment will remain pending until PayFast is connected and payment is received.
                </div>
              )}

              {/* Bank Deposit */}
              <label className="flex h-12 cursor-pointer items-center gap-3 border-b border-[#dedede] px-3.5">
                <input
                  type="radio"
                  name="payment"
                  className="hidden"
                  checked={payment === "bank"}
                  onChange={() => setPayment("bank")}
                />
                <RadioDot checked={payment === "bank"} />
                <span className="text-[14px] font-medium">Bank Deposit</span>
              </label>

              {/* COD */}
              <label className="flex h-12 cursor-pointer items-center gap-3 px-3.5">
                <input
                  type="radio"
                  name="payment"
                  className="hidden"
                  checked={payment === "cod"}
                  onChange={() => setPayment("cod")}
                />
                <RadioDot checked={payment === "cod"} />
                <span className="text-[14px] font-medium">
                  Cash on Delivery (COD)
                </span>
              </label>
            </div>

            {/* Billing address */}
            <h3 className="mb-3 mt-9 text-[16px] font-semibold">
              Billing address
            </h3>
            <div className="overflow-hidden rounded-lg border border-[#dedede]">
              <label
                className="flex h-12 cursor-pointer items-center gap-3 px-3.5"
                style={
                  billing === "same"
                    ? { backgroundColor: "#fbf5f9", borderBottom: `1px solid ${ACCENT}` }
                    : { borderBottom: "1px solid #dedede" }
                }
              >
                <input
                  type="radio"
                  name="billing"
                  className="hidden"
                  checked={billing === "same"}
                  onChange={() => setBilling("same")}
                />
                <RadioDot checked={billing === "same"} />
                <span className="text-[14px] font-medium">
                  Same as shipping address
                </span>
              </label>
              <label className="flex h-12 cursor-pointer items-center gap-3 px-3.5">
                <input
                  type="radio"
                  name="billing"
                  className="hidden"
                  checked={billing === "different"}
                  onChange={() => setBilling("different")}
                />
                <RadioDot checked={billing === "different"} />
                <span className="text-[14px] font-medium">
                  Use a different billing address
                </span>
              </label>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={placingOrder || cartItems.length === 0}
              className="mt-9.5 h-12.5 w-full rounded-lg bg-black text-[14px] font-semibold text-white transition hover:bg-[#222] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {placingOrder ? "Placing order…" : "Place order"}
            </button>

            {/* Terms */}
            <div className="mt-14">
              <a
                href="#"
                className="text-[13px] underline"
                style={{ color: ACCENT }}
              >
                Terms and policies
              </a>
            </div>
            </form>
          </div>
        </main>

        {/* Right: order summary */}
        <aside className="border-b border-[#e5e5e5] bg-[#f5f5f5] px-4 pb-10 pt-10 lg:border-b-0 lg:border-l lg:border-[#e5e5e5] lg:pl-10 lg:pr-0">
          <div className="w-full lg:w-100">
            <button
              type="button"
              onClick={returnToProduct}
              className="mb-6 inline-flex items-center gap-1 text-sm text-[#555] hover:text-black"
            >
              <ChevronLeft className="h-4 w-4" /> Back to product
            </button>
            {cartItems.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#cfcfcf] bg-white p-5 text-center">
                <p className="text-sm text-gray-600">Your cart is empty.</p>
                <button
                  type="button"
                  onClick={() => navigate("/products")}
                  className="mt-3 text-sm font-medium underline"
                  style={{ color: ACCENT }}
                >
                  Browse products
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item, index) => (
                  <div key={`${item.id}-${item.option || ""}-${index}`} className="flex items-start gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#e0e0e0] bg-white shadow-sm">
                      {item.image && (
                        <img src={item.image} alt={item.title || "Product"} className="h-full w-full object-contain" />
                      )}
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-4 pt-1.5">
                      <div>
                        <p className="text-[14px] leading-4.75">{item.title || "Product"}</p>
                        {item.option && (
                          <p className="mt-1 text-xs text-gray-500">{item.option}</p>
                        )}
                        <p className="mt-1 text-xs text-gray-500">
                          Qty {item.quantity} · {fmt(Number(item.price || 0))} each
                        </p>
                      </div>
                      <p className="whitespace-nowrap text-[14px]">
                        {fmt(Number(item.price || 0) * Number(item.quantity || 0))}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Discount */}
            <div className="mt-5.5 flex h-12.25 items-center rounded-lg border border-[#dedede] bg-white pl-2.5 pr-1.75">
              <input
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="Discount code"
                className="h-full flex-1 bg-transparent text-[14px] placeholder-[#6b6b6b] outline-none"
              />
              <button
                type="button"
                disabled={!discount}
                className="h-9 rounded-md bg-[#f0f0f0] px-3 text-[14px] font-medium text-[#707070] transition enabled:bg-[#a3246f] enabled:text-white"
              >
                Apply
              </button>
            </div>

            {/* Totals */}
            <div className="mt-7.5 space-y-1.5 text-[14px]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1">
                  Shipping
                  <HelpIcon className="h-3.5 w-3.5 text-[#707070]" />
                </span>
                <span>{fmt(shipping)}</span>
              </div>
              <div className="flex items-baseline justify-between pt-3.5">
                <span className="text-[19px] font-semibold">Total</span>
                <span className="flex items-baseline gap-2">
                  <span className="text-[12px] text-[#707070]">PKR</span>
                  <span className="text-[19px] font-semibold">
                  {fmt(subtotal + shipping)}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
