import { useEffect, useState } from "react";
import {
  Globe,
  Search,
  ArrowRightToLine,
  ListFilter,
  ArrowUpDown,
  ChevronsUpDown,
  Sparkles,
  Plus,
  X,
} from "lucide-react";
import {
  getStoreMarketsRequest,
  updateStoreMarketsRequest,
} from "../../../lib/api";

const suggestions = ["Create United States Market", "Create United Kingdom Market"];

export default function MarketsTable() {
  const [markets, setMarkets] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getStoreMarketsRequest()
      .then((data) => {
        if (active) setMarkets(Array.isArray(data.markets) ? data.markets : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Markets could not be loaded");
      });
    return () => {
      active = false;
    };
  }, []);

  const createMarket = async (name) => {
    const next = [
      ...markets,
      {
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name,
        countries: [name],
        status: "Active",
        currency: "",
      },
    ];
    try {
      const data = await updateStoreMarketsRequest(next);
      setMarkets(Array.isArray(data.markets) ? data.markets : next);
    } catch (saveError) {
      setError(saveError.message || "Market could not be created");
    }
  };

  const filteredMarkets = markets.filter((market) =>
    `${market.name} ${(market.countries || []).join(" ")}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-[13px] text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <Globe size={17} strokeWidth={2} />
          <span>Markets</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 rounded-md border border-gray-300 bg-gray-100 px-3 py-1.5 text-[13px] font-medium hover:bg-gray-200">
            <Globe size={14} />
            Graph view
          </button>
          <button className="rounded-md bg-gray-900 px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-gray-800">
            Create market
          </button>
        </div>
      </div>

      {/* Card */}
      <div className="mx-5 rounded-lg border border-gray-200 bg-white">
        {/* Search bar */}
        <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-2.5">
          <button className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 hover:bg-gray-50">
            <ArrowRightToLine size={15} />
          </button>
          <div className="flex flex-1 items-center gap-2 rounded-md border border-gray-300 px-3 py-1.5 text-gray-400">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search in all markets"
              className="w-full text-[13px] text-gray-900 outline-none"
            />
          </div>
          <button className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 hover:bg-gray-50">
            <ListFilter size={15} />
          </button>
          <button className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 hover:bg-gray-50">
            <ArrowUpDown size={15} />
          </button>
        </div>

        {/* Table */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-left text-gray-600">
              <th className="px-4 py-2.5 font-medium">
                <span className="inline-flex items-center gap-1">
                  Market
                  <ChevronsUpDown size={13} />
                </span>
              </th>
              <th className="px-2 py-2.5 font-medium">Status</th>
              <th className="px-2 py-2.5 font-medium">Includes</th>
              <th className="px-2 py-2.5 font-medium">Customizations</th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr><td colSpan={4} className="px-4 py-3 text-red-600">{error}</td></tr>
            )}
            {filteredMarkets.map((market) => (
              <tr key={market.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-2 text-gray-900">
                    <Globe size={15} className="text-gray-500" />
                    {market.name}
                  </span>
                </td>
                <td className="px-2 py-3">
                  <span className="inline-block rounded-full bg-green-100 px-2 py-0.5 text-[12px] font-medium text-green-800">
                    {market.status || "Active"}
                  </span>
                </td>
                <td className="px-2 py-3">
                  {(market.countries || []).join(", ") || "All countries"}
                </td>
                <td className="px-2 py-3" />
              </tr>
            ))}

            {suggestions.filter((suggestion) =>
              !markets.some((market) =>
                market.name === suggestion.replace("Create ", "").replace(" Market", ""),
              ),
            ).map((s, i) => (
              <tr key={i} className="border-b border-gray-100 bg-purple-50/60 hover:bg-purple-50">
                <td colSpan={3} className="px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-medium text-purple-700">
                    <Sparkles size={14} />
                    {s}
                    <button
                      type="button"
                      onClick={() => createMarket(s.replace("Create ", "").replace(" Market", ""))}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-100 text-purple-700"
                    >
                      <Plus size={12} />
                    </button>
                  </span>
                </td>
                <td className="px-2 py-3 text-right">
                  <button className="rounded p-1 text-purple-400 hover:bg-purple-100">
                    <X size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer link */}
      <div className="mt-6 text-center">
        <a href="#" className="text-[13px] font-medium text-gray-900 hover:underline">
          Learn more about markets
        </a>
      </div>
    </div>
  );
}
