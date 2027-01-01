import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";

/* =====================================================================
   Shared bits
   ===================================================================== */

const PersonIcon = ({ className = "" }) => (
  <svg viewBox="0 0 20 20" className={`h-4.5 w-4.5 ${className}`} fill="currentColor" aria-hidden="true">
    <circle cx="10" cy="6" r="3.3" />
    <path d="M3.5 17c0-3.4 2.9-5.5 6.5-5.5s6.5 2.1 6.5 5.5c0 .6-.4 1-1 1h-11c-.6 0-1-.4-1-1Z" />
  </svg>
);

const TagIcon = ({ className = "" }) => (
  <svg viewBox="0 0 20 20" className={`h-4.5 w-4.5 ${className}`} fill="currentColor" aria-hidden="true">
    <path d="M2.5 9.6V4a1.5 1.5 0 0 1 1.5-1.5h5.6a1.5 1.5 0 0 1 1.06.44l6.4 6.4a1.5 1.5 0 0 1 0 2.12l-5.6 5.6a1.5 1.5 0 0 1-2.12 0l-6.4-6.4a1.5 1.5 0 0 1-.44-1.06ZM6.5 5.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
  </svg>
);

const CatalogIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h8A1.5 1.5 0 0 1 14 5.5V8M3 5.5v9A1.5 1.5 0 0 0 4.5 16H8M6 8h5M6 11h2.5" />
    <path d="M10.5 12.5V11a.5.5 0 0 1 .5-.5h1.5l4 4-2 2-4-4Z" />
    <circle cx="12.6" cy="12.1" r=".4" fill="currentColor" />
  </svg>
);

const InfoIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 text-gray-800" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <path d="M10 9v5" strokeLinecap="round" />
    <circle cx="10" cy="6.2" r=".6" fill="currentColor" />
  </svg>
);

const PlusCircle = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <path d="M10 6.5v7M6.5 10h7" strokeLinecap="round" />
  </svg>
);

const UpDown = () => (
  <svg className="h-3.5 w-3.5 text-[#404040]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M6 8l4-4 4 4M6 12l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={[
      "relative inline-flex h-5 w-8 shrink-0 items-center rounded-full transition-colors",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900",
      checked ? "bg-gray-900" : "bg-gray-300",
    ].join(" ")}
  >
    <span
      className={[
        "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
        checked ? "translate-x-3.5" : "translate-x-0.5",
      ].join(" ")}
    />
  </button>
);

/* A native <select> dressed like the Polaris dropdown (with up/down arrows) */
const Dropdown = ({ value, onChange, options, label, className = "" }) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="h-8 w-full appearance-none rounded-xl border border-gray-300 bg-white pl-3 pr-8 text-xs text-[#303030] focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
      <UpDown />
    </span>
  </div>
);

const Card = ({ children, className = "" }) => (
  <div className={`rounded-3xl border border-gray-200 bg-white shadow-sm ${className}`}>{children}</div>
);

const SidekickBar = () => (
  <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center">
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
);

/* =====================================================================
   Screen 1: Catalogs (empty state)
   ===================================================================== */

const Row = ({ active = false }) => (
  <div className={`flex items-center gap-3 rounded-md px-2.5 py-1.5 ${active ? "bg-gray-100" : ""}`}>
    <PersonIcon className={active ? "text-emerald-700" : "text-gray-300"} />
    <div className="flex flex-1 flex-col gap-0.75">
      <span className={`block h-0.75 w-4/5 rounded-full ${active ? "bg-gray-400" : "bg-gray-300"}`} />
      <span className={`block h-0.75 w-full rounded-full ${active ? "bg-gray-400" : "bg-gray-300"}`} />
    </div>
    <TagIcon className={active ? "text-emerald-700" : "text-gray-300"} />
  </div>
);

function Illustration() {
  return (
    <div className="relative h-30.5 w-37 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-x-0 top-0 h-37 rounded-full bg-gray-200/70" />
      <div className="absolute left-1/2 top-0 w-28.75 -translate-x-1/2 space-y-0.5 rounded-t-md bg-white p-2 pt-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.12)]">
        <Row active />
        <Row />
        <Row />
      </div>
    </div>
  );
}

