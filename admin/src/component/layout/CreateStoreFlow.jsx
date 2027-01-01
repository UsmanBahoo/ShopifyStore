import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  ChevronsUpDown,
  Info,
  Plus,
  Store,
} from "lucide-react";

/* ---------- shared bits ---------- */

function ShopifyLogo() {
  return (
    <div className="flex items-center gap-1.5">
      <svg width="22" height="24" viewBox="0 0 22 24" fill="none">
        <path
          d="M3 5.5 11 2l8 3.5L20 20l-9 3-9-3L3 5.5Z"
          fill="#95bf47"
        />
        <path
          d="M11.3 7.6c-.9 0-1.5.4-1.5 1 0 .5.4.8 1.3 1.2 1.4.5 2.4 1.1 2.4 2.5 0 1.6-1.2 2.6-3 2.6-.7 0-1.3-.1-1.8-.3l.2-1.2c.5.3 1.1.5 1.7.5.8 0 1.3-.4 1.3-1 0-.6-.5-.9-1.3-1.2-1.3-.5-2.3-1.2-2.3-2.5 0-1.5 1.2-2.5 2.9-2.5.5 0 1 .1 1.4.2l-.2 1.2a3 3 0 0 0-1.1-.3Z"
          fill="#fff"
        />
      </svg>
      <span className="text-white text-[17px] font-bold tracking-tight">
        shopify
      </span>
    </div>
  );
}

