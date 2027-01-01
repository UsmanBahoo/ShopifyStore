import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  X,
  MapPin,
  ChevronDown,
  ChevronsUpDown,
  Search,
  Package,
  BadgePercent,
  Network,
  Archive,
  ScanBarcode,
  ShieldCheck,
  Plus,
  Mic,
  PanelRight,
} from "lucide-react";

const features = [
  { icon: BadgePercent, text: "Up to 87% off shipping labels" },
  { icon: Network, text: "Orders from every sales channel in one place" },
  { icon: Archive, text: "Pick, pack, and ship up to 250 orders at once" },
  { icon: ScanBarcode, text: "Scan items to verify before they ship" },
  { icon: ShieldCheck, text: "$200 insurance included with every label" },
];

/* ---------- Carrier logos ---------- */
const UspsLogo = () => (
  <div className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#1f4a8f]">
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="white">
      <path d="M3 6h18l-6 5h-5l-3 2 3 1h7l-5 4H3l3-4-3-1z" opacity=".95" />
    </svg>
  </div>
);

const UpsLogo = () => (
  <div className="flex h-7 w-7 items-center justify-center">
    <svg viewBox="0 0 24 28" className="h-7 w-6">
      <path
        d="M12 1 2 4v11c0 6 4 10 10 12 6-2 10-6 10-12V4z"
        fill="#3b1f0b"
        stroke="#f2b705"
        strokeWidth="1.2"
      />
      <path d="M2 4 12 1l10 3v5C17 8 7 8 2 9z" fill="#f2b705" opacity=".0" />
      <text
        x="12"
        y="17"
        textAnchor="middle"
        fontSize="8"
        fontWeight="800"
        fill="#f2b705"
        fontFamily="Arial"
      >
        ups
      </text>
    </svg>
  </div>
);

const DhlLogo = () => (
  <div className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#ffcc00]">
    <span className="-skew-x-12 text-[8px] font-black tracking-tight text-[#d40511]">
      DHL
    </span>
  </div>
);

/* ---------- Rate card ---------- */
const RateCard = ({ logo, name, days, badge, className = "" }) => (
  <div
    className={`flex h-12.5 w-55.25 items-center gap-3 rounded-md border border-gray-200/80 bg-white px-3 shadow-[0_1px_4px_rgba(0,0,0,0.06)] ${className}`}
  >
    {logo}
    <div className="min-w-0 flex-1 leading-tight">
      <p className="text-[11px] font-semibold text-gray-900">{name}</p>
      <p className="mt-0.5 text-[9px] text-gray-500">{days}</p>
    </div>
    {badge && (
      <span className="self-start rounded bg-sky-100 px-1.5 py-0.5 text-[8px] font-semibold text-sky-700">
        {badge}
      </span>
    )}
  </div>
);

/* ---------- Boxes illustration ---------- */
const Barcode = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#fff" />
    <rect x={x + 2} y={y + 2} width={w * 0.45} height={3} fill="#555" />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect
        key={i}
        x={x + 3 + i * ((w - 6) / 14)}
        y={y + h * 0.45}
        width={i % 3 === 0 ? 2 : 1}
        height={h * 0.45}
        fill="#222"
      />
    ))}
  </g>
);

const Boxes = () => (
  <svg viewBox="0 0 320 250" className="h-full w-full" fill="none">
    <defs>
      <filter id="blur" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
    </defs>

    {/* ground shadow */}
    <ellipse cx="190" cy="228" rx="120" ry="12" fill="#000" opacity=".12" filter="url(#blur)" />

    {/* big box */}
    <polygon points="0,118 63,92 275,108 212,152" fill="#dcae74" />
    <polygon points="0,118 212,152 212,232 0,192" fill="#c68f55" />
    <polygon points="212,152 275,108 275,186 212,232" fill="#a87440" />
    <polygon points="0,118 212,152 212,160 0,126" fill="#000" opacity=".05" />
    {/* label on big box */}
    <g transform="translate(160 150) skewY(8) ">
      <rect width="46" height="62" fill="#f4f2ee" stroke="#cfcac2" strokeWidth=".6" transform="skewY(0)" />
      <rect x="4" y="4" width="14" height="8" fill="#555" />
      <rect x="22" y="5" width="18" height="2" fill="#aaa" />
      <rect x="22" y="9" width="14" height="2" fill="#bbb" />
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={i} x={4 + i * 1.8} y="30" width={i % 3 === 0 ? 1.3 : 0.8} height="24" fill="#222" />
      ))}
    </g>

    {/* middle box */}
    <polygon points="98,104 150,86 262,98 214,118" fill="#e0b57d" />
    <polygon points="98,104 214,118 214,150 98,134" fill="#c9915a" transform="translate(0 0)" opacity="0" />
    <polygon points="100,98 214,114 214,152 100,134" fill="#cf9a62" />
    <polygon points="214,114 262,92 262,128 214,152" fill="#ac7843" />

    {/* top small box */}
    <polygon points="118,28 172,10 254,22 196,48" fill="#e6bf8a" />
    <polygon points="118,28 196,48 196,100 118,80" fill="#cf9a62" />
    <polygon points="196,48 254,22 254,72 196,100" fill="#ac7843" />
    {/* label on top */}
    <polygon points="160,24 196,16 232,24 196,34" fill="#f1efe9" stroke="#d8d3ca" strokeWidth=".5" />
    <rect x="178" y="22" width="22" height="2" fill="#777" transform="skewX(-10)" />

    {/* small box left */}
    <polygon points="34,78 66,64 108,72 74,92" fill="#dcae74" />
    <polygon points="34,78 74,92 74,138 34,122" fill="#c68f55" />
    <polygon points="74,92 108,72 108,114 74,138" fill="#a87440" />
    <Barcode x={42} y={92} w={26} h={30} />
  </svg>
);


