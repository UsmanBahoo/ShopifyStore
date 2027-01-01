import { useEffect, useState } from "react";
import {
  Globe2,
  ArrowRightToLine,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronUp,
  Sparkles,
  Plus,
  X,
  ClipboardEdit,
  BarChart3,
} from "lucide-react";
import {
  getStoreMarketsRequest,
  updateStoreMarketsRequest,
} from "../../../lib/api";

const SUGGESTIONS = [
  { label: "Create United States Market" },
  { label: "Create United Kingdom Market" },
];

export default function MarketsPage() {
  const [markets, setMarkets] = useState([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [marketName, setMarketName] = useState("");
  const [marketCountry, setMarketCountry] = useState("");

  useEffect(() => {
    let active = true;
    getStoreMarketsRequest()
      .then((data) => {
        if (!active) return;
        setMarkets(Array.isArray(data.markets) ? data.markets : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Markets could not be loaded");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveMarkets = async (nextMarkets) => {
    setSaving(true);
    setError("");
    try {
      const data = await updateStoreMarketsRequest(nextMarkets);
      setMarkets(Array.isArray(data.markets) ? data.markets : nextMarkets);
    } catch (saveError) {
      setError(saveError.message || "Markets could not be saved");
    } finally {
      setSaving(false);
    }
  };

  const createMarket = async () => {
    const name = marketName.trim();
    const country = (marketCountry.trim() || name).trim();
    if (!name) {
      setError("Market name is required");
      return;
    }
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString(36)}`;
    await saveMarkets([
      ...markets,
      {
        id,
        name,
        countries: country ? [country] : [],
        status: "Active",
        currency: "",
      },
    ]);
    setCreateOpen(false);
    setMarketName("");
    setMarketCountry("");
  };

  const createSuggestion = (country) => {
    const name = country;
    if (markets.some((market) => market.name === name)) return;
    saveMarkets([
      ...markets,
      {
        id: country.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name,
        countries: [country],
        status: "Active",
        currency: "",
      },
    ]);
  };

  const filteredMarkets = markets.filter((market) =>
    `${market.name} ${(market.countries || []).join(" ")}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <div className="relative min-h-screen bg-gray-100 p-6">
      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="fixed top-20 right-6 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">Markets</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 text-sm font-medium text-gray-900 bg-gray-200 rounded-full px-4 py-1.5 hover:bg-gray-300 transition-colors">
              <BarChart3 className="w-4 h-4" />
              Graph view
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="text-sm font-medium text-white bg-gray-900 rounded-full px-4 py-1.5 hover:bg-gray-800 transition-colors"
            >
              Create market
            </button>
          </div>
        </div>

        {/* Markets card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Search bar */}
          <div className="flex items-center gap-2 p-3 border-b border-gray-200">
            <button className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors shrink-0">
              <ArrowRightToLine className="w-4 h-4" />
            </button>
            <div className="flex-1 flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search in all markets"
                className="w-full text-sm text-gray-900 outline-none"
              />
            </div>
            <button className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors shrink-0">
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          {/* Table header */}
          <div className="grid grid-cols-[1.5fr_1fr_1.5fr_1.5fr] px-4 py-2 bg-gray-50 border-b border-gray-200 text-sm text-gray-500 font-medium">
            <div className="flex items-center gap-1">
              Market
              <ChevronUp className="w-3.5 h-3.5" />
            </div>
            <div>Status</div>
            <div>Includes</div>
            <div>Customizations</div>
          </div>

          {error && (
            <div className="px-4 py-3 text-sm text-red-600 border-b border-gray-200">{error}</div>
          )}
          {filteredMarkets.map((market) => (
            <div
              key={market.id}
              className="grid grid-cols-[1.5fr_1fr_1.5fr_1.5fr] px-4 py-3 border-b border-gray-200 items-center text-sm hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2 text-gray-900">
                <Globe2 className="w-4 h-4 text-gray-500" />
                {market.name}
              </div>
              <div>
                <span className={`inline-flex items-center text-xs font-medium rounded-full px-2.5 py-1 ${
                  market.status === "Inactive"
                    ? "text-gray-700 bg-gray-100"
                    : "text-green-800 bg-green-100"
                }`}>
                  {market.status || "Active"}
                </span>
              </div>
              <div className="text-gray-900">
                {(market.countries || []).join(", ") || "All countries"}
              </div>
              <div>
                <ClipboardEdit className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          ))}
          {filteredMarkets.length === 0 && !error && (
            <div className="px-4 py-10 text-center text-sm text-gray-500">
              No markets found
            </div>
          )}

          {/* Suggested market rows */}
          {SUGGESTIONS.filter((suggestion) =>
            !markets.some((market) => market.name === suggestion.label.replace("Create ", "").replace(" Market", "")),
          ).map((s, i) => (
            <div
              key={s.label}
              className={`grid grid-cols-[auto_1fr] items-center px-4 py-3 bg-violet-50 hover:bg-violet-100 transition-colors ${
                i !== SUGGESTIONS.length - 1 ? "border-b border-violet-100" : ""
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-violet-700">
                <Sparkles className="w-4 h-4" />
                {s.label}
                <button
                  type="button"
                  onClick={() => createSuggestion(s.label.replace("Create ", "").replace(" Market", ""))}
                  disabled={saving}
                  className="w-5 h-5 rounded-full bg-violet-200 flex items-center justify-center"
                >
                  <Plus className="w-3 h-3 text-violet-700" />
                </button>
              </div>
              <button className="justify-self-end text-violet-400 hover:text-violet-700 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
              <h2 className="text-base font-semibold text-gray-900">Create market</h2>
              <div className="mt-4 space-y-3">
                <input
                  value={marketName}
                  onChange={(event) => setMarketName(event.target.value)}
                  placeholder="Market name"
                  className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-gray-700"
                />
                <input
                  value={marketCountry}
                  onChange={(event) => setMarketCountry(event.target.value)}
                  placeholder="Country"
                  className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-gray-700"
                />
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-full border border-gray-300 px-4 py-1.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={createMarket}
                  disabled={saving}
                  className="rounded-full bg-gray-900 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Create"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer link */}
        <div className="text-center mt-6">
          <a href="#" className="text-sm font-medium text-gray-900 hover:underline">
            Learn more about markets
          </a>
        </div>
      </div>
    </div>
  );
}