function Shell({ bg, onSkip, children }) {
  return (
    <div
      className="fixed inset-0 z-100 overflow-y-auto font-sans"
      style={{ background: bg }}
    >
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-7 pt-7">
        <ShopifyLogo />
        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="bg-white/10 hover:bg-white/20 text-white text-sm font-semibold rounded-full px-4 py-2 cursor-pointer transition-colors"
          >
            Skip
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

/* ---------- Step 1: add to organization ---------- */

function OrganizationStep({ storeCount, onNext }) {
  return (
    <Shell bg="#1a1a1a">
      <div className="min-h-screen flex flex-col items-center pt-35 px-4">
        <h1 className="text-white text-[28px] font-semibold tracking-tight text-center">
          Add this store to an organization?
        </h1>
        <p className="text-[#b5b5b5] text-[15px] mt-1 text-center">
          This lets you manage stores, users, and billing together
        </p>

        <div className="w-full max-w-94 mt-7">
          <button
            type="button"
            onClick={onNext}
            className="w-full bg-white rounded-2xl px-5 py-4.5 flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                <Store size={16} className="text-gray-700" />
              </div>
              <div className="leading-tight">
                <div className="text-[13px] font-semibold text-gray-900">
                  My Store
                </div>
                <div className="text-[13px] text-gray-500 mt-0.5">
                  {storeCount} {storeCount === 1 ? "store" : "stores"}
                </div>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-900" />
          </button>

          <div className="flex justify-end mt-5">
            <button
              type="button"
              onClick={onNext}
              className="flex items-center gap-2 text-white text-sm font-semibold cursor-pointer"
            >
              No, don't add
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- Step 2: checkout ---------- */

function CheckoutStep({ onNext }) {
  const field =
    "w-full bg-white text-[15px] text-gray-900 placeholder-gray-500 px-3.5 py-3.5 outline-none";

  return (
    <Shell
      bg="radial-gradient(ellipse at 30% 20%, #0f2623 0%, #050d0d 55%, #030808 100%)"
      onSkip={onNext}
    >
      <div className="min-h-screen flex items-center justify-center px-4 py-24">
        <div className="w-full max-w-259 grid md:grid-cols-2 rounded-[28px] border border-white/10 bg-white/3 p-1.5">
          {/* left: offer */}
          <div className="text-white px-7 pt-8 pb-6 flex flex-col">
            <h2 className="text-[26px] leading-8 font-semibold tracking-tight">
              Start for free,
              <br />
              stay for $1
            </h2>

            <div className="mt-9 text-[14px]">
              <div className="flex justify-between py-3.5 border-b border-white/10">
                <span className="text-white/60">Today</span>
                <span className="font-medium">3 days free</span>
              </div>
              <div className="flex justify-between py-3.5 border-b border-white/10">
                <span className="text-white/60">Dec 6</span>
                <span className="font-medium">
                  <s className="text-white/60 mr-1">$25</s>$1/mo for 3 months
                </span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-white/60">Always</span>
                <span className="font-medium">Cancel anytime</span>
              </div>
            </div>

            <div className="mt-auto pt-24">
              <button
                type="button"
                className="w-full flex items-center justify-between border border-white/15 rounded-lg px-3.5 py-2.5 text-[13px] font-medium cursor-pointer hover:bg-white/5"
              >
                Includes domain offer
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* right: payment */}
          <div className="bg-white rounded-3xl p-5">
            <button
              type="button"
              className="w-full bg-[#0070ba] rounded-full py-3 text-white text-xl font-bold italic cursor-pointer"
            >
              PayPal
            </button>
            <div className="text-center text-[13px] text-gray-500 my-2.5">or</div>

            <div className="border border-gray-300 rounded-xl overflow-hidden">
              <div className="relative border-b border-gray-300">
                <input className={field} placeholder="Card number" />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1.5">
                  <span className="w-5.5 h-3.5 rounded-xs bg-[#1434cb]" />
                  <span className="w-5.5 h-3.5 rounded-xs bg-[#eb001b]" />
                  <span className="w-5.5 h-3.5 rounded-xs bg-[#2e77bc]" />
                  <span className="w-5.5 h-3.5 rounded-xs bg-[#ff6000]" />
                </div>
              </div>
              <div className="grid grid-cols-2">
                <input
                  className={`${field} border-r border-gray-300`}
                  placeholder="MM / YY"
                />
                <div className="relative">
                  <input className={field} placeholder="CVV" />
                  <Info
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                </div>
              </div>
            </div>

            <input
              className="mt-3 w-full border border-gray-300 rounded-xl text-[15px] placeholder-gray-500 px-3.5 py-3.5 outline-none"
              placeholder="Address"
            />

            <div className="mt-3 grid grid-cols-[1fr_1.1fr] gap-3">
              <input
                className="border border-gray-300 rounded-xl text-[15px] placeholder-gray-500 px-3.5 py-3.5 outline-none"
                placeholder="Postal code"
              />
              <div className="relative border border-gray-300 rounded-xl px-3.5 pt-1.5 pb-1.5">
                <label className="block text-[11px] text-gray-500">
                  Country/region
                </label>
                <select
                  defaultValue="Pakistan"
                  className="w-full appearance-none bg-transparent text-[15px] text-gray-900 outline-none cursor-pointer pr-5"
                >
                  <option>Pakistan</option>
                  <option>United States</option>
                  <option>United Kingdom</option>
                  <option>India</option>
                  <option>United Arab Emirates</option>
                </select>
                <ChevronsUpDown
                  size={14}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-900 pointer-events-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onNext}
              className="mt-4 w-full bg-black text-white text-sm font-semibold rounded-full py-3 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
            >
              Subscribe for $1
            </button>

            <p className="mt-4 text-center text-[11.5px] leading-4.5 text-gray-600">
              Renews Mar 6, 2027 on Basic plan, $25/mo + tax.
              <br />
              Cancel before 3-day free trial ends to avoid charges.
            </p>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- Step 3: store details ---------- */

const OPTIONS = [
  "Sell online",
  "Sell in-store",
  "Dropshipping",
  "Print on demand",
  "Sell digital products",
  "Move existing store",
];

function DetailsStep({ suggestedName, onBack, onCreateStore, onSkip }) {
  const [selected, setSelected] = useState(["Sell online"]);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const submit = async () => {
    if (creating) return;
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError("Enter a store name between 2 and 80 characters.");
      return;
    }
    if (!selected.length) {
      setError("Select at least one setup option.");
      return;
    }

    setError("");
    setCreating(true);
    try {
      const result = await onCreateStore(trimmedName, selected);
      if (result !== true) {
        setError(typeof result === "string" ? result : "Your store could not be created.");
      }
    } catch (requestError) {
      setError(requestError.message || "Your store could not be created.");
    } finally {
      setCreating(false);
    }
  };

  const toggle = (opt) =>
    setSelected((prev) =>
      prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]
    );

  return (
    <Shell
      bg="radial-gradient(ellipse at 50% 0%, #0b1b1a 0%, #030909 60%, #020606 100%)"
      onSkip={creating ? undefined : onSkip}
    >
      <div className="min-h-screen flex flex-col items-center pt-35 px-4">
        <h1 className="text-white text-[24px] font-semibold tracking-tight">
          What can we help you do?
        </h1>
        <p className="text-[#b5b5b5] text-[15px] mt-1">
          Select all that apply. We'll tailor your setup.
        </p>

        <div className="relative mt-7">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="absolute -left-10.5 top-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft size={15} className="text-white" />
          </button>

          <div className="bg-white rounded-3xl p-4.5 w-94">
            <label className="block text-[13px] font-medium text-gray-900 mb-1.5">
              Store name
            </label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              maxLength={80}
              placeholder={suggestedName ? `e.g. ${suggestedName}` : "e.g. My Awesome Store"}
              className="w-full border border-gray-300 rounded-xl text-[15px] placeholder-gray-500 px-3.5 py-3 outline-none focus:border-black mb-4"
            />
            <p className="text-[13px] text-gray-500 mb-2">What do you want to do?</p>
            <div className="flex flex-wrap gap-2">
              {OPTIONS.map((opt) => {
                const on = selected.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggle(opt)}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium cursor-pointer transition-colors ${
                      on
                        ? "bg-black text-white"
                        : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                    }`}
                  >
                    {on ? <Check size={13} /> : <Plus size={13} />}
                    {opt}
                  </button>
                );
              })}
            </div>

            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <button
              type="button"
              onClick={submit}
              disabled={!name.trim() || !selected.length || creating}
              className="mt-5 w-full bg-black text-white text-sm font-semibold rounded-full py-3 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {creating ? "Creating store..." : "Create store"}
            </button>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ---------- Flow controller ---------- */

export default function CreateStoreFlow({
  storeCount = 1,
  suggestedName,
  initialStep = "organization",
  onClose = () => {},
  onCreateStore = async () => "Store could not be created.",
}) {
  const [step, setStep] = useState(initialStep);

  if (step === "organization")
    return <OrganizationStep storeCount={storeCount} onNext={() => setStep("checkout")} />;
  if (step === "checkout")
    return <CheckoutStep onNext={() => setStep("details")} />;
  return (
    <DetailsStep
      suggestedName={suggestedName}
      onBack={() => setStep("checkout")}
      onCreateStore={onCreateStore}
      onSkip={onClose}
    />
  );
}