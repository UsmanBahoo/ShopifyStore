import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Info,
  X,
  ChevronRight,
  MapPin,
  MoreHorizontal,
} from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const DEFAULT_CHECKOUT = {
  contactMethod: "email",
  showShopTracking: true,
  requireSignIn: false,
  customerInformation: {
    fullName: "last_name_only",
    companyName: "omit",
    addressLine2: "optional",
    shippingAddressPhone: "required",
  },
  marketingOptIn: {
    email: "checkout_and_signin",
    sms: "none",
    whatsapp: "none",
    preselectRegions: ["all"],
  },
  tippingEnabled: false,
  language: "English",
  addressCollection: "shipping_and_billing",
  addToCartLimit: true,
  lastSavedAt: null,
};

function mergeCheckout(current, patch) {
  return {
    ...current,
    ...patch,
    customerInformation: {
      ...current.customerInformation,
      ...patch.customerInformation,
    },
    marketingOptIn: {
      ...current.marketingOptIn,
      ...patch.marketingOptIn,
    },
  };
}

function hydrateCheckout(value = {}) {
  return mergeCheckout(DEFAULT_CHECKOUT, value);
}

/**
 * Checkout settings page
 * Single-file JSX + Tailwind replica
 */

function SectionCard({ children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200/80 shadow-sm p-4 ${className}`}
    >
      {children}
    </div>
  );
}

function Badge({ children, color = "gray" }) {
  const colors = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-green-100 text-green-800",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[color]}`}
    >
      {children}
    </span>
  );
}

function Select({ value, options, onChange, className = "" }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white hover:bg-gray-50 min-w-45 ${className}`}
    >
      {options.map(([optionValue, label]) => (
        <option key={optionValue} value={optionValue}>
          {label}
        </option>
      ))}
    </select>
  );
}

function Radio({ name, value, label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer select-none">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 accent-gray-900 shrink-0"
    />
      <span className="text-sm text-gray-900">{label}</span>
    </label>
  );
}

function Checkbox({ checked, onChange }) {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="w-4 h-4 rounded accent-gray-900 shrink-0"
    />
  );
}

function InfoRow({ label, right }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-gray-100 last:border-b-0">
      <p className="text-sm text-gray-900">{label}</p>
      {right}
    </div>
  );
}

function AdvancedRow({ icon: Icon, title, badge, subtitle, right, bordered = true }) {
  return (
    <div
      className={`flex items-center justify-between gap-4 px-4 py-4 hover:bg-gray-50 cursor-pointer ${
        bordered ? "border-b border-gray-100 last:border-b-0" : ""
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <Icon className="w-4 h-4 mt-0.5 text-gray-700 shrink-0" strokeWidth={1.75} />
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-900">{title}</p>
            {badge && <Badge>{badge}</Badge>}
          </div>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {right}
        <ChevronRight className="w-4 h-4 text-gray-500" strokeWidth={1.75} />
      </div>
    </div>
  );
}

