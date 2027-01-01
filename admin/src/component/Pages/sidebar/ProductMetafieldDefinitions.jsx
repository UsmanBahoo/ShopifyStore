import { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";

/* ---------- Icons (inline SVG, no extra dependencies) ---------- */
const Icon = ({ children, className = "w-4 h-4", ...props }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

const BackIcon = () => (
  <Icon className="w-4 h-4">
    <path d="M12 4l-6 6 6 6" />
  </Icon>
);
const StoreIcon = () => (
  <Icon className="w-5 h-5">
    <path d="M3 8l1.5-4h11L17 8M3 8v8h14V8M3 8h14M8 16v-4h4v4" />
  </Icon>
);
const MetaIcon = () => (
  <Icon className="w-4 h-4">
    <rect x="3" y="5" width="14" height="11" rx="2" />
    <path d="M7 3v4M13 3v4M3 9h14" />
  </Icon>
);
const SearchIcon = () => (
  <Icon className="w-5 h-5" strokeWidth="1.8">
    <circle cx="9" cy="9" r="5.5" />
    <path d="M13.5 13.5L17 17" />
  </Icon>
);
const DragIcon = () => (
  <svg viewBox="0 0 10 16" className="w-2.5 h-4" fill="currentColor" aria-hidden="true">
    {[2, 8, 14].map((y) => (
      <g key={y}>
        <circle cx="2" cy={y} r="1" />
        <circle cx="8" cy={y} r="1" />
      </g>
    ))}
  </svg>
);
const PinIcon = ({ filled }) => (
  <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
    <path
      d="M7 3h6l-.8 5 2.3 3H5.5l2.3-3L7 3zM10 11v6"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

/* ---------- Type icons ---------- */
const TYPE_ICONS = {
  "Multi-line text": (
    <Icon>
      <path d="M3 5h14M3 10h8M3 15h14" />
    </Icon>
  ),
  "Single line text": (
    <span className="w-4 h-4 inline-flex items-center justify-center text-[17px] font-medium leading-none">
      A
    </span>
  ),
  "Single line text alt": (
    <span className="w-4 h-4 inline-flex items-center justify-center text-[17px] font-medium leading-none underline decoration-[1.5px] underline-offset-2">
      A
    </span>
  ),
  Disclosure: (
    <Icon>
      <rect x="3" y="9" width="6" height="7" rx="1" />
      <path d="M11 16h6M11 12h6M5 6h5M12 5h5" />
    </Icon>
  ),
  File: (
    <Icon>
      <path d="M5 2.5h6l4 4v11H5z" />
      <path d="M11 2.5v4h4" />
    </Icon>
  ),
  Rating: (
    <Icon>
      <path d="M10 2.8l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8l5-.7z" />
    </Icon>
  ),
  Integer: (
    <Icon>
      <path d="M7.5 3l-1 14M13.5 3l-1 14M3.5 7h13M3 13h13" />
    </Icon>
  ),
  "True or false": (
    <Icon>
      <rect x="2" y="5.5" width="16" height="9" rx="4.5" />
      <circle cx="6.8" cy="10" r="2" fill="currentColor" />
    </Icon>
  ),
};

/* ---------- Data ---------- */
const INITIAL_DEFINITIONS = [
  { id: 1, name: "Why You'll Love it", type: "Multi-line text", used: 3, pinned: true },
  { id: 2, name: "Ingredients List", type: "Single line text", icon: "Single line text alt", used: 19, pinned: true },
  { id: 3, name: "Disclosures", type: "Disclosure", used: 0, pinned: true },
  { id: 4, name: "Unit", type: "Single line text", used: 173, pinned: true },
  { id: 5, name: "Video", type: "File", used: 6, pinned: true },
  { id: 6, name: "Application", type: "Multi-line text", used: 225, pinned: true },
  { id: 7, name: "Who's it for?", type: "Multi-line text", used: 237, pinned: true },
  { id: 8, name: "Benefits", type: "Multi-line text", used: 241, pinned: true },
  { id: 9, name: "Sale ID", type: "Single line text", used: 0, pinned: false },
  { id: 10, name: "Product rating", type: "Rating", used: 69, pinned: false },
  { id: 11, name: "Product rating count", type: "Integer", used: 69, pinned: false },
  { id: 12, name: "Google: Custom Product", type: "True or false", used: 0, pinned: false },
];

const TABS = ["Assigned to all products", "Assigned to categories"];
const DELETED_DEFINITIONS_KEY = "shopify-deleted-product-metafield-definitions";

const getDeletedDefinitionIds = () => {
  try {
    const value = JSON.parse(localStorage.getItem(DELETED_DEFINITIONS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const savedDefinitionRows = (definitions) =>
  definitions.flatMap((definition) => {
    const fields = Array.isArray(definition.fields) && definition.fields.length
      ? definition.fields
      : [{ key: definition.name, label: definition.name, type: definition.type }];

    return fields.map((field, index) => ({
      id: `${definition._id}:${field.key || index}`,
      _id: definition._id,
      name: field.label || definition.name,
      type: field.type || definition.type,
      used: 0,
      pinned: true,
    }));
  });

/* ---------- Row ---------- */
function Row({ item, draggable, onTogglePin, onOpen }) {
  return (
    <div
      onClick={() => onOpen(item)}
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)_minmax(0,0.5fr)_40px] items-center h-9.25 px-4 border-b border-neutral-200/80 last:border-b-0 text-[13px] text-neutral-900 hover:bg-neutral-50 transition-colors"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {draggable && (
          <span className="text-neutral-400 cursor-grab shrink-0">
            <DragIcon />
          </span>
        )}
        <span className="truncate">{item.name}</span>
      </div>

      <div className="flex items-center gap-2 min-w-0 pl-1">
        <span className="text-neutral-800 shrink-0">
          {TYPE_ICONS[item.icon || item.type]}
        </span>
        <span className="truncate">{item.type}</span>
      </div>

      <div className="text-neutral-600">
        {item.used} {item.used === 1 ? "product" : "products"}
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onTogglePin(item.id);
        }}
        aria-label={item.pinned ? `Unpin ${item.name}` : `Pin ${item.name}`}
        aria-pressed={item.pinned}
        className={`ml-auto p-1 rounded hover:bg-neutral-200/70 focus-visible:outline-2 focus-visible:outline-blue-500 ${
          item.pinned ? "text-neutral-700" : "text-neutral-500"
        }`}
      >
        <PinIcon filled={item.pinned} />
      </button>
    </div>
  );
}

/* ---------- Page ---------- */
export default function ProductMetafieldDefinitions() {
  const navigate = useNavigate();
  const location = useLocation();
  const deletedDefinitionId = location.state?.deletedDefinitionId;
  const deletedDefinitionIds = useMemo(() => getDeletedDefinitionIds(), []);
  const [tab, setTab] = useState(TABS[0]);
  const [definitions, setDefinitions] = useState(() =>
    INITIAL_DEFINITIONS.filter(
      (definition) =>
        definition.id !== deletedDefinitionId &&
        !deletedDefinitionIds.includes(definition.id)
    )
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;

    apiRequest("/metafields")
      .then((savedDefinitions) => {
        if (!active || !Array.isArray(savedDefinitions)) return;

        const savedRows = savedDefinitionRows(
          savedDefinitions.filter(
            (definition) =>
              definition._id !== deletedDefinitionId &&
              !deletedDefinitionIds.includes(definition._id)
          )
        );
        const savedNames = new Set(savedRows.map((definition) => definition.name));
        setDefinitions([
          ...INITIAL_DEFINITIONS.filter(
            (definition) =>
              !savedNames.has(definition.name) &&
              definition.id !== deletedDefinitionId &&
              !deletedDefinitionIds.includes(definition.id)
          ),
          ...savedRows,
        ]);
      })
      .catch(() => {
        // Keep the existing built-in definitions visible if the list request fails.
      });

    return () => {
      active = false;
    };
  }, [deletedDefinitionId, deletedDefinitionIds]);

  const togglePin = (id) =>
    setDefinitions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, pinned: !d.pinned } : d))
    );

  const openDefinition = (item) => {
    navigate(`/settings/metafields/products/${encodeURIComponent(item.id)}`, {
      state: { definition: item },
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return definitions.filter((d) => !q || d.name.toLowerCase().includes(q));
  }, [definitions, query]);

  // "Assigned to categories" tab has no items in this demo
  const visible = tab === TABS[0] ? filtered : [];
  const pinned = visible.filter((d) => d.pinned);
  const unpinned = visible.filter((d) => !d.pinned);

  return (
    <div className="relative min-h-screen bg-white font-sans text-neutral-900 antialiased">
      {/* Top bar */}
      <header className="flex items-center justify-between px-3.5 pt-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/settings/metafields/manage")}
            className="flex items-center gap-2 h-9 pl-3 pr-3 rounded-full border border-neutral-200 bg-white shadow-sm hover:bg-neutral-50"
            aria-label="Back"
          >
            <BackIcon />
            <StoreIcon />
          </button>
          <div className="flex items-center gap-2 text-[14px] text-neutral-800">
            <MetaIcon />
            <span>Metafields and metaobjects</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="h-7.5 px-3 rounded-full border border-neutral-200 bg-white text-[13px] shadow-sm hover:bg-neutral-50"
          >
            View unstructured metafields
          </button>
          <button
            type="button"
            className="h-7.5 px-3 rounded-full bg-neutral-900 text-white text-[13px] font-semibold shadow-sm hover:bg-neutral-800"
          >
            Add definition
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto w-full max-w-196.5 px-4 pt-9 pb-40">
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight">
          Product metafield definitions
        </h1>

        <section className="mt-5 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          {/* Tabs + search */}
          <div className="flex items-center justify-between h-11 px-3">
            {searchOpen ? (
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search definitions"
                className="flex-1 h-8 mr-2 px-3 rounded-lg border border-neutral-300 text-[13px] outline-none focus:border-neutral-900"
              />
            ) : (
              <div className="flex items-center gap-1" role="tablist">
                {TABS.map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={`h-7 px-3 rounded-lg text-[13px] font-medium transition-colors ${
                      tab === t
                        ? "bg-neutral-200/80 text-neutral-900"
                        : "text-neutral-600 hover:bg-neutral-100"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSearchOpen((o) => !o);
                setQuery("");
              }}
              aria-label="Search definitions"
              className="p-1.5 rounded-lg hover:bg-neutral-100"
            >
              <SearchIcon />
            </button>
          </div>

          {/* Table header */}
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)_minmax(0,0.5fr)_40px] items-center h-9 px-4 bg-neutral-100 border-y border-neutral-200 text-[12.5px] text-neutral-600">
            <div>Definition name</div>
            <div className="pl-1">Type</div>
            <div>Used in</div>
            <div />
          </div>

          {/* Pinned rows */}
          <div>
            {pinned.map((d) => (
              <Row
                key={d.id}
                item={d}
                draggable
                onTogglePin={togglePin}
                onOpen={openDefinition}
              />
            ))}
          </div>

          {/* Divider between pinned & unpinned */}
          {pinned.length > 0 && unpinned.length > 0 && (
            <div className="h-1.5 bg-neutral-100 border-y border-neutral-200/80" />
          )}

          {/* Unpinned rows */}
          <div>
            {unpinned.map((d) => (
              <Row
                key={d.id}
                item={d}
                onTogglePin={togglePin}
                onOpen={openDefinition}
              />
            ))}
          </div>

          {visible.length === 0 && (
            <div className="py-10 text-center text-[13px] text-neutral-500">
              No definitions found
            </div>
          )}
        </section>
      </main>

      {/* Sidekick bar */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3 w-94 h-12.5 pl-4 pr-3 rounded-full border border-neutral-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-white text-[10px] font-bold">
          ◉◉
        </span>
        <span className="flex-1 text-[13px] text-neutral-500">Work with Sidekick</span>
        <button type="button" aria-label="Add" className="p-1 text-neutral-700 hover:bg-neutral-100 rounded">
          <Icon className="w-4 h-4" strokeWidth="1.8"><path d="M10 4v12M4 10h12" /></Icon>
        </button>
        <button type="button" aria-label="Voice" className="p-1 text-neutral-700 hover:bg-neutral-100 rounded">
          <Icon className="w-4 h-4" strokeWidth="1.8"><path d="M4 8v4M7 5v10M10 3v14M13 6v8M16 8v4" /></Icon>
        </button>
        <span className="w-px h-5 bg-neutral-200" />
        <button type="button" aria-label="Toggle panel" className="p-1 text-neutral-700 hover:bg-neutral-100 rounded">
          <Icon className="w-4 h-4" strokeWidth="1.8">
            <rect x="3" y="3.5" width="14" height="13" rx="2.5" />
            <path d="M12 3.5v13" />
          </Icon>
        </button>
      </div>
    </div>
  );
}