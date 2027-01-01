import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";

/* ---------- small pieces ---------- */

const Chevron = ({ className = "h-3.5 w-3.5", dir = "down" }) => (
  <svg
    viewBox="0 0 20 20"
    className={`${className} ${dir === "right" ? "-rotate-90" : ""}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TextLink = ({ children, onClick }) => (
  <button type="button" onClick={onClick} className="underline hover:text-[#1a1a1a]">
    {children}
  </button>
);

function Illustration() {
  return (
    <svg viewBox="0 0 220 160" className="h-40 w-55" role="img" aria-label="Cards and documents">
      {/* back document */}
      <g transform="rotate(-4 55 90)">
        <rect x="18" y="38" width="76" height="102" rx="6" fill="#f4f4f4" stroke="#e0e0e0" />
        <rect x="26" y="50" width="12" height="10" rx="2" fill="#86a9a9" />
        <rect x="43" y="52" width="30" height="3" rx="1.5" fill="#d0d0d0" />
        <rect x="43" y="58" width="22" height="2.5" rx="1.25" fill="#e0e0e0" />
        <rect x="26" y="68" width="12" height="10" rx="2" fill="#86a9a9" />
        <rect x="43" y="70" width="30" height="3" rx="1.5" fill="#d0d0d0" />
        <rect x="43" y="76" width="22" height="2.5" rx="1.25" fill="#e0e0e0" />
        <rect x="26" y="86" width="12" height="10" rx="2" fill="#86a9a9" />
        <rect x="43" y="88" width="30" height="3" rx="1.5" fill="#d0d0d0" />
        <rect x="43" y="94" width="22" height="2.5" rx="1.25" fill="#e0e0e0" />
        <rect x="30" y="116" width="40" height="3" rx="1.5" fill="#e0e0e0" />
      </g>

      {/* ID card */}
      <g transform="rotate(3 130 32)">
        <rect x="90" y="8" width="80" height="48" rx="5" fill="#f6f6f6" stroke="#e6e6e6" />
        <rect x="90" y="8" width="34" height="48" rx="5" fill="#f2c45a" />
        <path d="M90 44h34v7a5 5 0 0 1-5 5H95a5 5 0 0 1-5-5Z" fill="#e9b13c" />
        <circle cx="106" cy="26" r="9" fill="#d89b6a" />
        <path d="M96 25c0-8 6-12 12-11 5 0 8 4 8 9-3-1-6-3-8-6-2 4-6 6-12 8Z" fill="#1d1d1d" />
        <path d="M97 56c0-7 4-10 9-10s9 3 9 10Z" fill="#f2f2f2" />
        <rect x="132" y="20" width="28" height="3" rx="1.5" fill="#dcdcdc" />
        <rect x="132" y="27" width="22" height="3" rx="1.5" fill="#e6e6e6" />
        <rect x="132" y="34" width="26" height="3" rx="1.5" fill="#e6e6e6" />
      </g>

      {/* black card */}
      <g transform="rotate(6 140 82)">
        <rect x="108" y="62" width="66" height="42" rx="5" fill="#222" />
        <rect x="108" y="72" width="66" height="7" fill="#0e0e0e" />
        <rect x="116" y="88" width="20" height="3" rx="1.5" fill="#555" />
      </g>

      {/* green card */}
      <g transform="rotate(10 160 100)">
        <rect x="126" y="76" width="64" height="44" rx="5" fill="#b9e4b3" stroke="#a5d49e" />
        <rect x="134" y="84" width="14" height="10" rx="2" fill="#e4f5e1" />
        <rect x="134" y="104" width="22" height="3" rx="1.5" fill="#8fc388" />
      </g>
    </svg>
  );
}

/* ---------- Payments page ---------- */

const Icon = ({ children, className = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 20 20"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const CardIcon = () => (
  <Icon>
    <rect x="2.5" y="4.5" width="15" height="11" rx="2.5" />
    <path d="M2.5 8h15" />
  </Icon>
);

const ChevronRight = () => (
  <Icon className="h-4 w-4 text-[#4a4a4a]">
    <path d="m7.5 5 5 5-5 5" />
  </Icon>
);

const Check = () => (
  <Icon className="h-3 w-3 shrink-0 text-[#303030]">
    <path d="m4.5 10.5 3.5 3.5 7.5-8" />
  </Icon>
);

const Plus = () => (
  <Icon className="h-3.5 w-3.5">
    <path d="M10 4v12M4 10h12" />
  </Icon>
);

const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-[#e3e3e3] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] ${className}`}
  >
    {children}
  </div>
);

