import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  Download,
  Star,
  ShoppingCart,
  ChevronDown,
  Info,
  Plus,
  Mic,
  PanelRight,
} from "lucide-react";
import { apiRequest } from "../../../lib/api";

/* ---------- Illustration: cart with red X ---------- */
const CartIllustration = () => (
  <svg viewBox="0 0 130 120" className="h-30 w-32.5" fill="none">
    <defs>
      <clipPath id="cartCircle">
        <circle cx="58" cy="65" r="55" />
      </clipPath>
    </defs>

    {/* grey disc with darker floor */}
    <circle cx="58" cy="65" r="55" fill="#e6e8ea" />
    <g clipPath="url(#cartCircle)">
      <rect x="0" y="92" width="130" height="40" fill="#d3d6d9" />
    </g>

    {/* items in cart */}
    <rect x="41" y="25" width="26" height="12" rx="2" fill="#8a8f94" />
    <polygon points="38,34 90,30 94,56 46,60" fill="#c2c5c8" />
    <polygon points="38,34 60,32 62,52 46,60" fill="#adb1b5" opacity=".7" />

    {/* cart */}
    <path
      d="M4 21 15 24 31 67c1 3 4 5 7 5h51"
      stroke="#0f7a5c"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="39" cy="96" r="6" fill="#0f7a5c" />
    <circle cx="81" cy="96" r="6" fill="#0f7a5c" />

    {/* red badge */}
    <circle cx="97" cy="25" r="23" fill="#e8715e" />
    <path
      d="M88 16 106 34M106 16 88 34"
      stroke="#fff"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

/* ---------- Floating Sidekick bar ---------- */
function SidekickBar() {
  return (
    <div className="fixed bottom-2 left-1/2 w-94 max-w-[calc(100%-24px)] -translate-x-1/2">
      <div className="flex h-12.5 items-center gap-2.5 rounded-full border border-gray-200 bg-white pl-4 pr-3 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 ring-2 ring-indigo-200">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5">
            <circle cx="6.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <circle cx="13.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <line x1="9.5" y1="10" x2="10.5" y2="10" stroke="#fff" strokeWidth="1.2" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Work with Sidekick"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
        <button type="button" aria-label="Add" className="text-gray-600 hover:text-gray-900">
          <Plus className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Voice" className="text-gray-600 hover:text-gray-900">
          <Mic className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <span className="h-4 w-px bg-gray-200" />
        <button type="button" aria-label="Toggle panel" className="text-gray-600 hover:text-gray-900">
          <PanelRight className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}

/* ---------- "App not installed" illustration ---------- */
const AppsIllustration = () => (
  <svg viewBox="0 0 170 160" className="h-40 w-42.5" fill="none">
    <defs>
      <clipPath id="appsDisc">
        <circle cx="76" cy="80" r="75" />
      </clipPath>
    </defs>
    {/* grey disc quadrants */}
    <circle cx="76" cy="80" r="75" fill="#eeeeee" />
    <g clipPath="url(#appsDisc)">
      <rect x="40" y="26" width="100" height="30" fill="#e4e4e4" />
      <rect x="120" y="30" width="30" height="120" fill="#e4e4e4" />
      <rect x="40" y="56" width="80" height="70" fill="#fff" />
    </g>
    {/* teal pill */}
    <path d="M10 56c0-6 4-10 10-10h8c6 0 10 4 10 10v38c0 6-4 10-10 10h-8c-6 0-10-4-10-10z" fill="#3a9a92" />
    {/* dashed add tile */}
    <rect x="48" y="50" width="54" height="54" rx="10" fill="#fff" stroke="#d6d6d6" strokeWidth="1.5" strokeDasharray="4 3" />
    <path d="M75 66v22M64 77h22" stroke="#bdbdbd" strokeWidth="3" strokeLinecap="round" />
    {/* orange quarter */}
    <path d="M18 110h30v30c-16-2-28-14-30-30z" fill="#e8b155" />
    {/* red tile */}
    <rect x="48" y="112" width="56" height="42" rx="12" fill="#e06a5a" />
    {/* green tile */}
    <rect x="94" y="8" width="68" height="68" rx="16" fill="#0f8460" />
  </svg>
);

/* ---------- Page: app not installed ---------- */
function AppNotInstalled({ onBack }) {
  return (
    <div className="relative min-h-screen bg-white font-sans text-gray-900 antialiased">
      <header className="px-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to abandoned checkouts"
          className="flex h-7.5 items-center gap-2 rounded-full border border-gray-200 bg-white px-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
          <ShoppingCart className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </header>

      <main className="mx-auto mt-11 w-full max-w-242 px-4">
        <section className="flex h-127.5 flex-col items-center rounded-[28px] border border-gray-200 bg-white pt-18.25 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <AppsIllustration />

          <h1 className="mt-10 text-[15px] font-medium">You don't have this app installed</h1>
          <p className="mt-4.75 text-[13px] text-gray-700">Get Messaging and try again.</p>

          <div className="mt-5.5 flex w-full max-w-150 items-center gap-3 rounded-xl border border-gray-300 bg-white p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-[10px] bg-linear-to-br from-orange-300 via-pink-400 to-fuchsia-500">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="white" stroke="#1a1a1a" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                <path d="M5 4h15v12H9l-4 3z" />
                <path d="m5.5 4.5 7 6 7-6" fill="none" />
              </svg>
            </div>
            <div className="min-w-0 flex-1 text-[13px] leading-5">
              <p>Shopify Messaging</p>
              <p className="flex items-center gap-1 text-gray-700">
                4.8 <Star className="h-3.5 w-3.5 fill-gray-600 text-gray-600" />
              </p>
              <p className="text-gray-900">Email tools made to grow your business—no coding required</p>
            </div>
            <button
              type="button"
              className="flex shrink-0 items-center gap-1.5 self-center rounded-full bg-gray-200/80 px-3 py-1.5 text-[12px] font-semibold text-gray-900 hover:bg-gray-200"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={2.2} />
              Install
            </button>
          </div>
        </section>
      </main>

      <SidekickBar />
    </div>
  );
}

export default function AbandonedCheckouts() {
  const [view, setView] = useState("list");
  const [filter, setFilter] = useState("Incomplete");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const [checkouts, setCheckouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest(`/live-view/abandoned-checkouts?status=${encodeURIComponent(filter)}`)
      .then((result) => {
        if (!active) return;
        setCheckouts(Array.isArray(result.checkouts) ? result.checkouts : []);
        setError("");
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError.message || "Abandoned checkouts could not be loaded");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  if (view === "app") return <AppNotInstalled onBack={() => setView("list")} />;

  return (
    <div className="relative min-h-screen bg-white font-sans text-gray-900 antialiased">
      {/* top bar */}
      <header className="flex items-center gap-2 px-4 pb-0 pt-2.5">
        <ShoppingCart className="h-4.25 w-4.25" strokeWidth={1.8} />
        <h1 className="text-[13px] font-medium">Abandoned checkouts</h1>
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-7.5 items-center gap-1 rounded-full border border-gray-200 bg-white pl-3 pr-2 text-[12px] font-medium shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-gray-50"
          >
            {filter}
            <ChevronDown
              className={`h-3 w-3 text-gray-600 transition-transform ${menuOpen ? "rotate-180" : ""}`}
              strokeWidth={2}
            />
          </button>

          {menuOpen && (
            <ul
              role="menu"
              className="absolute left-0 top-[calc(100%+6px)] z-20 w-33.25 rounded-xl border border-gray-200 bg-white p-1 shadow-[0_6px_20px_rgba(0,0,0,0.12)]"
            >
              {["Incomplete", "Blocked"].map((opt) => (
                <li key={opt} role="none">
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={filter === opt}
                    onClick={() => {
                      setFilter(opt);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[13px] hover:bg-gray-100 ${
                      filter === opt ? "font-medium" : ""
                    }`}
                  >
                    <span className="flex h-4 w-4 items-center justify-center">
                      {filter === opt && <Check className="h-4 w-4" strokeWidth={2} />}
                    </span>
                    {opt}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <main className="px-3.75">
        {/* info banner */}
        <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#d3f3fd] px-5 py-4.5">
          <Info className="h-3.75 w-3.75 shrink-0 fill-[#00b4e0] text-white" strokeWidth={2.2} />
          <p className="min-w-0 flex-1 text-[13px] leading-4.5">
            <span className="mr-1.5 font-semibold text-gray-900">
              Upgrade to the new abandoned checkout automation
            </span>
            <span className="text-[#0b5a6e]">
              A new abandoned checkout automation is available. The new version features improved
              email editing and workflow customization.
            </span>
          </p>
          <button
            type="button"
            onClick={() => setView("app")}
            className="shrink-0 rounded-full bg-[#b6e8f7] px-3 py-1.5 text-[12px] font-medium text-gray-900 transition hover:bg-[#a5e0f2]"
          >
            View automation
          </button>
        </div>

        {loading ? (
          <div className="mt-3.75 rounded-[20px] border border-gray-200 px-6 py-10 text-center text-[13px] text-gray-600">
            Loading abandoned checkouts...
          </div>
        ) : error ? (
          <div className="mt-3.75 rounded-[20px] border border-red-200 bg-red-50 px-6 py-6 text-[13px] text-red-700">
            {error}
          </div>
        ) : checkouts.length > 0 ? (
          <section className="mt-3.75 overflow-hidden rounded-[20px] border border-gray-200 bg-white">
            {checkouts.map((checkout) => (
              <div
                key={checkout._id}
                className="flex items-center justify-between border-b border-gray-200 px-5 py-4 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium">
                    {checkout.name || checkout.email || "Unknown customer"}
                  </p>
                  <p className="mt-1 text-[12px] text-gray-600">
                    {checkout.items?.length || 0} items · {checkout.currency || "PKR"} {Number(checkout.totalAmount || 0).toFixed(2)}
                  </p>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[12px] text-gray-700">
                  {checkout.status}
                </span>
              </div>
            ))}
          </section>
        ) : (
          <section className="mt-3.75 flex h-57.5 items-center rounded-[20px] border border-gray-200 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
            <div className="mx-auto flex w-full max-w-248 items-center justify-between px-6">
              <div>
                <h2 className="text-[22px] font-medium leading-7 tracking-[-0.01em]">
                  Abandoned checkouts will show here
                </h2>
                <p className="mt-2.5 max-w-130 text-[13px] leading-5 text-gray-900">
                  See when customers put an item in their cart but don’t check out. You can also email
                  customers a link to their cart.
                </p>
              </div>

              <div className="hidden shrink-0 sm:block">
                <CartIllustration />
              </div>
            </div>
          </section>
        )}

        <p className="mt-6.75 text-center text-[12px] font-medium">
          <a href="#" className="hover:underline">
            Learn more about abandoned checkouts
          </a>
        </p>
      </main>

      <SidekickBar />
    </div>
  );
}