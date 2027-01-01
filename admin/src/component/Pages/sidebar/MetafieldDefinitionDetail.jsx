import { useState, useMemo, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";

/* ---------- Icons (inline SVG, no extra dependencies) ---------- */
const Icon = ({ children, className = "w-4 h-4", strokeWidth = 1.5, ...props }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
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
  <Icon>
    <path d="M12 4l-6 6 6 6" />
  </Icon>
);
const StoreIcon = () => (
  <Icon className="w-5 h-5">
    <path d="M3 8l1.5-4h11L17 8M3 8v8h14V8M3 8h14M8 16v-4h4v4" />
  </Icon>
);
const MetaIcon = () => (
  <Icon>
    <rect x="3" y="5" width="14" height="11" rx="2" />
    <path d="M7 3v4M13 3v4M3 9h14" />
  </Icon>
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
const ChevronDown = () => (
  <Icon className="w-3.5 h-3.5" strokeWidth="1.8">
    <path d="M5 8l5 5 5-5" />
  </Icon>
);
const TrashIcon = () => (
  <Icon className="w-4 h-4" strokeWidth="1.6">
    <path d="M3.5 5.5h13M8 5.5V4a1 1 0 011-1h2a1 1 0 011 1v1.5M5 5.5l.7 10a1.5 1.5 0 001.5 1.4h5.6a1.5 1.5 0 001.5-1.4l.7-10M8.5 9v5M11.5 9v5" />
  </Icon>
);
const MultiLineIcon = () => (
  <Icon>
    <path d="M3 5h14M3 10h8M3 15h14" />
  </Icon>
);
const InfoIcon = () => (
  <Icon className="w-4 h-4">
    <circle cx="10" cy="10" r="7.5" />
    <path d="M10 9v4.5" />
    <circle cx="10" cy="6.6" r="0.4" fill="currentColor" />
  </Icon>
);
const PlusCircle = () => (
  <Icon className="w-4 h-4" strokeWidth="1.6">
    <circle cx="10" cy="10" r="7.5" />
    <path d="M10 6.5v7M6.5 10h7" />
  </Icon>
);

/* ---------- Small building blocks ---------- */
const Card = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${className}`}
  >
    {children}
  </div>
);

const TextInput = ({ className = "", ...props }) => (
  <input
    {...props}
    className={`w-full h-8 px-3 rounded-[10px] border border-neutral-300 bg-white text-[13px] text-neutral-900 placeholder:text-neutral-500 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)] outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 ${className}`}
  />
);

const Label = ({ htmlFor, children, className = "" }) => (
  <label htmlFor={htmlFor} className={`block text-[13px] font-medium text-neutral-900 ${className}`}>
    {children}
  </label>
);

const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative shrink-0 w-8 h-4.5 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
      checked
        ? "bg-neutral-900 border-neutral-900"
        : "bg-neutral-100 border-neutral-400"
    }`}
  >
    <span
      className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full transition-all ${
        checked
          ? "left-4 bg-white"
          : "left-0.5 bg-neutral-500"
      }`}
    />
  </button>
);

const toKey = (name) =>
  "custom." +
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const DELETED_DEFINITIONS_KEY = "shopify-deleted-product-metafield-definitions";

const rememberDeletedDefinition = (definitionId) => {
  if (definitionId === undefined || definitionId === null) return;

  try {
    const current = JSON.parse(localStorage.getItem(DELETED_DEFINITIONS_KEY) || "[]");
    const ids = Array.isArray(current) ? current : [];
    if (!ids.includes(definitionId)) {
      localStorage.setItem(
        DELETED_DEFINITIONS_KEY,
        JSON.stringify([...ids, definitionId])
      );
    }
  } catch {
    // The API deletion still succeeds even when browser storage is unavailable.
  }
};

/* ---------- Page ---------- */
export default function MetafieldDefinitionDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedDefinition = location.state?.definition;
  const definitionId = selectedDefinition?._id;
  const initialFieldName = selectedDefinition?.name || "Why You'll Love it";
  const [name, setName] = useState(
    initialFieldName
  );
  const [fieldType, setFieldType] = useState(
    selectedDefinition?.type || "Multi-line text"
  );
  const [pinned, setPinned] = useState(selectedDefinition?.pinned ?? true);
  const [description, setDescription] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [categories, setCategories] = useState([]);
  const [minChars, setMinChars] = useState("");
  const [maxChars, setMaxChars] = useState("");
  const [regex, setRegex] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(Boolean(definitionId));
  const [loadedDefinition, setLoadedDefinition] = useState(null);
  const menuRef = useRef(null);
  const [options, setOptions] = useState({
    adminFilter: false,
    storefront: true,
    analytics: false,
  });
  const setOption = (key) => (value) =>
    setOptions((prev) => ({ ...prev, [key]: value }));

  const OPTION_ROWS = [
    { key: "adminFilter", label: "Filter products in the Admin API" },
    { key: "storefront", label: "Storefront API access" },
    { key: "analytics", label: "Filter or group data in Analytics" },
  ];

  const key = useMemo(() => toKey(name), [name]);

  useEffect(() => {
    if (!definitionId) return;

    let active = true;
    setLoading(true);
    apiRequest(`/metafields/${definitionId}`)
      .then((definition) => {
        if (!active) return;
        setLoadedDefinition(definition);

        const matchingField =
          (definition.fields || []).find((field) =>
            field.label === initialFieldName || field.key === initialFieldName
          ) || (definition.fields || [])[0];

        if (matchingField) {
          setName(matchingField.label || initialFieldName);
          setFieldType(matchingField.type || selectedDefinition?.type || "Multi-line text");
          setDescription(matchingField.description || "");
        } else {
          setDescription(definition.description || "");
        }

        const storedOptions = definition.options || {};
        setOptions({
          adminFilter: Boolean(storedOptions.adminFilter),
          storefront: storedOptions.storefront !== false,
          analytics: Boolean(storedOptions.analytics),
        });
        setCategories(Array.isArray(storedOptions.categories) ? storedOptions.categories : []);
        setPinned(storedOptions.pinned !== false);
        setShowDescription(Boolean(matchingField?.description || definition.description));
        setMinChars(storedOptions.validation?.minChars ?? "");
        setMaxChars(storedOptions.validation?.maxChars ?? "");
        setRegex(storedOptions.validation?.regex ?? "");
      })
      .catch((error) => {
        if (active) setSaveError(error.message || "Metafield definition load nahi ho saki.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [definitionId, initialFieldName]);

  const saveDefinition = async () => {
    if (!definitionId) {
      setSaveError("Built-in definition ko backend par edit nahi kiya ja sakta.");
      return;
    }
    if (!name.trim()) {
      setSaveError("Name required hai.");
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      const fields = (loadedDefinition?.fields || []).map((field) => {
        const matches =
          field.label === initialFieldName ||
          field.key === initialFieldName ||
          (!initialFieldName && false);
        return matches
          ? {
              ...field,
              key: toKey(name).replace(/^custom\./, ""),
              label: name.trim(),
              type: fieldType,
              description: description.trim(),
            }
          : field;
      });

      await apiRequest(`/metafields/${definitionId}`, {
        method: "PUT",
        body: {
          description: loadedDefinition?.description || "",
          fields,
          options: {
            ...options,
            categories,
            pinned,
            validation: {
              minChars: minChars === "" ? null : Number(minChars),
              maxChars: maxChars === "" ? null : Number(maxChars),
              regex,
            },
          },
          displayNameField: name.trim(),
        },
      });
      setDeleteError("");
    } catch (error) {
      setSaveError(error.message || "Metafield definition save nahi ho saki.");
    } finally {
      setSaving(false);
    }
  };

  const deleteDefinition = async () => {
    const definitionId = selectedDefinition?._id;

    if (!definitionId) {
      rememberDeletedDefinition(selectedDefinition?.id);
      navigate("/settings/metafields/products", {
        replace: true,
        state: { deletedDefinitionId: selectedDefinition?.id },
      });
      return;
    }

    try {
      await apiRequest(`/metafields/${definitionId}`, { method: "DELETE" });
      rememberDeletedDefinition(definitionId);
      navigate("/settings/metafields/products", {
        replace: true,
        state: { deletedDefinitionId: definitionId },
      });
    } catch (error) {
      setDeleteError(error.message || "Metafield definition delete nahi ho saki.");
    }
  };

  // close "More actions" menu when clicking outside
  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const CATEGORY_OPTIONS = ["Skincare", "Hair care", "Body care", "Supplements"];
  const toggleCategory = (c) =>
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  const [catOpen, setCatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white font-sans text-neutral-900 antialiased">
      {/* Top bar */}
      <header className="flex items-center justify-between px-3.5 pt-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Back"
            onClick={() => navigate("/settings/metafields/products")}
            className="flex items-center gap-2 h-9 px-3 rounded-full border border-neutral-200 bg-white shadow-sm hover:bg-neutral-50"
          >
            <BackIcon />
            <StoreIcon />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] text-neutral-800">
            <MetaIcon />
            <a href="#" className="hover:underline">Metafields and metaobjects</a>
            <span className="text-neutral-400">/</span>
            <span>Product metafield definitions</span>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {definitionId && (
            <button
              type="button"
              onClick={saveDefinition}
              disabled={saving || loading}
              className="h-7.5 rounded-full bg-neutral-900 px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPinned((p) => !p)}
            aria-pressed={pinned}
            className="flex items-center gap-1.5 h-7.5 px-3 rounded-full border border-neutral-200 bg-white text-[13px] shadow-sm hover:bg-neutral-50"
          >
            <PinIcon filled={pinned} />
            {pinned ? "Definition pinned" : "Pin definition"}
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className={`flex items-center gap-1.5 h-7.5 px-3 rounded-full border border-neutral-200 text-[13px] shadow-sm hover:bg-neutral-100 ${
                menuOpen ? "bg-neutral-100" : "bg-white"
              }`}
            >
              More actions
              <ChevronDown />
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-max min-w-40 rounded-xl border border-neutral-200 bg-white p-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)] z-10"
              >
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (window.confirm(`Delete "${name}"?`)) {
                      deleteDefinition();
                    }
                  }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-[13px] font-medium text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-500"
                >
                  <TrashIcon />
                  Delete definition
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {deleteError && (
        <p role="alert" className="mx-auto mt-3 w-full max-w-196.5 px-4 text-[13px] text-red-600">
          {deleteError}
        </p>
      )}
      {saveError && (
        <p role="alert" className="mx-auto mt-3 w-full max-w-196.5 px-4 text-[13px] text-red-600">
          {saveError}
        </p>
      )}

      {/* Content */}
      <main className="mx-auto w-full max-w-196.5 px-4 pt-9 pb-24">
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight">
          {name || "Untitled definition"}
        </h1>
        <p className="mt-1 text-[13px] text-neutral-600">Product metafield definition</p>

        {/* Name / Type card */}
        <Card className="mt-3 p-4">
          <Label htmlFor="def-name">Name</Label>
          <TextInput
            id="def-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5"
          />
          <p className="mt-3 text-[12px] text-neutral-600">{key}</p>

          <p className="mt-4 text-[13px] font-medium">Type</p>
          <div className="mt-1.5 flex items-center gap-2 h-8 px-1 rounded-lg bg-neutral-100 text-[13px]">
            <span className="px-2 py-0.75 rounded-md bg-neutral-200/80 text-[12px] font-semibold">One</span>
            {fieldType === "Multi-line text" ? <MultiLineIcon /> : <MetaIcon />}
            <span>{fieldType}</span>
          </div>

          <div className="mt-5">
            {showDescription ? (
              <>
                <Label htmlFor="def-desc">Description</Label>
                <textarea
                  id="def-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2 rounded-[10px] border border-neutral-300 text-[13px] outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
                />
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowDescription(true)}
                className="text-[13px] font-medium hover:underline"
              >
                Add description
              </button>
            )}
          </div>
        </Card>

        {/* Category assignments */}
        <div className="mt-8 flex items-center gap-2">
          <h2 className="text-[15px] font-semibold">Category assignments</h2>
          <span className="text-neutral-600" title="Choose which product categories use this definition">
            <InfoIcon />
          </span>
        </div>

        <Card className="mt-3 overflow-hidden">
          <button
            type="button"
            onClick={() => setCatOpen((o) => !o)}
            className="flex items-center gap-2 w-full h-12 px-4 text-[13px] font-medium hover:bg-neutral-50"
          >
            <PlusCircle />
            Select categories
          </button>

          {catOpen && (
            <ul className="border-t border-neutral-200 py-1">
              {CATEGORY_OPTIONS.map((c) => (
                <li key={c}>
                  <label className="flex items-center gap-3 px-4 py-2 text-[13px] cursor-pointer hover:bg-neutral-50">
                    <input
                      type="checkbox"
                      checked={categories.includes(c)}
                      onChange={() => toggleCategory(c)}
                      className="w-4 h-4 rounded border-neutral-400 accent-neutral-900"
                    />
                    {c}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Validation */}
        <h2 className="mt-8 text-[15px] font-semibold">Validation</h2>

        <Card className="mt-3 p-4">
          <p className="text-[13px] font-medium px-0.5">Character limit</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <TextInput
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Min"
              aria-label="Minimum characters"
              value={minChars}
              onChange={(e) => setMinChars(e.target.value)}
            />
            <TextInput
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Max"
              aria-label="Maximum characters"
              value={maxChars}
              onChange={(e) => setMaxChars(e.target.value)}
            />
          </div>

          <Label htmlFor="def-regex" className="mt-4">Regular expression</Label>
          <TextInput
            id="def-regex"
            value={regex}
            onChange={(e) => setRegex(e.target.value)}
            className="mt-1.5 h-9"
          />
        </Card>

        {/* Options */}
        <div className="mt-8 flex items-center gap-2">
          <h2 className="text-[15px] font-semibold">Options</h2>
          <span className="text-neutral-600" title="Control where this metafield can be used">
            <InfoIcon />
          </span>
        </div>

        <Card className="mt-3 overflow-hidden">
          <ul>
            {OPTION_ROWS.map((row) => (
              <li
                key={row.key}
                className="flex items-center justify-between h-12.25 px-3 border-b border-neutral-200/80 last:border-b-0"
              >
                <span className="text-[13px] text-neutral-900">{row.label}</span>
                <Toggle
                  label={row.label}
                  checked={options[row.key]}
                  onChange={setOption(row.key)}
                />
              </li>
            ))}
          </ul>
        </Card>
      </main>
    </div>
  );
}