const Pill = ({ children, dark, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full px-3 py-1.5 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900 ${
      dark
        ? "bg-[#1a1a1a] font-semibold text-white hover:bg-black"
        : "bg-[#ebebeb] text-[#1a1a1a] hover:bg-[#e0e0e0]"
    }`}
  >
    {children}
  </button>
);

const MethodBox = ({ onClick }) => (
  <div className="flex h-15 items-center justify-center rounded-2xl border border-dashed border-[#d4d4d4]">
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-full bg-[#ebebeb] px-3 py-1.5 text-xs font-medium text-[#1a1a1a] hover:bg-[#e0e0e0]"
    >
      <Plus />
      Method
    </button>
  </div>
);

/* ---- brand badges ---- */
const badge = "flex h-6 w-9 items-center justify-center rounded-md text-[9px] font-bold";

const Badges = () => (
  <div className="flex items-center gap-2">
    <span className={`${badge} bg-[#5a31f4] text-white`}>shop</span>
    <span className={`${badge} bg-[#1434cb] text-[10px] italic text-white`}>VISA</span>
    <span className={`${badge} bg-[#222]`}>
      <span className="-mr-1.5 h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
      <span className="h-3.5 w-3.5 rounded-full bg-[#f79e1b] opacity-90" />
    </span>
    <span className={`${badge} bg-[#016fd0] text-[7px] leading-2 text-white`}>AM<br />EX</span>
    <span className={`${badge} border border-[#e3e3e3] bg-white text-[6px] text-[#333]`}>
      DISCOVER
    </span>
    <span className={`${badge} border border-[#e3e3e3] bg-white`}>
      <span className="h-3.5 w-3.5 rounded-full border-[3px] border-[#0079be]" />
    </span>
    <span className="rounded-md bg-[#f1f1f1] px-1.5 py-1 text-[10px] text-[#4a4a4a]">+3</span>
  </div>
);

const configRows = [
  {
    label: "Payment capture method",
    icon: (
      <Icon>
        <path d="M3 12c3 0 4-5 7-5M10 7l-2-2.5M10 7l-3 .5M4 16h5" />
        <circle cx="13.5" cy="12.5" r="3" />
      </Icon>
    ),
  },
  {
    label: "Payment method customizations",
    icon: (
      <Icon>
        <path d="m4 13 5-9 5 3-5 9H5z" />
        <path d="m13 12 3 3" />
      </Icon>
    ),
  },
  {
    label: "Gift card expiration",
    icon: (
      <Icon>
        <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
        <path d="M8 8l4 4M12 8l-4 4" />
      </Icon>
    ),
  },
  {
    label: "Apple Wallet passes",
    icon: (
      <Icon>
        <path d="M4 7.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2V14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
        <path d="M6 5.5 12 3l1 2.5" />
      </Icon>
    ),
  },
];

function PaymentsMain({ onBack, onCompleteSetup, onLearnMore, onAddMethod, onAddManual }) {
  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to Finance"
        className="fixed left-3 top-2 z-10 flex items-center gap-2 rounded-full border border-[#e3e3e3] bg-white px-3.5 py-2 text-[#1a1a1a] shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
      >
        <Icon className="h-3.5 w-3.5">
          <path d="m12 5-5 5 5 5" />
        </Icon>
        <Icon className="h-4 w-4">
          <path d="M2.5 7.5 10 3l7.5 4.5M4.5 8.5v6M8 8.5v6M12 8.5v6M15.5 8.5v6M3 16.5h14" />
        </Icon>
      </button>

      <main className="mx-auto w-full max-w-196 px-4 pb-32 pt-14">
        <h1 className="text-[26px] font-medium leading-8 tracking-tight text-[#1a1a1a]">
          Payments
        </h1>

        {/* Warning banner */}
        <div className="mt-5 rounded-2xl bg-[#fff5c6] px-4 py-4 text-[#4f4700]">
          <div className="mb-2 flex items-center gap-2.5">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ffd900] text-[10px] font-bold text-[#4f4700]">
              !
            </span>
            <p className="text-[13px] font-medium text-[#1a1a1a]">
              Development stores can only process test payments
            </p>
          </div>
          <p className="text-[13px] leading-5">
            Activate the test payment provider, or set your payment provider to test mode. Learn
            more about testing in development stores.
          </p>
        </div>

        {/* Test payment gateway */}
        <h2 className="mb-3 mt-9 text-sm font-medium text-[#1a1a1a]">Test payment gateway</h2>
        <Card>
          <button
            type="button"
            className="flex h-14 w-full items-center gap-3 px-4 text-left text-[13px] hover:bg-gray-50 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            <CardIcon />
            <span className="flex-1">Payment methods</span>
            <span className="flex h-5.5 w-9 flex-col justify-center gap-1 rounded border border-[#d4d4d4] bg-[#f1f1f1] px-1">
              <span className="h-0.75 rounded bg-[#c4c4c4]" />
            </span>
            <ChevronRight />
          </button>
        </Card>

        {/* Shopify Payments */}
        <div className="mb-3 mt-9 flex items-center justify-between">
          <h2 className="text-sm font-medium text-[#1a1a1a]">Shopify Payments</h2>
          <div className="flex gap-2">
            <Pill onClick={onLearnMore}>Learn more</Pill>
            <Pill dark onClick={onCompleteSetup}>
              Complete setup
            </Pill>
          </div>
        </div>
        <Card className="p-4">
          <p className="mt-1 text-[13px] text-[#4a4a4a]">
            No transaction fees &middot; Card rates starting at 2.5% + $0.30
          </p>

          <div className="mt-4 rounded-xl bg-[#f6f6f6] px-3 py-3">
            <p className="text-[13px] text-[#1a1a1a]">
              Get up to{" "}
              <span className="underline decoration-dotted underline-offset-2">
                7.5% better performance
              </span>{" "}
              than any other provider on Shopify
            </p>
            <ul className="mt-2 space-y-1">
              {[
                "Tap into the 400+ million buyers who expect Shop Pay",
                "Sell in over 130 currencies and get paid in yours",
                "Access funding, credit, and a free business account for payouts and spending",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2 text-[13px] leading-5">
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3 flex min-h-14.5 flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ebebeb] px-5 py-3">
            <div className="flex items-center gap-3 text-[13px]">
              <CardIcon />
              Available payment methods
            </div>
            <Badges />
          </div>
        </Card>

        {/* More ways to pay */}
        <h2 className="mt-9 text-sm font-medium text-[#1a1a1a]">More ways to pay</h2>
        <p className="mb-3 mt-1 text-[13px] text-[#4a4a4a]">
          Offer methods processed offsite or through custom checkout integrations
        </p>
        <MethodBox onClick={onAddMethod} />

        {/* Manual payment methods */}
        <h2 className="mt-9 text-sm font-medium text-[#1a1a1a]">Manual payment methods</h2>
        <p className="mb-3 mt-1 text-[13px] text-[#4a4a4a]">
          Accept payments outside your online store, like bank deposits or cash on delivery
        </p>
        <MethodBox onClick={onAddManual} />

        {/* Payment configuration */}
        <h2 className="mb-3 mt-9 text-sm font-medium text-[#1a1a1a]">Payment configuration</h2>
        <Card className="px-2">
          <ul className="divide-y divide-[#ebebeb]">
            {configRows.map((r) => (
              <li key={r.label}>
                <button
                  type="button"
                  className="flex h-11.25w-full items-center gap-3 px-2 text-left text-[13px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                >
                  <span className="text-[#303030]">{r.icon}</span>
                  <span className="flex-1">{r.label}</span>
                  <ChevronRight />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={onLearnMore}
            className="text-xs font-medium text-[#1a1a1a] hover:underline"
          >
            Learn more about payments
          </button>
        </div>
      </main>

      <SidekickBar />
    </div>
  );
}

const SearchIcon = () => (
  <Icon className="h-4 w-4">
    <circle cx="9" cy="9" r="5.5" />
    <path d="m13.5 13.5 3.5 3.5" />
  </Icon>
);

function SidekickBar() {
  return (
      <div className="pointer-events-none fixed inset-x-0 bottom-3 flex justify-center">
        <div className="pointer-events-auto flex w-full max-w-94 items-center gap-3 rounded-full border border-[#e3e3e3] bg-white px-4 py-2.5 shadow-lg">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-900 text-[10px] text-white">
            S
          </span>
          <input
            type="text"
            placeholder="Work with Sidekick"
            aria-label="Work with Sidekick"
            className="flex-1 bg-transparent text-[13px] placeholder-[#616161] focus:outline-none"
          />
          <button type="button" aria-label="Add" className="text-[#616161] hover:text-[#303030]">
            <Plus />
          </button>
          <button type="button" aria-label="Voice input" className="text-[#616161] hover:text-[#303030]">
            <Icon>
              <rect x="7.5" y="2.5" width="5" height="9" rx="2.5" />
              <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" />
            </Icon>
          </button>
          <span className="h-4 w-px bg-[#e3e3e3]" />
          <button type="button" aria-label="Toggle panel" className="text-[#616161] hover:text-[#303030]">
            <Icon>
              <rect x="3.5" y="3.5" width="13" height="13" rx="2.5" />
              <path d="M12 4v12" />
            </Icon>
          </button>
        </div>
      </div>
  );
}

/* ---- Add payment method (full page) ---- */
function AddPaymentMethod({ onBack }) {
  const [tab, setTab] = useState("method");
  const [query, setQuery] = useState("");
  const tabs = [
    ["method", "Search by payment method"],
    ["provider", "Search by provider"],
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      <header className="sticky top-0 z-10 flex h-14.5 items-center gap-4 border-b border-[#ebebeb] bg-white px-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Payments"
          className="flex items-center gap-2 rounded-full border border-[#e3e3e3] bg-white px-3.5 py-2 text-[#1a1a1a] shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <Icon className="h-3.5 w-3.5">
            <path d="m12 5-5 5 5 5" />
          </Icon>
          <Icon className="h-4 w-4">
            <path d="M2.5 7.5 10 3l7.5 4.5M4.5 8.5v6M8 8.5v6M12 8.5v6M15.5 8.5v6M3 16.5h14" />
          </Icon>
        </button>
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-[13px] text-[#4a4a4a] hover:text-[#1a1a1a]"
        >
          <Icon className="h-4 w-4">
            <circle cx="9" cy="9" r="6" />
            <path d="M9 6v6M10.5 7.3c-.4-.5-2.5-.6-2.5.6s2.5.8 2.5 2-2.1 1.1-2.5.5" />
            <path d="m14 14 3 3" />
          </Icon>
          Payments
        </button>
      </header>

      <main className="mx-auto w-full max-w-196 px-4 pb-32 pt-8">
        <h1 className="text-[26px] font-medium leading-8 tracking-tight text-[#1a1a1a]">
          Add payment method
        </h1>

        <Card className="mt-6 p-4">
          <div role="tablist" className="flex gap-1">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`rounded-full px-3 py-1.5 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${
                  tab === id
                    ? "bg-[#e3e3e3] font-semibold text-[#1a1a1a]"
                    : "text-[#303030] hover:bg-[#f1f1f1]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mt-3 flex h-8 items-center gap-2 rounded-lg border border-[#d4d4d4] bg-white px-2.5 text-[#616161] shadow-sm focus-within:ring-2 focus-within:ring-gray-900">
            <SearchIcon />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search"
              className="flex-1 bg-transparent text-[13px] text-[#303030] placeholder-[#616161] focus:outline-none"
            />
          </label>
        </Card>
      </main>

      <SidekickBar />
    </div>
  );
}

/* ---- Add manual payment method (modal) ---- */
const manualMethods = ["Bank Deposit", "Money Order", "Cash on Delivery (COD)", "New custom method"];

function ManualMethodModal({ onClose, onSave }) {
  const [method, setMethod] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="manual-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-150 rounded-3xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="manual-title" className="text-[13px] font-semibold text-[#1a1a1a]">
            Add manual payment method
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3e3e3] text-[#303030] shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            <Icon className="h-3.5 w-3.5">
              <path d="m5 5 10 10M15 5 5 15" />
            </Icon>
          </button>
        </div>

        <label htmlFor="manual-method" className="mt-5 block text-[13px] font-medium text-[#1a1a1a]">
          Method <span className="text-[#c70a24]">*</span>
        </label>
        <div className="relative mt-2">
          <select
            id="manual-method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={`h-8 w-full appearance-none rounded-lg border border-[#d4d4d4] bg-white px-3 pr-9 text-[13px] shadow-sm focus:border-[#005bd3] focus:outline-none focus:ring-2 focus:ring-[#005bd3]/30 ${
              method ? "text-[#1a1a1a]" : "text-[#616161]"
            }`}
          >
            <option value="" disabled>
              Select a method
            </option>
            {manualMethods.map((m) => (
              <option key={m} value={m} className="text-[#1a1a1a]">
                {m}
              </option>
            ))}
          </select>
          <Icon className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4a4a4a]">
            <path d="m6 8 4-4 4 4M6 12l4 4 4-4" />
          </Icon>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Pill onClick={onClose}>Cancel</Pill>
          <button
            type="button"
            disabled={!method}
            onClick={() => onSave?.(method)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900 ${
              method
                ? "bg-[#1a1a1a] text-white hover:bg-black"
                : "cursor-not-allowed bg-[#e3e3e3] text-[#b5b5b5]"
            }`}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---- Payments: main page + sub screens ---- */
function PaymentsPage({ onBack, onCompleteSetup, onLearnMore }) {
  const [screen, setScreen] = useState("main"); // "main" | "add"
  const [manualOpen, setManualOpen] = useState(false);
  const [manualMethods, setManualMethods] = useState([]);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/stores/settings")
      .then((settings) => {
        if (active) setManualMethods(settings?.payments?.manualMethods || []);
      })
      .catch((loadError) => {
        if (active) setPaymentError(loadError.message || "Payment settings could not be loaded");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveManualMethod = async (method) => {
    const nextMethods = [...manualMethods, method];
    try {
      await apiRequest("/stores/settings", {
        method: "PATCH",
        body: { payments: { manualMethods: nextMethods } },
      });
      setManualMethods(nextMethods);
      setManualOpen(false);
      setPaymentError("");
    } catch (saveError) {
      setPaymentError(saveError.message || "Payment method could not be saved");
    }
  };

  if (screen === "add") return <AddPaymentMethod onBack={() => setScreen("main")} />;

  return (
    <>
      <PaymentsMain
        onBack={onBack}
        onCompleteSetup={onCompleteSetup}
        onLearnMore={onLearnMore}
        onAddMethod={() => setScreen("add")}
        onAddManual={() => setManualOpen(true)}
      />
      {manualOpen && (
        <ManualMethodModal
          onClose={() => setManualOpen(false)}
          onSave={saveManualMethod}
        />
      )}
      {paymentError && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-red-50 px-4 py-2 text-xs text-red-700">
          {paymentError}
        </div>
      )}
    </>
  );
}

/* ---------- page ---------- */

export default function Finance({
  onPayBills,
  onSetupTax,
  onInstallBillPay,
  onActivate,
  onDocument,
  onEarningsRate,
  onLearnMore,
  documentItems = ["Statements", "Tax documents", "Payout reports"],
}) {
  const [docsOpen, setDocsOpen] = useState(false);
  const [view, setView] = useState("finance"); // "finance" | "payments"
  const [financeData, setFinanceData] = useState(null);
  const [financeError, setFinanceError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/billing/summary")
      .then((result) => {
        if (active) setFinanceData(result);
      })
      .catch((loadError) => {
        if (active) setFinanceError(loadError.message || "Finance data could not be loaded");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!docsOpen) return;
    const onKey = (e) => e.key === "Escape" && setDocsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [docsOpen]);

  // Payments page
  if (view === "payments") {
    return <PaymentsPage onBack={() => setView("finance")} onLearnMore={onLearnMore} />;
  }

  const pill =
    "rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-[#1a1a1a] shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900";

  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      {/* Top-right actions */}
      <div className="flex justify-end gap-2 px-4 py-3">
        <button type="button" onClick={onPayBills} className={pill}>
          Pay bills
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setDocsOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={docsOpen}
            className={`${pill} flex items-center gap-1.5`}
          >
            Documents
            <Chevron />
          </button>

          {docsOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDocsOpen(false)} aria-hidden="true" />
              <ul
                role="menu"
                className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border border-gray-200 bg-white p-1 shadow-lg"
              >
                {documentItems.map((item) => (
                  <li key={item} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDocsOpen(false);
                        onDocument?.(item);
                      }}
                      className="w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-gray-100"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-242 px-4 pb-40 pt-4">
        <h1 className="text-2xl font-medium text-[#1a1a1a]">Finance</h1>

        <div className="mt-6 grid grid-cols-1 gap-3.5 lg:grid-cols-[318px_1fr]">
          {/* ---------------- Left column ---------------- */}
          <div className="pt-4">
            <h2 className="mb-3 text-sm font-medium text-[#1a1a1a]">Taxes</h2>
            <button
              type="button"
              onClick={onSetupTax}
              className="flex h-13.5 w-full items-center justify-between rounded-2xl border border-gray-200 bg-white px-4 text-left text-xs shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Set up tax collection
              <Chevron dir="right" className="h-3.5 w-3.5 text-[#404040]" />
            </button>

            <h2 className="mb-2.5 ml-4 mt-6 text-sm font-medium text-[#1a1a1a]">Tools</h2>
            <button
              type="button"
              onClick={onInstallBillPay}
              className="ml-4 block w-[calc(100%-1rem)] rounded-xl border border-gray-200 bg-white px-4 py-3 text-left hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              <span className="block text-xs font-medium text-[#1a1a1a]">Install Bill Pay</span>
              <span className="mt-2 block text-xs text-[#303030]">Schedule and pay bills to any vendor</span>
            </button>
          </div>

          {/* ---------------- Right column ---------------- */}
          <div>
            {financeError && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {financeError}
              </div>
            )}
            {financeData && (
              <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Card className="p-4">
                  <p className="text-xs text-[#616161]">Paid sales · 30 days</p>
                  <p className="mt-1 text-lg font-semibold text-[#1a1a1a]">
                    Rs {Number(financeData.paidSales || 0).toLocaleString()}
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-[#616161]">Pending orders</p>
                  <p className="mt-1 text-lg font-semibold text-[#1a1a1a]">
                    {financeData.pendingOrderCount || 0}
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-[#616161]">Unpaid invoices</p>
                  <p className="mt-1 text-lg font-semibold text-[#1a1a1a]">
                    {financeData.unpaidInvoiceCount || 0}
                  </p>
                </Card>
              </div>
            )}
            <section className="flex flex-col items-center rounded-3xl border border-gray-200 bg-white px-8 pb-8 pt-8 text-center shadow-sm">
              <Illustration />

              <h2 className="mt-3 text-2xl font-medium text-[#1a1a1a]">Start getting paid</h2>
              <p className="mt-4 max-w-105 text-xs leading-5 text-[#404040]">
                Set up Shopify Payments, the highest-converting payment provider, and get a Shopify
                Balance account for payouts and business expenses
              </p>
              <button
                type="button"
                onClick={() => {
                  setView("payments");
                  onActivate?.();
                }}
                className="mt-4 rounded-full bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
              >
                Activate Shopify Payments
              </button>
            </section>

            <div className="mt-6 space-y-3 px-4 text-xs leading-5 text-[#404040]">
              <p>
                Shopify is a tech company, not a bank. Shopify partners with Stripe Payments Company for
                money transmission services and account services with funds held at Fifth Third Bank,
                Members FDIC. Shopify Credit and Shopify Balance Visa® Commercial Credit cards are
                powered by Stripe and issued by Celtic Bank pursuant to a license from Visa U.S.A. Inc.
                All funding through Shopify Capital in the United States is issued by WebBank.
              </p>
              <p>
                Shopify rewards you with an <TextLink onClick={onEarningsRate}>Earnings rate</TextLink> on
                money in your Balance account(s). The rate is variable, and subject to change without
                notice. It accrues daily, and is compounded and paid monthly in the form of a credit to
                your Balance account.
              </p>
              <p>
                Learn more about <TextLink onClick={onLearnMore}>Shopify Finance</TextLink>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Floating assistant bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 flex justify-center">
        <div className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-full border border-gray-200 bg-white px-3 py-2 shadow-lg">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-900 text-xs text-white">
            S
          </div>
          <input
            type="text"
            placeholder="Work with Sidekick"
            aria-label="Work with Sidekick"
            className="flex-1 bg-transparent text-xs text-[#303030] placeholder-[#616161] focus:outline-none"
          />
          <button type="button" aria-label="Add" className="text-[#616161] hover:text-[#303030]">
            +
          </button>
          <button type="button" aria-label="Voice input" className="text-[#616161] hover:text-[#303030]">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="7.5" y="2.5" width="5" height="9" rx="2.5" />
              <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" strokeLinecap="round" />
            </svg>
          </button>
          <span className="h-4 w-px bg-gray-200" />
          <button type="button" aria-label="Toggle panel" className="text-[#616161] hover:text-[#303030]">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3.5" y="3.5" width="13" height="13" rx="2.5" />
              <path d="M12 4v12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}