export default function Checkout() {
  const navigate = useNavigate();
  const [checkout, setCheckout] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const checkoutRef = useRef(DEFAULT_CHECKOUT);
  const saveSequence = useRef(0);

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!active) return;
        const savedCheckout = hydrateCheckout(settings.checkout);
        checkoutRef.current = savedCheckout;
        setCheckout(savedCheckout);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load checkout settings.");
      });
    return () => {
      active = false;
    };
  }, []);

  const updateCheckout = async (patch) => {
    const previous = checkoutRef.current;
    const next = mergeCheckout(previous, patch);
    checkoutRef.current = next;
    setCheckout(next);
    setSaveStatus("Saving...");
    const requestId = ++saveSequence.current;

    try {
      const settings = await updateGeneralStoreSettingsRequest({ checkout: patch });
      if (requestId !== saveSequence.current) return;
      const savedCheckout = hydrateCheckout(settings.checkout);
      checkoutRef.current = savedCheckout;
      setCheckout(savedCheckout);
      setSaveStatus("Saved");
    } catch (error) {
      if (requestId !== saveSequence.current) return;
      checkoutRef.current = previous;
      setCheckout(previous);
      setSaveStatus(error.message || "Could not save checkout settings.");
    }
  };

  if (!checkout) {
    return (
      <div className="relative min-h-screen bg-gray-50 py-8 px-4">
        <button
          type="button"
          aria-label="Close"
          onClick={() => navigate("/home")}
          className="fixed top-20 right-6 z-50 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
        >
          <X size={16} className="text-gray-600" />
        </button>
        <p role={loadError ? "alert" : undefined} className="mx-auto max-w-3xl text-sm text-gray-700">
          {loadError || "Loading checkout settings..."}
        </p>
      </div>
    );
  }

  const lastSaved = checkout.lastSavedAt
    ? new Date(checkout.lastSavedAt).toLocaleString()
    : "Not saved yet";
  const marketingOptions = [
    ["none", "Don't show"],
    ["checkout_and_signin", "Checkout and sign-in"],
    ["checkout", "Checkout"],
    ["signin", "Sign-in"],
  ];

  return (
    <div className="relative min-h-screen bg-gray-50 py-8 px-4">
      <button
        type="button"
        aria-label="Close"
        onClick={() => navigate("/home")}
        className="fixed top-20 right-6 z-50 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Page heading */}
        <div className="flex items-center gap-2 px-1">
          <ShoppingCart className="w-5 h-5 text-gray-900" strokeWidth={1.75} />
          <h1 className="text-base font-semibold text-gray-900">Checkout</h1>
          <span
            aria-live="polite"
            className={`ml-auto text-xs ${
              saveStatus.startsWith("Could not") || saveStatus.includes("Invalid")
                ? "text-red-600"
                : "text-gray-500"
            }`}
          >
            {saveStatus}
          </span>
        </div>

        {loadError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </p>
        )}

        {/* Configurations */}
        <SectionCard>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-900">
              Configurations
            </h2>
            <Badge>New</Badge>
            <Info className="w-4 h-4 text-gray-400" strokeWidth={1.75} />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Customize checkout and customer accounts
          </p>

          <div className="mt-4 border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-900">
                    Ready to Cook Checkout
                  </p>
                  <Badge color="green">Active</Badge>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  Last saved: {lastSaved}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md hover:bg-gray-50">
                  <MoreHorizontal className="w-4 h-4 text-gray-700" />
                </button>
                <button type="button" className="bg-gray-900 text-white text-sm font-medium px-4 py-1.5 rounded-md hover:bg-gray-800">
                  Edit
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-start justify-between gap-3 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" strokeWidth={1.75} />
                <p className="text-sm text-blue-900">
                  Your customer accounts domain, which includes the Order
                  status page, is using the shopify.com domain instead of
                  foodtogo.pk.{" "}
                  <span className="underline font-medium cursor-pointer">
                    Change your customer accounts domain
                  </span>
                </p>
              </div>
              <X className="w-4 h-4 text-blue-700 shrink-0 cursor-pointer" strokeWidth={1.75} />
            </div>
          </div>
        </SectionCard>

        {/* Customer contact method */}
        <SectionCard>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-900">
              Customer contact method
            </h2>
            <Info className="w-4 h-4 text-gray-400" strokeWidth={1.75} />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            The contact method customers enter at checkout will receive order
            and shipping{" "}
            <span className="underline cursor-pointer">notifications</span>
          </p>

          <div className="mt-4 space-y-3">
            <Radio
              name="contactMethod"
              value="phone_or_email"
              label="Phone number or email"
              checked={checkout.contactMethod === "phone_or_email"}
              onChange={() => updateCheckout({ contactMethod: "phone_or_email" })}
            />
            <Radio
              name="contactMethod"
              value="email"
              label="Email"
              checked={checkout.contactMethod === "email"}
              onChange={() => updateCheckout({ contactMethod: "email" })}
            />
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <Checkbox
                checked={checkout.showShopTracking}
                onChange={(showShopTracking) => updateCheckout({ showShopTracking })}
              />
              <div>
                <p className="text-sm text-gray-900">
                  Show a link for customers to track their order with{" "}
                  <span className="underline cursor-pointer">Shop</span>
                </p>
                <p className="text-sm text-gray-500 mt-0.5">
                  Customers will be able to download the app from the order
                  status page
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Checkbox
                checked={checkout.requireSignIn}
                onChange={(requireSignIn) => updateCheckout({ requireSignIn })}
              />
              <div>
                <p className="text-sm text-gray-900">
                  Require customers to sign in to their account before
                  checkout
                </p>
                <p className="text-sm text-gray-500 mt-0.5">
                  Customers can only use email when sign-in is required
                </p>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Customer information */}
        <SectionCard>
          <h2 className="text-sm font-semibold text-gray-900">
            Customer information
          </h2>
          <div className="mt-3">
            <InfoRow
              label="Full name"
              right={
                <Select
                  value={checkout.customerInformation.fullName}
                  options={[
                    ["last_name_only", "Only require last name"],
                    ["first_and_last", "Require first and last name"],
                    ["omit", "Don't include"],
                  ]}
                  onChange={(fullName) =>
                    updateCheckout({ customerInformation: { fullName } })
                  }
                />
              }
            />
            <InfoRow
              label="Company name"
              right={
                <Select
                  value={checkout.customerInformation.companyName}
                  options={[
                    ["omit", "Don't include"],
                    ["optional", "Optional"],
                    ["required", "Required"],
                  ]}
                  onChange={(companyName) =>
                    updateCheckout({ customerInformation: { companyName } })
                  }
                />
              }
            />
            <InfoRow
              label="Address line 2 (apartment, unit, etc.)"
              right={
                <Select
                  value={checkout.customerInformation.addressLine2}
                  options={[
                    ["omit", "Don't include"],
                    ["optional", "Optional"],
                    ["required", "Required"],
                  ]}
                  onChange={(addressLine2) =>
                    updateCheckout({ customerInformation: { addressLine2 } })
                  }
                />
              }
            />
            <InfoRow
              label="Shipping address phone number"
              right={
                <Select
                  value={checkout.customerInformation.shippingAddressPhone}
                  options={[
                    ["omit", "Don't include"],
                    ["optional", "Optional"],
                    ["required", "Required"],
                  ]}
                  onChange={(shippingAddressPhone) =>
                    updateCheckout({
                      customerInformation: { shippingAddressPhone },
                    })
                  }
                />
              }
            />
          </div>
        </SectionCard>

        {/* Marketing opt-in */}
        <SectionCard>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-900">
              Marketing opt-in
            </h2>
            <Info className="w-4 h-4 text-gray-400" strokeWidth={1.75} />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Show a checkbox for customers to sign up for marketing
          </p>

          <div className="mt-4">
            <p className="text-sm font-semibold text-gray-900 mb-2">Email</p>
            <div className="flex items-center gap-3">
              <Select
                className="min-w-50"
                value={checkout.marketingOptIn.email}
                options={marketingOptions}
                onChange={(email) =>
                  updateCheckout({ marketingOptIn: { email } })
                }
              />
              <div className="flex-1 bg-gray-100 rounded-md px-3 py-2 text-sm text-gray-700">
                Email me with news and offers
              </div>
            </div>
            <div className="mt-3 border border-gray-200 rounded-lg px-4 py-3">
              <p className="text-sm text-gray-900">
                Preselect checkbox in certain regions
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                {checkout.marketingOptIn.preselectRegions.includes("all")
                  ? "All regions"
                  : checkout.marketingOptIn.preselectRegions.join(", ")}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-sm font-semibold text-gray-900 mb-2">SMS</p>
            <div className="flex items-center gap-3">
              <Select
                className="min-w-50"
                value={checkout.marketingOptIn.sms}
                options={marketingOptions}
                onChange={(sms) => updateCheckout({ marketingOptIn: { sms } })}
              />
              <div className="flex-1 bg-gray-100 rounded-md px-3 py-2 text-sm text-gray-400">
                Text me with news and offers
              </div>
            </div>
          </div>

          <div className="mt-5">
            <p className="text-sm font-semibold text-gray-900 mb-2">
              WhatsApp
            </p>
            <div className="flex items-center gap-3">
              <Select
                className="min-w-50"
                value={checkout.marketingOptIn.whatsapp}
                options={marketingOptions}
                onChange={(whatsapp) =>
                  updateCheckout({ marketingOptIn: { whatsapp } })
                }
              />
              <div className="flex-1 bg-gray-100 rounded-md px-3 py-2 text-sm text-gray-400">
                Message me on WhatsApp with news and offers
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Tipping */}
        <SectionCard>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-900">Tipping</h2>
            <Info className="w-4 h-4 text-gray-400" strokeWidth={1.75} />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Customers can choose between 3 presets or enter a custom amount
          </p>
          <div className="mt-4 flex items-center gap-2.5">
            <Checkbox
              checked={checkout.tippingEnabled}
              onChange={(tippingEnabled) => updateCheckout({ tippingEnabled })}
            />
            <p className="text-sm text-gray-900">
              Show tipping options at checkout
            </p>
          </div>
        </SectionCard>

        {/* Checkout language */}
        <SectionCard>
          <h2 className="text-sm font-semibold text-gray-900">
            Checkout language
          </h2>
          <div className="mt-3 flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3">
            <p className="text-sm text-gray-900">{checkout.language}</p>
            <button className="border border-gray-300 rounded-md px-3 py-1.5 text-sm font-medium text-gray-900 hover:bg-gray-50">
              Edit checkout content
            </button>
          </div>
        </SectionCard>

        {/* Advanced preferences */}
        <SectionCard className="p-0! overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <h2 className="text-sm font-semibold text-gray-900">
              Advanced preferences
            </h2>
          </div>
          <AdvancedRow
            icon={MapPin}
            title="Address collection"
            subtitle="Manage how you collect shipping and billing addresses"
            right={
              <Select
                className="min-w-50"
                value={checkout.addressCollection}
                options={[
                  ["shipping_and_billing", "Shipping and billing"],
                  ["shipping_only", "Shipping only"],
                ]}
                onChange={(addressCollection) =>
                  updateCheckout({ addressCollection })
                }
              />
            }
          />
          <AdvancedRow
            icon={ShoppingCart}
            title="Add-to-cart limit"
            badge="Recommended"
            subtitle="Protects your available inventory quantities from being revealed"
            right={(
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={checkout.addToCartLimit}
                  onChange={(addToCartLimit) =>
                    updateCheckout({ addToCartLimit })
                  }
                />
                <Badge color={checkout.addToCartLimit ? "green" : "gray"}>
                  {checkout.addToCartLimit ? "On" : "Off"}
                </Badge>
              </div>
            )}
            bordered={false}
          />
        </SectionCard>

        {/* Checkout rules */}
        <SectionCard>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-900">
              Checkout rules
            </h2>
            <Info className="w-4 h-4 text-gray-400" strokeWidth={1.75} />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Rules set parameters for how the cart or checkout responds to
            different customer scenarios. You can set product limits, perform
            age verification and more.
          </p>
          <div className="mt-4 border border-gray-200 rounded-lg px-4 py-4">
            <p className="text-sm text-gray-700">
              There are no apps installed with rules for checkout or cart.
              Visit the{" "}
              <span className="underline cursor-pointer">
                Shopify App Store
              </span>{" "}
              to install one.
            </p>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