function CatalogsList({
  onCreate,
  onExport,
  onImport,
  onLearnMore,
  catalogs,
  loading,
  error,
  search,
  onSearch,
  onDelete,
}) {
  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      <header className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <CatalogIcon />
          <h1 className="text-xs font-semibold">Catalogs</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExport}
            disabled={catalogs.length === 0}
            className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-900 disabled:cursor-not-allowed disabled:text-gray-400"
          >
            Export
          </button>
          <button
            type="button"
            onClick={onImport}
            disabled
            className="cursor-not-allowed rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-400"
          >
            Import
          </button>
          <button
            type="button"
            onClick={onCreate}
            className="rounded-full bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
          >
            Create catalog
          </button>
        </div>
      </header>

      <main className="px-3 pb-32">
        <div className="mb-3 flex items-center gap-2">
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSearch(search, true);
            }}
            placeholder="Search catalogs"
            className="h-8 w-full max-w-sm rounded-xl border border-gray-300 px-3 text-xs outline-none focus:border-gray-900"
          />
        </div>
        {error && <p className="mb-3 text-xs text-red-600">{error}</p>}
        {loading ? (
          <div className="rounded-3xl border border-gray-200 py-16 text-center text-xs text-gray-600">
            Loading catalogs...
          </div>
        ) : catalogs.length > 0 ? (
          <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
            {catalogs.map((catalog) => (
              <div
                key={catalog._id}
                className="flex items-center justify-between border-b border-gray-200 px-4 py-3 last:border-b-0"
              >
                <div>
                  <p className="text-xs font-semibold">{catalog.title}</p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {catalog.status} · {catalog.productsCount || 0} products
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(catalog._id)}
                  className="rounded-full px-3 py-1.5 text-[11px] text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            ))}
          </section>
        ) : (
          <section className="flex flex-col items-center rounded-3xl border border-gray-200 bg-white px-6 pb-16 pt-14 shadow-sm">
            <Illustration />

            <h2 className="mt-14 text-sm font-medium text-[#1a1a1a]">Personalize buying with catalogs</h2>
            <p className="mt-2 text-xs text-[#303030]">
              Create custom product and pricing offerings for your customers with catalogs.
            </p>
            <button
              type="button"
              onClick={onCreate}
              className="mt-4 rounded-full bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
            >
              Create catalog
            </button>
          </section>
        )}

        <p className="mt-6 text-center text-xs">
          Learn more about{" "}
          <button type="button" onClick={onLearnMore} className="underline">
            catalogs
          </button>
        </p>
      </main>

      <SidekickBar />
    </div>
  );
}

/* =====================================================================
   Screen 2: New catalog
   ===================================================================== */

const MARKET_OPTIONS = ["Primary market", "International"];

const PRODUCT_TABS = {
  Included: {
    title: "No products included",
    text: "Include products to sell them in the assigned markets.",
  },
  Excluded: {
    title: "No products excluded",
    text: "Excluded products won't be sold in the assigned markets.",
  },
  All: {
    title: "No products",
    text: "Products you add to this catalog will show up here.",
  },
};