/* ---------- Shipping rate calculator modal ---------- */
const FlagUS = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5 rounded-full">
    <defs>
      <clipPath id="flagClip">
        <circle cx="10" cy="10" r="10" />
      </clipPath>
    </defs>
    <g clipPath="url(#flagClip)">
      <rect width="20" height="20" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={i * 1.54} width="20" height="1.54" fill="#d22f46" />
      ))}
      <rect width="9" height="10.8" fill="#3c3b6e" />
    </g>
  </svg>
);

const labelCls = "mb-1.5 block text-[13px] font-medium text-gray-900";
const fieldCls =
  "w-full rounded-lg border border-gray-300 bg-white text-[13px] text-gray-900 shadow-[0_1px_0_rgba(0,0,0,0.04)]";

function ShippingRateModal({ open, onClose }) {
  const [destination, setDestination] = useState("");
  const [weight, setWeight] = useState("1");
  const [weightUnit, setWeightUnit] = useState("lb");
  const [origin, setOrigin] = useState(null);
  const [rates, setRates] = useState([]);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    apiRequest("/shipping")
      .then((result) => {
        if (active) setOrigin(result.origin);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Shipping details could not be loaded");
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const canSubmit = destination.trim().length > 0 && Number(weight) > 0;

  const calculateRates = async (event) => {
    event.preventDefault();
    setCalculating(true);
    setError("");
    try {
      const result = await apiRequest("/shipping/rates", {
        method: "POST",
        body: {
          destination,
          weight: Number(weight),
          weightUnit,
        },
      });
      setRates(Array.isArray(result.rates) ? result.rates : []);
      setOrigin(result.origin || origin);
    } catch (calculateError) {
      setError(calculateError.message || "Shipping rates could not be calculated");
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rate-calc-title"
        className="relative flex h-144.75 max-h-full w-full max-w-245 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* header */}
        <div className="flex h-15 shrink-0 items-center justify-between px-5">
          <h2 id="rate-calc-title" className="text-[15px] font-semibold text-gray-900">
            Shipping rate calculator
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* body */}
        <div className="flex min-h-0 flex-1">
          {/* left form */}
          <form
            onSubmit={calculateRates}
            className="flex w-full flex-col justify-between px-4 pb-4 pt-4.5 md:w-134 md:shrink-0"
          >
            <div className="space-y-4.5">
              {/* from */}
              <div>
                <label className={labelCls}>Shipping from</label>
                <button
                  type="button"
                  className={`${fieldCls} flex items-center gap-3 border-gray-400 px-3 py-2.5 text-left`}
                >
                  <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span className="min-w-0 flex-1 leading-5">
                    <span className="block">{origin?.name || "Store location"}</span>
                    <span className="block text-gray-600">
                      {[origin?.address, origin?.city, origin?.postal].filter(Boolean).join(", ") || "Address not set"}
                    </span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={2} />
                </button>
              </div>

              {/* to */}
              <div>
                <label className={labelCls}>Shipping to</label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Country"
                    className="flex h-8 w-15.25 items-center justify-center gap-1.5 rounded-full border border-gray-300 bg-white shadow-[0_1px_0_rgba(0,0,0,0.04)]"
                  >
                    <FlagUS />
                    <ChevronsUpDown className="h-3.5 w-3.5 text-gray-600" />
                  </button>
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-700" />
                    <input
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className={`${fieldCls} h-8 rounded-full pl-8 pr-3 focus:border-gray-900 focus:outline-none`}
                    />
                  </div>
                </div>
              </div>

              {/* package */}
              <div>
                <label className={labelCls}>Package</label>
                <button
                  type="button"
                  className={`${fieldCls} flex items-center gap-3 border-gray-400 px-3 py-2 text-left`}
                >
                  <Package className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span className="flex-1">
                    Sample box <span className="text-gray-600">· 8.6 × 5.4 × 1.6 in, 0 lb</span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={2} />
                </button>
              </div>

              {/* weight */}
              <div>
                <label className={labelCls}>Total weight</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    min="0"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className={`${fieldCls} h-8 flex-1 rounded-lg px-2.5 focus:border-gray-900 focus:outline-none`}
                  />
                  <button
                    type="button"
                    onClick={() => setWeightUnit((current) => current === "lb" ? "kg" : "lb")}
                    className="flex h-8 w-13.25 items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white text-[13px] shadow-[0_1px_0_rgba(0,0,0,0.04)]"
                  >
                    {weightUnit} <ChevronsUpDown className="h-3.5 w-3.5 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={!canSubmit || calculating}
                className="rounded-full bg-gray-900 px-3 py-2 text-[13px] font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
              >
                {calculating ? "Calculating..." : "Calculate discounted rates"}
              </button>
            </div>
          </form>

          {/* right panel */}
          <div className="hidden flex-1 items-center justify-center bg-[#f5f5f5] px-8 md:flex">
            {error ? (
              <p className="max-w-105 text-center text-[13px] leading-5 text-red-600">{error}</p>
            ) : rates.length > 0 ? (
              <div className="w-full max-w-105 space-y-2">
                {rates.map((rate) => (
                  <div key={rate.code} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3">
                    <div>
                      <p className="text-[13px] font-semibold">{rate.name}</p>
                      <p className="mt-1 text-[11px] text-gray-500">{rate.days}</p>
                    </div>
                    <p className="text-[13px] font-semibold">${rate.amount.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="max-w-105 text-center text-[13px] leading-5 text-gray-600">
                Calculate how much you’ll save when you buy labels at discounted rates from Shopify
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function ShippingLabels() {
  const [calcOpen, setCalcOpen] = useState(false);
  const [eligibleOrders, setEligibleOrders] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/shipping")
      .then((result) => {
        if (active) setEligibleOrders(result.eligibleOrders);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-white font-sans text-gray-900 antialiased">
      {/* top bar */}
      <header className="flex items-center gap-2.5 px-5 py-5">
        <Package className="h-4.25 w-4.25 text-gray-900" strokeWidth={1.8} />
        <span className="text-[13px] font-medium">Shipping labels</span>
      </header>

      {/* hero card */}
      <main className="mx-auto mt-10.5 w-full max-w-234 px-4">
        <section className="relative h-118 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          {/* left content */}
          <div className="absolute left-8 top-1/2 -translate-y-1/2">
            <h1 className="max-w-75 text-[22px] font-medium leading-7 tracking-[-0.01em]">
              Everything you need to ship, included in your plan
            </h1>

            <ul className="mt-5 space-y-2.5">
              {features.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-[13px] text-gray-600">
                  <Icon className="h-4 w-4 shrink-0 text-gray-500" strokeWidth={1.6} />
                  {text}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setCalcOpen(true)}
              className="mt-8 rounded-full bg-gray-200/80 px-3 py-2 text-[13px] font-medium text-gray-900 transition hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
            >
              {eligibleOrders === null
                ? "Calculate rates"
                : `Calculate rates · ${eligibleOrders} eligible order${eligibleOrders === 1 ? "" : "s"}`}
            </button>
          </div>

          {/* right illustration */}
          <div className="absolute right-0 top-0 hidden h-full w-93.75 md:block">
            {/* soft rainbow glow */}
            <div
              aria-hidden
              className="absolute left-10 top-15 h-75 w-75 rounded-full opacity-70 blur-2xl"
              style={{
                background:
                  "radial-gradient(circle at 70% 40%, rgba(255,243,170,.8) 0%, rgba(170,240,200,.55) 35%, rgba(170,225,255,.35) 60%, rgba(255,255,255,0) 75%)",
              }}
            />

            {/* rate cards */}
            <div className="absolute left-1.25 top-12.5 space-y-2.5">
              <RateCard logo={<UspsLogo />} name="Ground Advantage" days="4-5 business days" badge="Cheapest" />
              <RateCard logo={<UpsLogo />} name="Ground Saver®" days="1-2 business days" badge="Fastest" />
              <RateCard logo={<DhlLogo />} name="DHL Express Shipping" days="1-2 business days" />
            </div>

            {/* cursor */}
            <svg
              viewBox="0 0 28 32"
              className="absolute left-36.5 top-36.5 h-8 w-7 drop-shadow"
              fill="white"
              stroke="#222"
              strokeWidth="1.4"
              strokeLinejoin="round"
            >
              <path d="M2 2 24 14l-9 3-3 10z" />
            </svg>

            {/* boxes */}
            <div className="absolute left-0 top-47 h-62.5 w-[320px]">
              <Boxes />
            </div>
          </div>
        </section>

        <p className="mt-14.5 text-center text-[12px] font-medium">
          <a href="#" className="hover:underline">
            Learn more about buying shipping labels
          </a>
        </p>
      </main>

      <ShippingRateModal open={calcOpen} onClose={() => setCalcOpen(false)} />

      {/* bottom floating assistant bar */}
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
    </div>
  );
}