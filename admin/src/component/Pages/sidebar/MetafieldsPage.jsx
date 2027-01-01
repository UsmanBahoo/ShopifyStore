import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";
import {
  Package, Info, Tag, Shirt, FolderOpen, User, Inbox, FileEdit,
  Briefcase, Building2, MapPin, ArrowLeftRight, FileText, PenSquare,
  Pencil, Globe2, Store, ChevronRight, Search, ArrowUpDown, X, Trash2,
} from "lucide-react";

const DEFINITIONS = [
  { label: "Products", icon: Tag, count: 13 },
  { label: "Variants", icon: Shirt, count: 11 },
  { label: "Collections", icon: FolderOpen, count: 0 },
  { label: "Customers", icon: User, count: 0 },
  { label: "Orders", icon: Inbox, count: 0 },
  { label: "Draft orders", icon: FileEdit, count: 0 },
  { label: "Companies", icon: Briefcase, count: 0 },
  { label: "Company locations", icon: Building2, count: 0 },
  { label: "Locations", icon: MapPin, count: 0 },
  { label: "Transfers", icon: ArrowLeftRight, count: 0 },
  { label: "Pages", icon: FileText, count: 0 },
  { label: "Blogs", icon: PenSquare, count: 0 },
  { label: "Blog posts", icon: Pencil, count: 0 },
  { label: "Markets", icon: Globe2, count: 0 },
  { label: "Shop", icon: Store, count: 3 },
];

export default function MetafieldsPage() {
  const navigate = useNavigate();
  const [definitions, setDefinitions] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sortAscending, setSortAscending] = useState(true);

  const loadDefinitions = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/metafields");
      setDefinitions(Array.isArray(data) ? data : []);
      setLoadError("");
    } catch (error) {
      setLoadError(error.message || "Metafield definitions load nahi ho sakin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/metafields")
      .then((data) => active && setDefinitions(Array.isArray(data) ? data : []))
      .catch((error) => active && setLoadError(error.message || "Metafield definitions load nahi ho sakin."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filteredDefinitions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = normalized
      ? definitions.filter((definition) =>
          definition.name?.toLowerCase().includes(normalized) ||
          definition.fields?.some((field) =>
            field.label?.toLowerCase().includes(normalized)
          )
        )
      : [...definitions];

    return filtered.sort((a, b) =>
      sortAscending
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }, [definitions, query, sortAscending]);

  const deleteDefinition = async (definition) => {
    if (!window.confirm(`Delete "${definition.name}"?`)) return;

    try {
      await apiRequest(`/metafields/${definition._id}`, { method: "DELETE" });
      await loadDefinitions();
    } catch (error) {
      setLoadError(error.message || "Metafield definition delete nahi ho saki.");
    }
  };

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
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-gray-900" />
          <h1 className="text-xl font-semibold text-gray-900">
            Metafields and metaobjects
          </h1>
        </div>

        {/* Metafield definitions card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-1.5 mb-1">
            <h2 className="text-sm font-semibold text-gray-900">
              Metafield definitions
            </h2>
            <Info className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Add a custom piece of data to a specific part of your store.
          </p>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {DEFINITIONS.map(({ label, icon: Icon, count }, i) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (label === "Products") navigate("/settings/metafields/products");
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                  i !== DEFINITIONS.length - 1
                    ? "border-b border-gray-200"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4 text-gray-700 shrink-0" />
                <span className="font-medium text-blue-600 flex-1 text-left">{label}</span>
                <span className="text-sm text-gray-700">{count}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Metaobject definitions card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-gray-900">
                Metaobject definitions
              </h2>
              <Info className="w-3.5 h-3.5 text-gray-400" />
            </div>
            <button
              type="button"
              onClick={() => navigate("/settings/metafields/add")}
              className="text-sm font-medium text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 hover:bg-gray-50 transition-colors shrink-0"
            >
              Add definition
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Create a multi-field object for custom content or data
            structures.
          </p>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Search bar */}
            <div className="flex items-center gap-2 p-3 border-b border-gray-200">
              <div className="flex-1 flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search"
                  aria-label="Search metaobject definitions"
                  className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
              <button
                type="button"
                onClick={() => setSortAscending((current) => !current)}
                aria-label={sortAscending ? "Sort descending" : "Sort ascending"}
                className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors shrink-0"
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>

            {/* Table header */}
            <div className="grid grid-cols-[2fr_1fr_1fr] px-4 py-2 bg-gray-50 text-sm text-gray-500 font-medium">
              <div>Definition name</div>
              <div>Added by</div>
              <div className="text-right">Entries</div>
            </div>

            {loadError && (
              <p className="border-b border-gray-100 px-4 py-3 text-sm text-red-700">
                {loadError}
              </p>
            )}
            {loading && (
              <p className="px-4 py-6 text-center text-sm text-gray-500">
                Loading metaobject definitions...
              </p>
            )}
            {!loading && filteredDefinitions.length === 0 && !loadError && (
              <p className="px-4 py-6 text-center text-sm text-gray-500">
                {query ? "No definitions match your search." : "Abhi koi custom definition nahi hai."}
              </p>
            )}
            {!loading && filteredDefinitions.map((definition, i) => (
              <div
                key={definition._id}
                className={`grid grid-cols-[2fr_1fr_1fr] items-center px-4 py-3 text-sm ${
                  i !== filteredDefinitions.length - 1
                    ? "border-b border-gray-100"
                    : ""
                } hover:bg-gray-50 transition-colors`}
              >
                <div>
                  <div className="text-gray-900">{definition.name}</div>
                  <div className="mt-1 text-xs text-gray-500">
                    {(definition.fields || []).map((field) => field.label).join(", ") ||
                      "No fields"}
                  </div>
                </div>
                <div className="text-gray-700">Custom</div>
                <div className="flex items-center justify-end gap-3 text-gray-700">
                  <span>{(definition.fields || []).length} fields</span>
                  <button
                    type="button"
                    aria-label={`Delete ${definition.name}`}
                    onClick={() => deleteDefinition(definition)}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
