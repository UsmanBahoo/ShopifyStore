import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";
import {
  FileText,
  Search,
  ChevronDown,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function ShopifyAvatar() {
  return (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-lime-500 text-[10px] font-bold text-black">
      S
    </span>
  );
}

export default function ReportsPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("asc");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      search,
      category,
      sort,
      page: String(page),
      limit: "10",
    });

    apiRequest(`/reports?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setReports(Array.isArray(data.reports) ? data.reports : []);
        setCategories(Array.isArray(data.categories) ? data.categories : []);
        setPages(Number(data.pages) || 0);
        setTotal(Number(data.total) || 0);
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Reports load nahi ho sakin.");
      })
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [search, category, sort, page]);

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans text-sm text-gray-900">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-gray-900" />
            <h1 className="text-lg font-semibold text-gray-900">Reports</h1>
          </div>
          <button onClick={() => navigate("/analytics")} className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800">
            New exploration
          </button>
        </div>

        {/* Search bar */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 text-gray-400">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => { setLoading(true); setSearch(event.target.value); setPage(1); }}
              placeholder="Search reports"
              aria-label="Search reports"
              className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
            />
          </div>
          <button
            type="button"
            onClick={() => { setLoading(true); setSort((current) => current === "asc" ? "desc" : "asc"); }}
            aria-label={sort === "asc" ? "Sort Z to A" : "Sort A to Z"}
            className="rounded-md border border-gray-300 p-1.5 text-gray-500 hover:bg-gray-50"
          >
            <ArrowUpDown size={14} />
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 border-b border-gray-200 px-6 py-3">
          <label className="flex items-center gap-1 rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700">
            Category
            <select value={category} onChange={(event) => { setLoading(true); setCategory(event.target.value); setPage(1); }} className="max-w-40 bg-transparent outline-none">
              <option value="All">All</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-200 border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-medium text-gray-500">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Category</th>
                <th className="px-6 py-3 font-medium">
                  <span className="inline-flex items-center gap-1">
                    Last viewed
                    <ArrowUpDown size={12} />
                  </span>
                </th>
                <th className="px-6 py-3 font-medium">Created by</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-500">Loading reports...</td></tr>
              )}
              {error && (
                <tr><td colSpan={4} role="alert" className="px-6 py-10 text-center text-sm text-red-700">{error}</td></tr>
              )}
              {!loading && !error && reports.length === 0 && (
                <tr><td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-500">No reports match your search.</td></tr>
              )}
              {!loading && !error && reports.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                >
                  <td className="px-6 py-3 text-gray-900">
                    <span>{r.name}</span>
                    {!r.dataAvailable && <span className="ml-2 text-xs text-gray-400">Tracking required</span>}
                  </td>
                  <td className="px-6 py-3">
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                      {r.category}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-400">
                    {r.lastViewedAt ? new Date(r.lastViewedAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-6 py-3">
                    <span className="inline-flex items-center gap-2 text-gray-700">
                      <ShopifyAvatar />
                      Shopify
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center gap-2 border-t border-gray-200 px-6 py-3">
          <button
            onClick={() => { setLoading(true); setPage((current) => Math.max(1, current - 1)); }}
            disabled={page <= 1 || loading}
            className="rounded-md border border-gray-200 p-1 text-gray-300"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => { setLoading(true); setPage((current) => Math.min(pages, current + 1)); }}
            disabled={page >= pages || loading}
            className="rounded-md border border-gray-300 p-1 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
          <span className="ml-2 text-sm font-medium text-gray-700">
            {total === 0 ? "0" : `${(page - 1) * 10 + 1}-${Math.min(page * 10, total)}`} of {total}
          </span>
        </div>
      </div>
    </div>
  );
}