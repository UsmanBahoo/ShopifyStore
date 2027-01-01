import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";
import {
  ChevronLeft,
  ChevronRight,
  Store,
  Info,
  Tag,
  Layers,
  Tags,
  User,
  Inbox,
  SquarePen,
  Briefcase,
  Building2,
  MapPin,
  ArrowRightToLine,
  File,
  FilePen,
  Pencil,
  Globe,
  Plus,
  AudioLines,
  PanelRight,
} from "lucide-react";

const DEFINITIONS = [
  { label: "Products", count: 37, icon: Tag },
  { label: "Variants", count: 11, icon: Layers },
  { label: "Collections", count: 0, icon: Tags },
  { label: "Customers", count: 0, icon: User },
  { label: "Orders", count: 0, icon: Inbox },
  { label: "Draft orders", count: 0, icon: SquarePen },
  { label: "Companies", count: 0, icon: Briefcase },
  { label: "Company locations", count: 0, icon: Building2 },
  { label: "Locations", count: 0, icon: MapPin },
  { label: "Transfers", count: 0, icon: ArrowRightToLine },
  { label: "Pages", count: 0, icon: File },
  { label: "Blogs", count: 0, icon: FilePen },
  { label: "Blog posts", count: 0, icon: Pencil },
  { label: "Markets", count: 0, icon: Globe },
  { label: "Shop", count: 2, icon: Store },
];

function SectionHeader({ title, description, action }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          {title}
          <Info className="h-3.5 w-3.5 text-gray-600" />
        </h2>
        <p className="mt-1 text-[13px] text-gray-700">{description}</p>
      </div>
      {action}
    </div>
  );
}

export default function MetafieldsAndMetaobjects({ onSelect, onAddDefinition }) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [metaobjectDefinitions, setMetaobjectDefinitions] = useState([]);
  const [loadingDefinitions, setLoadingDefinitions] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [resourceCounts, setResourceCounts] = useState({});

  const loadBackendData = async () => {
    setLoadingDefinitions(true);
    setLoadError("");
    try {
      const [definitions, productsResult] = await Promise.all([
        apiRequest("/metafields"),
        apiRequest("/products?limit=100").catch(() => ({ products: [], total: 0 })),
      ]);

      const customDefinitions = Array.isArray(definitions) ? definitions : [];
      setMetaobjectDefinitions(customDefinitions);

      const products = Array.isArray(productsResult?.products)
        ? productsResult.products
        : [];
      const variantCount = products.reduce(
        (total, product) =>
          total + (Array.isArray(product.variants) ? product.variants.length : 0),
        0
      );
      setResourceCounts({
        Products: Number(productsResult?.total || products.length),
        Variants: variantCount,
      });
    } catch (error) {
      setLoadError(error.message || "Definitions load nahi ho sakin.");
      setMetaobjectDefinitions([]);
    } finally {
      setLoadingDefinitions(false);
    }
  };

  useEffect(() => {
    loadBackendData();
  }, []);

  const deleteMetaobject = async (definition) => {
    if (!window.confirm(`Delete "${definition.name}"?`)) return;
    try {
      await apiRequest(`/metafields/${definition._id}`, { method: "DELETE" });
      await loadBackendData();
    } catch (error) {
      setLoadError(error.message || "Metaobject definition delete nahi ho saki.");
    }
  };

  const definitionsWithCounts = useMemo(
    () =>
      DEFINITIONS.map((definition) => ({
        ...definition,
        count: resourceCounts[definition.label] ?? definition.count,
      })),
    [resourceCounts]
  );

  const handleSelect = (label) => {
    setSelected(label);
    if (label === "Products") {
      navigate("/settings/metafields/products");
      return;
    }
    onSelect?.(label);
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
      {/* Top bar */}
      <header className="px-3 py-2.5">
        <Link
          to="/metaobjects"
          aria-label="Back"
          className="flex h-8 w-12 items-center justify-center gap-1 rounded-xl bg-white px-2.5 shadow-sm ring-1 ring-gray-200 hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" />
          <Store className="h-4 w-4" />
        </Link>
      </header>

      <main className="mx-auto max-w-197.5 px-4 pb-40 pt-8">
        <h1 className="mb-8 text-[26px] font-semibold tracking-tight">
          Metafields and metaobjects
        </h1>

        {/* Metafield definitions */}
        <SectionHeader
          title="Metafield definitions"
          description="Add a custom piece of data to a specific part of your store."
        />
        <section className="rounded-2xl bg-white px-3 shadow-sm ring-1 ring-gray-200">
          <ul>
            {definitionsWithCounts.map(({ label, count, icon: Icon }, i) => (
              <li
                key={label}
                className={i > 0 ? "border-t border-gray-200" : ""}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(label)}
                  aria-current={selected === label ? "true" : undefined}
                  className="flex h-11.25 w-full items-center gap-3 rounded-lg px-0 text-left text-[13px] hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Icon className="h-4 w-4 shrink-0 text-gray-800" />
                  <span className="flex-1">{label}</span>
                  <span className="w-8 text-right tabular-nums text-gray-800">
                    {count}
                  </span>
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Metaobject definitions */}
        <div className="mt-10">
          <SectionHeader
            title="Metaobject definitions"
            description="Create a multi-field object for custom content on your store."
            action={
              <button
                type="button"
                onClick={() => {
                  if (onAddDefinition) onAddDefinition();
                  else navigate("/settings/metafields/add");
                }}
                className="h-7 shrink-0 rounded-lg bg-gray-200 px-3 text-xs font-medium text-gray-700 hover:bg-gray-300"
              >
                Add definition
              </button>
            }
          />
          <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
            {loadingDefinitions ? (
              <p className="px-4 py-5 text-center text-[13px] text-gray-500">
                Loading definitions...
              </p>
            ) : loadError ? (
              <p className="px-4 py-5 text-center text-[13px] text-red-700">
                {loadError}
              </p>
            ) : metaobjectDefinitions.length === 0 ? (
              <p className="px-4 py-5 text-center text-[13px] text-gray-500">
                Abhi koi metaobject definition nahi hai.
              </p>
            ) : (
              metaobjectDefinitions.map((definition, index) => (
                <div
                  key={definition._id}
                  className={`flex items-center justify-between px-4 py-3 ${
                    index > 0 ? "border-t border-gray-200" : ""
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-gray-900">
                      {definition.name}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {(definition.fields || []).length} fields
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMetaobject(definition)}
                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </section>
        </div>
      </main>

      {/* Fade at the bottom of the page */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-28 bg-linear-to-t from-gray-100 via-gray-100/90 to-transparent" />

      {/* Sidekick bar */}
      <div className="fixed bottom-4 left-1/2 z-20 flex h-12 w-94 max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-full bg-white px-4 shadow-lg ring-1 ring-gray-200">
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-700 text-[11px] font-bold text-white ring-2 ring-indigo-200"
        >
          S
        </span>
        <span className="flex-1 truncate text-[13px] text-gray-600">
          Work with Sidekick
        </span>
        <button type="button" aria-label="Add" className="text-gray-700 hover:text-gray-900">
          <Plus className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Voice" className="text-gray-700 hover:text-gray-900">
          <AudioLines className="h-4 w-4" />
        </button>
        <span className="h-4 w-px bg-gray-300" />
        <button type="button" aria-label="Toggle panel" className="text-gray-700 hover:text-gray-900">
          <PanelRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
