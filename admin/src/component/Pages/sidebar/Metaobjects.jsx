import { useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../../../lib/api";

/* =====================================================================
   Shared bits
   ===================================================================== */

const MetaobjectIcon = ({ className = "h-4 w-4" }) => (
  <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M14 4.5v-1.5a1 1 0 0 0-1-1h-2.5a1 1 0 0 0-1 1v1.5h-.5a1 1 0 0 0-1 1v3.5h-1.5v-1.5a1 1 0 0 0-1-1h-2.5a1 1 0 0 0-1 1v1.5h-.5a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4q0-.13-.031-.25.03-.12.031-.25v-4a1 1 0 0 0-1-1zm-1.5 0v-1h-1.5v1zm1.5 1.5v3h-4.5v-3zm-10.5 3h1.5v-1h-1.5zm-1.5 1.5v3h12v-3z"
    />
  </svg>
);

const InfoIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <path d="M10 9v5" strokeLinecap="round" />
    <circle cx="10" cy="6.2" r=".6" fill="currentColor" />
  </svg>
);

const Chevron = ({ className = "h-4 w-4", dir = "down" }) => (
  <svg
    className={`${className} ${dir === "up" ? "rotate-180" : ""}`}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
  >
    <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const UpDown = () => (
  <svg className="h-3.5 w-3.5 text-[#616161]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M6 8l4-4 4 4M6 12l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BackButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Back"
    className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
  >
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="m12 4-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <MetaobjectIcon />
  </button>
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

/* ---- One / List dropdown ---- */

const OneValueIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <path d="M10 9v5" strokeLinecap="round" />
    <circle cx="10" cy="6.2" r=".6" fill="currentColor" />
  </svg>
);

const ListIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01" strokeLinecap="round" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="m4 10 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CARDINALITY_OPTIONS = [
  { value: "One", label: "One value", Icon: OneValueIcon },
  { value: "List", label: "List of values", Icon: ListIcon },
];

const CardinalityMenu = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="One or list"
        className="flex items-center gap-1.5 rounded-lg bg-gray-100 py-1 pl-2 pr-1.5 text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
      >
        {value}
        <Chevron className="h-3.5 w-3.5" />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-30 mt-3 w-44 rounded-2xl border border-gray-200 bg-white p-1.5 shadow-lg"
        >
          {CARDINALITY_OPTIONS.map(({ value: v, label, Icon }) => {
            const selected = v === value;
            return (
              <li key={v} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(v);
                    setOpen(false);
                  }}
                  className={[
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs",
                    selected ? "bg-gray-100 font-semibold" : "hover:bg-gray-50",
                  ].join(" ")}
                >
                  <Icon />
                  <span className="flex-1">{label}</span>
                  {selected && <CheckIcon />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const Card = ({ children, className = "" }) => (
  <div className={`rounded-3xl border border-gray-200 bg-white shadow-sm ${className}`}>
    {children}
  </div>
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

const inputBase =
  "w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-[#303030] placeholder-[#616161] focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900";

/* =====================================================================
   Screen 1: Metaobjects (empty state)
   ===================================================================== */

function ListScreen({ onManage, onAddDefinition, onViewAll, onLearnMore, definitions, onDelete, loadError }) {
  const [query, setQuery] = useState("");
  const filteredDefinitions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return definitions;
    return definitions.filter((definition) =>
      definition.name?.toLowerCase().includes(normalized)
    );
  }, [definitions, query]);

  const stats = [
    { title: "Available on storefront", value: `${definitions.length} entries` },
    { title: "Web pages", value: "0 entries" },
    { title: "Active", value: `${definitions.length} entries` },
    { title: "Draft", value: "0 entries" },
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      <header className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <MetaobjectIcon />
          <h1 className="text-xs font-semibold">Metaobjects</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onManage}
            className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            Manage
          </button>
          <button
            type="button"
            onClick={onAddDefinition}
            className="rounded-full bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
          >
            Add definition
          </button>
        </div>
      </header>

      <main className="px-3 pb-32">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4 md:grid-rows-2">
          {stats.map((s) => (
            <div
              key={s.title}
              className="h-25.75 rounded-2xl border border-gray-200 bg-white px-3.5 py-3 shadow-sm md:col-span-1"
            >
              <p className="text-xs font-medium">{s.title}</p>
              <p className="mt-2 text-xs text-[#616161]">{s.value}</p>
            </div>
          ))}

          <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white px-3.5 py-3 shadow-sm md:col-span-2 md:col-start-3 md:row-span-2 md:row-start-1">
            <div>
              <p className="text-xs font-medium">Recent entries</p>
              {definitions.slice(0, 4).map((definition) => (
                <div key={definition._id} className="mt-3 text-xs text-[#404040]">
                  {definition.name}
                </div>
              ))}
              {definitions.length === 0 && (
                <p className="mt-4 text-xs text-[#616161]">No recent entries</p>
              )}
            </div>
            <button
              type="button"
              onClick={onViewAll}
              className="self-start text-xs font-medium hover:underline"
            >
              View all {definitions.length} entries
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-sm">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" className="flex items-center gap-1 text-xs font-medium">
              Custom
              <UpDown />
            </button>
            <div className="flex min-w-0 items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#616161]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="9" cy="9" r="6" />
                <path d="M18 18l-4-4" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Searching in metaobject definitions..."
                aria-label="Search metaobject definitions"
                className="w-72 bg-transparent text-xs text-[#303030] placeholder-[#616161] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 text-[#616161]">
            <button type="button" aria-label="Columns" className="hover:text-[#303030]">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <rect x="3" y="4" width="14" height="12" rx="1.5" />
                <path d="M9.3 4v12M13.3 4v12" />
              </svg>
            </button>
            <button type="button" aria-label="Visibility" className="hover:text-[#303030]">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z" strokeLinejoin="round" />
                <circle cx="10" cy="10" r="2" />
              </svg>
            </button>
          </div>
        </div>

        {loadError ? (
          <div className="pt-12 text-center text-xs text-red-700">{loadError}</div>
        ) : filteredDefinitions.length === 0 ? (
          <div className="flex flex-col items-center pt-12 text-center">
            <h2 className="text-xl font-medium text-[#1a1a1a]">
              {query ? "No definitions found" : "No metaobject definitions"}
            </h2>
            <p className="mt-5 text-xs text-[#616161]">
              {query ? "Try changing the search term" : "Add a definition to start creating custom content."}
            </p>
            <button
              type="button"
              onClick={onAddDefinition}
              className="mt-8 rounded-full bg-[#1a1a1a] px-4 py-2 text-xs font-semibold text-white"
            >
              Add definition
            </button>
          </div>
        ) : (
          <div className="mx-auto mt-6 max-w-3xl divide-y divide-gray-200 border-y border-gray-200">
            {filteredDefinitions.map((definition) => (
              <div key={definition._id} className="flex items-center justify-between px-3 py-4">
                <div>
                  <p className="text-sm font-medium">{definition.name}</p>
                  <p className="mt-1 text-xs text-[#616161]">
                    {definition.fields?.length || 0} fields
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(definition)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <SidekickBar />
    </div>
  );
}

/* =====================================================================
   Screen 2: Metafields and metaobjects (Manage)
   ===================================================================== */

const ICONS = {
  products: "M3 10.5V4a1 1 0 0 1 1-1h6.5l6 6-7 7-6.5-6.5ZM7 7h.01",
  variants: "M4 7h9v9H4zM7 7V4h9v9h-3",
  collections: "M3 10.5V4a1 1 0 0 1 1-1h5l6 6-6 6-6-5.5ZM14 3l3 3-1 1",
  customers: "M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 17c.6-3.2 3.2-5 6.5-5s5.9 1.8 6.5 5",
  orders: "M3 11l2-6h10l2 6v5H3zM3 11h4l1 2h4l1-2h4",
  draftOrders: "M3 8v8h10M3 8l2-4h8l1 2M12 12l5-5-2-2-5 5v2z",
  companies: "M3 7h14v9H3zM7 7V4.5h6V7M3 11h14",
  companyLocations: "M5 17V3h7v14M12 8h3v9M8 6h1M8 9h1M8 12h1M3 17h14",
  locations: "M10 18s5-4.5 5-9a5 5 0 0 0-10 0c0 4.5 5 9 5 9ZM10 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  transfers: "M3 4v12M3 10h10M10 7l3 3-3 3M17 4v12",
  pages: "M5 3h6l4 4v10H5zM11 3v4h4",
  blogs: "M4 6v10h10M7 13l8-8 2 2-8 8H7z",
  blogPosts: "M4 16l1-4 9-9 3 3-9 9zM12 5l3 3",
  markets: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM2 10h16M10 2c2.5 2.2 3.5 5 3.5 8s-1 5.8-3.5 8c-2.5-2.2-3.5-5-3.5-8S7.5 4.2 10 2Z",
  shop: "M3 8l1.5-4h11L17 8M3 8h14M4 8v8h12V8M8 16v-4h4v4",
};

const RowIcon = ({ name }) => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4 text-[#303030]"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={ICONS[name]} />
  </svg>
);

const DEFINITIONS = [
  { key: "products", label: "Products", count: 2 },
  { key: "variants", label: "Variants", count: 0 },
  { key: "collections", label: "Collections", count: 0 },
  { key: "customers", label: "Customers", count: 0 },
  { key: "orders", label: "Orders", count: 0 },
  { key: "draftOrders", label: "Draft orders", count: 0 },
  { key: "companies", label: "Companies", count: 0 },
  { key: "companyLocations", label: "Company locations", count: 0 },
  { key: "locations", label: "Locations", count: 0 },
  { key: "transfers", label: "Transfers", count: 0 },
  { key: "pages", label: "Pages", count: 0 },
  { key: "blogs", label: "Blogs", count: 0 },
  { key: "blogPosts", label: "Blog posts", count: 0 },
  { key: "markets", label: "Markets", count: 0 },
  { key: "shop", label: "Shop", count: 1 },
];

function ManageScreen({ onBack, onAddDefinition, onSelectResource, definitions, onDelete }) {
  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      <header className="px-3 py-3">
        <BackButton onClick={onBack} />
      </header>

      <main className="mx-auto max-w-200 px-4 pb-40 pt-6">
        <h1 className="mb-8 text-2xl font-medium text-[#1a1a1a]">Metafields and metaobjects</h1>

        <section>
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            Metafield definitions <InfoIcon />
          </h2>
          <p className="mb-3 mt-1 text-xs text-[#616161]">
            Add a custom piece of data to a specific part of your store.
          </p>

          <Card className="p-2">
            <ul className="divide-y divide-gray-200">
              {DEFINITIONS.map((d) => (
                <li key={d.key}>
                  <button
                    type="button"
                    onClick={() => onSelectResource?.(d.key)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-3.5 text-left hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
                  >
                    <span className="flex items-center gap-3 text-xs">
                      <RowIcon name={d.key} />
                      {d.label}
                    </span>
                    <span className="flex items-center gap-4 text-xs">
                      {d.count}
                      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-[#616161]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="m7 4 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <section className="mt-10">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                Metaobject definitions <InfoIcon />
              </h2>
              <p className="mt-1 text-xs text-[#616161]">
                Create a multi-field object for custom content.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddDefinition}
              className="rounded-full bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
            >
              Add definition
            </button>
          </div>
          <Card className="mt-3 p-2">
            {definitions.length === 0 ? (
              <p className="px-3 py-5 text-center text-xs text-[#616161]">
                No metaobject definitions yet
              </p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {definitions.map((definition) => (
                  <li key={definition._id} className="flex items-center justify-between px-2 py-3.5">
                    <div>
                      <p className="text-xs font-medium">{definition.name}</p>
                      <p className="mt-1 text-[11px] text-[#616161]">
                        {definition.fields?.length || 0} fields
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDelete(definition)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      </main>

      <SidekickBar />
    </div>
  );
}

/* =====================================================================
   Screen 3: Add metaobject definition
   ===================================================================== */

const FIELD_TYPES = [
  "Single line text",
  "Multi-line text",
  "Rich text",
  "Integer",
  "Decimal",
  "Boolean",
  "Date",
  "Date and time",
  "URL",
  "Color",
  "File",
  "Product",
  "Collection",
  "Page",
];

const slugify = (s) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const newField = (id) => ({ id, label: "", cardinality: "One", type: "", open: false, help: "" });

function AddDefinitionScreen({ onBack, onOpenManage, onSaved }) {
  const [name, setName] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState([newField(1)]);
  const [options, setOptions] = useState({
    activeDraft: true,
    translations: true,
    webPages: false,
    storefrontApi: true,
    customerAccountApi: false,
  });
  const [displayName, setDisplayName] = useState("Auto-generated");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (id, patch) =>
    setFields((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const addField = () => setFields((fs) => [...fs, newField(Date.now())]);
  const removeField = (id) => setFields((fs) => (fs.length > 1 ? fs.filter((f) => f.id !== id) : fs));
  const setOpt = (key) => (value) => setOptions((o) => ({ ...o, [key]: value }));

  const saveDefinition = async () => {
    const labeledFields = fields.filter((field) => field.label.trim() && field.type);
    if (!name.trim() || labeledFields.length === 0) {
      setSaveError("Name aur kam az kam ek complete field zaroori hai.");
      return;
    }

    const definitionFields = labeledFields.map((field) => ({
      key: slugify(field.label),
      label: field.label.trim(),
      type: field.type,
      isList: field.cardinality === "List",
      description: field.help.trim(),
    }));

    if (definitionFields.some((field) => !field.key)) {
      setSaveError("Har field label mein letter ya number hona chahiye.");
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      await apiRequest("/metafields", {
        method: "POST",
        body: {
          name: name.trim(),
          type: slugify(name),
          description: description.trim(),
          fields: definitionFields,
          options,
          displayNameField:
            displayName === "Auto-generated"
              ? null
              : slugify(displayName),
          filterFields: [],
        },
      });
      await onSaved();
      onBack();
    } catch (error) {
      setSaveError(error.message || "Metaobject definition save nahi ho saki.");
    } finally {
      setSaving(false);
    }
  };

  const optionRows = [
    ["activeDraft", "Active-draft status"],
    ["translations", "Translations"],
    ["webPages", "Publish entries as web pages"],
    ["storefrontApi", "Storefronts API access"],
    ["customerAccountApi", "Customer Account API access"],
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      <header className="flex items-center gap-4 px-4 py-3">
        <BackButton onClick={onBack} />
        <button
          type="button"
          onClick={saveDefinition}
          disabled={saving}
          className="ml-auto rounded-full bg-[#1a1a1a] px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onOpenManage}
          className="flex items-center gap-2 text-xs font-medium text-[#404040] hover:underline"
        >
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="3" y="4" width="14" height="12" rx="2" />
            <path d="M3 8h14M7 4v2" />
          </svg>
          Metafields and metaobjects
        </button>
      </header>

      <main className="mx-auto max-w-200 px-4 pb-40 pt-6">
        <h1 className="mb-4 text-2xl font-medium text-[#1a1a1a]">Add metaobject definition</h1>
        {saveError && (
          <p className="mb-4 text-xs text-red-700">{saveError}</p>
        )}

        {/* Name */}
        <Card className="p-4">
          <label htmlFor="mo-name" className="mb-2 block text-xs font-semibold">
            Name
          </label>
          <input
            id="mo-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Examples: Cart upsell, Fabric colors, Product bundle"
            className={inputBase}
          />
          <p className="mt-3 text-xs text-[#616161]">Type: {slugify(name)}</p>

          {showDescription ? (
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-label="Description"
              placeholder="Describe what this metaobject is for"
              className={`${inputBase} mt-4 resize-none`}
            />
          ) : (
            <button
              type="button"
              onClick={() => setShowDescription(true)}
              className="mt-6 rounded-lg px-1 py-1 text-xs font-medium hover:bg-gray-100"
            >
              Add description
            </button>
          )}
        </Card>

        {/* Fields */}
        <h2 className="mb-3 mt-10 text-sm font-semibold">Fields</h2>
        <Card className="p-3">
          <div className="divide-y divide-gray-200">
            {fields.map((f) => (
              <div key={f.id} className="py-2 first:pt-0">
                <div className="flex items-center gap-2">
                  <span className="cursor-grab text-gray-400" aria-hidden="true">
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                      <circle cx="7" cy="5" r="1.1" />
                      <circle cx="13" cy="5" r="1.1" />
                      <circle cx="7" cy="10" r="1.1" />
                      <circle cx="13" cy="10" r="1.1" />
                      <circle cx="7" cy="15" r="1.1" />
                      <circle cx="13" cy="15" r="1.1" />
                    </svg>
                  </span>

                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={f.label}
                      onChange={(e) => updateField(f.id, { label: e.target.value })}
                      placeholder="Field label"
                      aria-label="Field label"
                      className={`${inputBase} pr-8`}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#616161]">
                      ✱
                    </span>
                  </div>

                  <div className="flex flex-1 items-center gap-2 rounded-xl border border-gray-400 bg-white py-1 pl-1 pr-2">
                    <CardinalityMenu
                      value={f.cardinality}
                      onChange={(v) => updateField(f.id, { cardinality: v })}
                    />
                    <div className="relative flex-1">
                      <select
                        value={f.type}
                        onChange={(e) => updateField(f.id, { type: e.target.value })}
                        aria-label="Field type"
                        className={`w-full appearance-none bg-transparent py-1 pr-6 text-xs focus:outline-none ${
                          f.type ? "text-[#303030]" : "text-[#616161]"
                        }`}
                      >
                        <option value="">Select field type</option>
                        {FIELD_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2">
                        <UpDown />
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateField(f.id, { open: !f.open })}
                    aria-label="Field settings"
                    aria-expanded={f.open}
                    className="rounded-lg p-1.5 text-[#404040] hover:bg-gray-100"
                  >
                    <Chevron dir={f.open ? "up" : "down"} />
                  </button>
                </div>

                {f.open && (
                  <div className="ml-6 mt-3 flex items-center gap-2 pr-9">
                    <input
                      type="text"
                      value={f.help}
                      onChange={(e) => updateField(f.id, { help: e.target.value })}
                      placeholder="Description (optional)"
                      aria-label="Field description"
                      className={inputBase}
                    />
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeField(f.id)}
                        className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-2 border-t border-gray-200 pt-3">
            <button
              type="button"
              onClick={addField}
              className="flex items-center gap-2 rounded-lg px-1 py-1 text-xs font-medium hover:bg-gray-100"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 6.5v7M6.5 10h7" strokeLinecap="round" />
              </svg>
              Add field
            </button>
          </div>
        </Card>

        {/* Metaobject options */}
        <h2 className="mb-3 mt-10 flex items-center gap-2 text-sm font-semibold">
          Metaobject options <InfoIcon />
        </h2>
        <Card className="px-4">
          <ul className="divide-y divide-gray-200">
            {optionRows.map(([key, label]) => (
              <li key={key} className="flex items-center justify-between py-3.5">
                <span className="text-xs">{label}</span>
                <Toggle checked={options[key]} onChange={setOpt(key)} label={label} />
              </li>
            ))}
          </ul>
        </Card>

        {/* Field options */}
        <h2 className="mb-3 mt-10 text-sm font-semibold">Field options</h2>
        <Card className="px-4">
          <div className="flex items-center justify-between border-b border-gray-200 py-3">
            <span className="text-xs">Display name</span>
            <div className="relative">
              <select
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                aria-label="Display name"
                className="appearance-none rounded-full bg-gray-100 py-1.5 pl-8 pr-7 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                <option>Auto-generated</option>
                {fields
                  .filter((f) => f.label.trim())
                  .map((f) => (
                    <option key={f.id}>{f.label}</option>
                  ))}
              </select>
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold">
                {"</>"}
              </span>
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
                <UpDown />
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-gray-200 py-3">
            <span className="text-xs text-[#8a8a8a]">Display thumbnail</span>
            <div className="relative">
              <button
                type="button"
                disabled
                className="flex cursor-not-allowed items-center gap-2 rounded-full bg-gray-50 py-1.5 pl-3 pr-7 text-xs font-medium text-gray-400"
              >
                <span className="text-[11px] font-semibold">{"</>"}</span>
                Auto-selected
              </button>
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-50">
                <UpDown />
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="text-xs">Fields used as filters</span>
            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-400"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 6.5v7M6.5 10h7" strokeLinecap="round" />
              </svg>
              Add fields
            </button>
          </div>
        </Card>

        <p className="mt-6 text-center text-xs">
          Learn more about{" "}
          <a href="#metaobjects" className="underline">
            metaobjects
          </a>
        </p>
      </main>

      <SidekickBar />
    </div>
  );
}

/* =====================================================================
   Default export: one file, three screens
   ===================================================================== */

export default function MetaobjectsEmptyState({ onViewAll, onLearnMore, onSelectResource }) {
  const [view, setView] = useState("list"); // "list" | "manage" | "add"
  const [definitions, setDefinitions] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDefinitions = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/metafields");
      setDefinitions(Array.isArray(data) ? data : []);
      setLoadError("");
    } catch (error) {
      setLoadError(error.message || "Metaobject definitions load nahi ho sakin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDefinitions();
  }, []);

  const deleteDefinition = async (definition) => {
    if (!window.confirm(`Delete "${definition.name}"?`)) return;
    try {
      await apiRequest(`/metafields/${definition._id}`, { method: "DELETE" });
      await loadDefinitions();
    } catch (error) {
      setLoadError(error.message || "Metaobject definition delete nahi ho saki.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-[#616161]">
        Loading metaobjects...
      </div>
    );
  }

  if (view === "manage") {
    return (
      <ManageScreen
        onBack={() => setView("list")}
        onAddDefinition={() => setView("add")}
        onSelectResource={onSelectResource}
        definitions={definitions}
        onDelete={deleteDefinition}
      />
    );
  }

  if (view === "add") {
    return (
      <AddDefinitionScreen
        onBack={() => setView("list")}
        onOpenManage={() => setView("manage")}
        onSaved={loadDefinitions}
      />
    );
  }

  return (
    <ListScreen
      onManage={() => setView("manage")}
      onAddDefinition={() => setView("add")}
      onViewAll={onViewAll}
      onLearnMore={onLearnMore}
      definitions={definitions}
      onDelete={deleteDefinition}
      loadError={loadError}
    />
  );
}