function NewCatalogScreen({ onBack, onViewAllProducts }) {
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("Active");
  const [markets, setMarkets] = useState([]);

  const [currency, setCurrency] = useState("Store currency (USD $)");
  const [percent, setPercent] = useState("0");
  const [direction, setDirection] = useState("Decrease");
  const [compareAt, setCompareAt] = useState(true);

  const [autoInclude, setAutoInclude] = useState(true);
  const [tab, setTab] = useState("Included");
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [includedIds, setIncludedIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/products?limit=500")
      .then((result) => {
        if (active) setProducts(Array.isArray(result.products) ? result.products : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Products could not be loaded");
      });
    return () => {
      active = false;
    };
  }, []);

  const nextMarket = MARKET_OPTIONS.find((m) => !markets.includes(m));
  const addMarket = () => nextMarket && setMarkets((ms) => [...ms, nextMarket]);
  const removeMarket = (m) => setMarkets((ms) => ms.filter((x) => x !== m));

  const saveCatalog = async () => {
    if (!title.trim()) {
      setError("Catalog title is required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await apiRequest("/catalogs", {
        method: "POST",
        body: {
          title,
          status,
          markets,
          currency,
          priceAdjustment: Number(percent) || 0,
          adjustmentDirection: direction,
          includeCompareAt: compareAt,
          autoInclude,
          products: includedIds,
        },
      });
      onBack();
    } catch (saveError) {
      setError(saveError.message || "Catalog could not be saved");
    } finally {
      setSaving(false);
    }
  };

  const empty = PRODUCT_TABS[tab];

  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to catalogs"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m12 4-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="flex items-center gap-2 text-[#404040]">
          <CatalogIcon />
          <span className="text-xs font-medium">Catalogs</span>
        </div>
      </header>

      {title && (
        <div className="fixed top-16 left-1/2 z-50 flex -translate-x-1/2 items-center rounded-full bg-[#1a1a1a] p-1 text-white shadow-xl">
          <span className="px-3 text-xs">Unsaved changes</span>
          <button type="button" onClick={onBack} className="rounded-full px-3 py-1.5 text-xs">
            Discard
          </button>
          <button
            type="button"
            onClick={saveCatalog}
            disabled={saving}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      )}

      <main className="mx-auto max-w-242 px-4 pb-40 pt-5">
        <h1 className="text-2xl font-medium text-[#1a1a1a]">New catalog</h1>

        {/* Title + status + markets */}
        <Card className="mt-6 p-4">
          <label htmlFor="catalog-title" className="mb-2 block text-xs font-semibold">
            Title
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                id="catalog-title"
                type="text"
                maxLength={255}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-8 w-full rounded-xl border border-gray-300 bg-white pl-3 pr-16 text-xs focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#616161]">
                {title.length}/255
              </span>
            </div>
            <Dropdown
              value={status}
              onChange={setStatus}
              options={["Active", "Draft"]}
              label="Catalog status"
              className="w-20"
            />
          </div>

          <div className="mt-4 grid grid-cols-[205px_1fr] items-center rounded-xl border border-gray-200 px-3 py-4">
            <span className="text-xs font-semibold">Markets</span>
            <div className="flex flex-wrap items-center gap-2">
              {markets.map((m) => (
                <span
                  key={m}
                  className="flex items-center gap-1.5 rounded-full bg-gray-100 py-1 pl-3 pr-1.5 text-xs font-medium"
                >
                  {m}
                  <button
                    type="button"
                    aria-label={`Remove ${m}`}
                    onClick={() => removeMarket(m)}
                    className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-gray-300"
                  >
                    ×
                  </button>
                </span>
              ))}
              {nextMarket && (
                <button
                  type="button"
                  onClick={addMarket}
                  className="flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-xs font-medium hover:bg-gray-100"
                >
                  <PlusCircle />
                  Add a market
                </button>
              )}
            </div>
          </div>
        </Card>

        {/* Pricing */}
        <h2 className="mb-3 mt-10 text-sm font-medium">Pricing</h2>
        <Card className="p-4">
          <div className="divide-y divide-gray-200 rounded-xl border border-gray-200">
            <div className="grid grid-cols-[205px_1fr] items-center px-3 py-3">
              <span className="flex items-center gap-2 text-xs font-medium">
                Set prices in <InfoIcon />
              </span>
              <Dropdown
                value={currency}
                onChange={setCurrency}
                options={["Store currency (USD $)", "Market currency"]}
                label="Currency"
                className="w-80"
              />
            </div>

            <div className="grid grid-cols-[205px_1fr] items-center px-3 py-3">
              <span className="text-xs font-medium">Price adjustment</span>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-25.25 items-center rounded-xl border border-gray-300 bg-white px-3 text-xs focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900">
                  <span className="text-[#616161]">{direction === "Decrease" ? "-" : "+"}</span>
                  <input
                    inputMode="decimal"
                    aria-label="Price adjustment percentage"
                    value={percent}
                    onChange={(e) => setPercent(e.target.value.replace(/[^0-9.]/g, ""))}
                    className="min-w-0 flex-1 bg-transparent text-right focus:outline-none"
                  />
                  <span className="ml-1 text-[#616161]">%</span>
                </div>
                <Dropdown
                  value={direction}
                  onChange={setDirection}
                  options={["Decrease", "Increase"]}
                  label="Adjustment direction"
                  className="w-25.5"
                />
                <label className="ml-2 flex cursor-pointer items-center gap-2 text-xs">
                  <Toggle checked={compareAt} onChange={setCompareAt} label="Include compare-at price" />
                  Include compare-at price
                </label>
              </div>
            </div>
          </div>
        </Card>

        {/* Products */}
        <div className="mb-3 mt-10 flex items-center justify-between">
          <h2 className="text-sm font-medium">Products</h2>
          <div className="flex items-center gap-2">
            <label className="mr-1 flex cursor-pointer items-center gap-2 text-xs">
              <Toggle checked={autoInclude} onChange={setAutoInclude} label="Automatically include new products" />
              Automatically include new products
            </label>
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-400"
            >
              Export
            </button>
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-400"
            >
              Import
            </button>
          </div>
        </div>

        <Card className="overflow-hidden">
          {/* Tabs + tools */}
          <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2">
            <div className="flex items-center gap-1" role="tablist">
              {Object.keys(PRODUCT_TABS).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    tab === t ? "bg-gray-200 text-[#1a1a1a]" : "text-[#404040] hover:bg-gray-100"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSearch((s) => !s)}
                aria-label="Search and filter"
                aria-pressed={showSearch}
                className={`flex h-8 items-center gap-1 rounded-full px-2.5 hover:bg-gray-200 ${
                  showSearch ? "bg-gray-300" : "bg-gray-100"
                }`}
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="9" cy="9" r="6" />
                  <path d="M18 18l-4-4" strokeLinecap="round" />
                </svg>
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M3 5h14M6 10h8M8.5 15h3" strokeLinecap="round" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Sort"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M7 16V4M4 7l3-3 3 3M13 4v12M10 13l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          {showSearch && (
            <div className="border-b border-gray-200 px-3 py-2.5">
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="h-8 w-full rounded-xl border border-gray-300 bg-white px-3 text-xs placeholder-[#616161] focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
              />
            </div>
          )}

          {/* Empty state */}
          {error && <p className="px-4 py-3 text-xs text-red-600">{error}</p>}
          {includedIds.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {products
                .filter((product) => includedIds.includes(product._id))
                .filter((product) => !query || product.title?.toLowerCase().includes(query.toLowerCase()))
                .map((product) => (
                  <div key={product._id} className="flex items-center justify-between px-4 py-3 text-xs">
                    <span className="font-medium">{product.title}</span>
                    <button
                      type="button"
                      onClick={() => setIncludedIds((ids) => ids.filter((id) => id !== product._id))}
                      className="text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ))}
            </div>
          ) : (
            <div className="flex flex-col items-center px-6 pb-24 pt-28 text-center">
              <h3 className="text-sm font-medium text-[#1a1a1a]">
                {query ? "No products found" : empty.title}
              </h3>
              <p className="mt-2.5 text-xs">
                {query ? "Try changing the search term" : empty.text}
              </p>
              {products.filter((product) => !query || product.title?.toLowerCase().includes(query.toLowerCase())).slice(0, 8).map((product) => (
                <button
                  type="button"
                  key={product._id}
                  onClick={() => setIncludedIds((ids) => [...ids, product._id])}
                  className="mt-2 flex w-full max-w-sm items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50"
                >
                  <span>{product.title}</span>
                  <PlusCircle />
                </button>
              ))}
              {products.length === 0 && (
                <button
                  type="button"
                  onClick={onViewAllProducts}
                  className="mt-3 rounded-full bg-gray-200 px-3 py-1.5 text-xs font-medium hover:bg-gray-300"
                >
                  View all products
                </button>
              )}
            </div>
          )}
        </Card>
      </main>

      <SidekickBar />
    </div>
  );
}

/* =====================================================================
   Default export: one file, two screens
   ===================================================================== */

export default function Catalogs({ onCreate, onExport, onImport, onLearnMore, onViewAllProducts }) {
  const [view, setView] = useState("list"); // "list" | "new"
  const [catalogs, setCatalogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadCatalogs = async (query = "") => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest(`/catalogs${query ? `?search=${encodeURIComponent(query)}` : ""}`);
      setCatalogs(Array.isArray(result.catalogs) ? result.catalogs : []);
    } catch (loadError) {
      setError(loadError.message || "Could not load catalogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view !== "list") return;
    let active = true;
    apiRequest("/catalogs")
      .then((result) => {
        if (active) setCatalogs(Array.isArray(result.catalogs) ? result.catalogs : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load catalogs");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [view]);

  const deleteCatalog = async (id) => {
    if (!window.confirm("Delete this catalog?")) return;
    try {
      await apiRequest(`/catalogs/${id}`, { method: "DELETE" });
      await loadCatalogs(search);
    } catch (deleteError) {
      setError(deleteError.message || "Catalog could not be deleted");
    }
  };

  const exportCatalogs = () => {
    const header = ["title", "status", "markets", "currency", "priceAdjustment", "adjustmentDirection", "productsCount"];
    const rows = catalogs.map((catalog) =>
      [
        catalog.title,
        catalog.status,
        (catalog.markets || []).join("; "),
        catalog.currency,
        catalog.priceAdjustment,
        catalog.adjustmentDirection,
        catalog.productsCount || 0,
      ].map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","),
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "catalogs.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (view === "new") {
    return <NewCatalogScreen onBack={() => setView("list")} onViewAllProducts={onViewAllProducts} />;
  }

  return (
    <CatalogsList
      onCreate={() => {
        setView("new");
        onCreate?.();
      }}
      onExport={onExport || exportCatalogs}
      onImport={onImport}
      onLearnMore={onLearnMore}
      catalogs={catalogs}
      loading={loading}
      error={error}
      search={search}
      onSearch={(value, immediate) => {
        setSearch(value);
        if (immediate || value === "") loadCatalogs(value);
      }}
      onDelete={deleteCatalog}
    />
  );
}