import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";
import {
  ChevronLeft,
  ChevronDown,
  ChevronsUpDown,
  GripVertical,
  PlusCircle,
  Asterisk,
  Info,
  Store,
  Check,
  List,
  Code,
  Plus,
  AudioLines,
  PanelRight,
} from "lucide-react";

const FIELD_TYPES = [
  "Single line text",
  "Multi-line text",
  "Rich text",
  "Integer",
  "Decimal",
  "Boolean",
  "Date",
  "Date and time",
  "Color",
  "URL",
  "File",
  "Product",
  "Collection",
  "Metaobject",
];

const OPTIONS = [
  { key: "activeDraft", label: "Active-draft status", default: true },
  { key: "translations", label: "Translations", default: true },
  { key: "webPages", label: "Publish entries as web pages", default: false },
  { key: "storefront", label: "Storefronts API access", default: true },
  { key: "customer", label: "Customer Account API access", default: false },
];

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-8 shrink-0 items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
        checked ? "bg-gray-900 border-gray-900" : "bg-gray-300 border-gray-400"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
          checked ? "translate-x-3.5" : "translate-x-0.5 bg-gray-600"
        }`}
        style={!checked ? { backgroundColor: "#4b5563" } : undefined}
      />
    </button>
  );
}

const LIST_OPTIONS = [
  { value: "One", label: "One value" },
  { value: "List", label: "List of values" },
];

function ListModeMenu({ value, onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="ml-0.5 flex h-6 items-center gap-1 rounded-md bg-gray-100 px-2 text-[13px] font-semibold text-gray-900 hover:bg-gray-200"
      >
        {value}
        <ChevronDown className="h-3.5 w-3.5 text-gray-600" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div
            role="menu"
            className="absolute -left-1.5 top-full z-20 mt-2 w-42.5 rounded-xl bg-white p-1.5 shadow-lg ring-1 ring-gray-200"
          >
            {LIST_OPTIONS.map((opt) => {
              const active = value === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] hover:bg-gray-100 ${
                    active ? "bg-gray-100 font-semibold" : ""
                  }`}
                >
                  {opt.value === "One" ? (
                    <span
                      aria-hidden="true"
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-gray-800 text-[9px] font-bold leading-none"
                    >
                      1
                    </span>
                  ) : (
                    <List className="h-4 w-4 shrink-0" />
                  )}
                  <span className="flex-1">{opt.label}</span>
                  {active && <Check className="h-4 w-4" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function toKey(label) {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function FieldRow({ field, onChange, onRemove }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="py-1">
      <div className="flex items-center gap-2">
        <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-gray-400" />

        <div className="relative flex-1">
          <input
            type="text"
            value={field.label}
            onChange={(e) => onChange({ ...field, label: e.target.value })}
            placeholder="Field label"
            className="h-8 w-full rounded-lg border border-gray-300 bg-white pl-3 pr-8 text-[13px] text-gray-900 placeholder-gray-500 shadow-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
          />
          <Asterisk className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-600" />
        </div>

        <div className="flex h-8 flex-1 items-center rounded-lg border border-gray-300 bg-white shadow-sm">
          <ListModeMenu
            value={field.list}
            onChange={(list) => onChange({ ...field, list })}
          />
          <div className="relative flex-1">
            <select
              value={field.type}
              onChange={(e) => onChange({ ...field, type: e.target.value })}
              className={`h-8 w-full appearance-none bg-transparent pl-3 pr-8 text-[13px] focus:outline-none ${
                field.type ? "text-gray-900" : "text-gray-600"
              }`}
            >
              <option value="">Select field type</option>
              {FIELD_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle field settings"
          aria-expanded={open}
          className="rounded-md p-1 text-gray-600 hover:bg-gray-100"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div className="ml-6 mr-8 mt-2">
          <div className="rounded-lg bg-gray-100 p-3">
            <label
              htmlFor={`desc-${field.id}`}
              className="mb-1.5 block text-[13px] font-semibold"
            >
              Description
            </label>
            <input
              id={`desc-${field.id}`}
              type="text"
              value={field.description}
              onChange={(e) => onChange({ ...field, description: e.target.value })}
              className="h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[13px] shadow-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
            />
          </div>

          <div className="mb-1 mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={onRemove}
              className="h-7 rounded-full bg-red-100 px-3 text-xs font-semibold text-red-900 hover:bg-red-200"
            >
              Delete field
            </button>
            <span className="pr-1 text-xs text-gray-700">
              Key: {toKey(field.label)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AddMetaobjectDefinition() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState([
    { id: 1, label: "", list: "One", type: "", description: "", required: false },
  ]);
  const [options, setOptions] = useState(
    Object.fromEntries(OPTIONS.map((o) => [o.key, o.default]))
  );

  const addField = () =>
    setFields((f) => [
      ...f,
      {
        id: Date.now(),
        label: "",
        list: "One",
        type: "",
        description: "",
        required: false,
      },
    ]);

  const updateField = (id, next) =>
    setFields((f) => f.map((x) => (x.id === id ? next : x)));

  const removeField = (id) =>
    setFields((f) =>
      f.length === 1
        ? [{ id: Date.now(), label: "", list: "One", type: "", description: "", required: false }]
        : f.filter((x) => x.id !== id)
    );

  const [displayName, setDisplayName] = useState("auto");
  const [filters, setFilters] = useState([]);
  const [filterMenu, setFilterMenu] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const labeledFields = fields.filter((f) => f.label.trim() && f.type);
  const toggleFilter = (id) =>
    setFilters((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const displayLabel =
    displayName === "auto"
      ? "Auto-generated"
      : labeledFields.find((f) => String(f.id) === displayName)?.label ||
        "Auto-generated";

  const saveDefinition = async () => {
    if (!name.trim() || labeledFields.length === 0) {
      setSaveError("Name aur kam az kam ek complete field zaroori hai.");
      return;
    }

    const definitionFields = labeledFields.map((field) => ({
      key: toKey(field.label),
      label: field.label.trim(),
      type: field.type,
      isList: field.list === "List",
      description: field.description.trim(),
      required: field.required,
    }));

    const keys = definitionFields.map((field) => field.key);
    if (keys.some((key) => !key) || new Set(keys).size !== keys.length) {
      setSaveError("Field labels must create unique keys and contain letters or numbers.");
      return;
    }

    const selectedDisplayField = labeledFields.find(
      (field) => String(field.id) === displayName,
    );
    setSaveError("");
    setSaving(true);
    try {
      await apiRequest("/metafields", {
        method: "POST",
        body: {
          name: name.trim(),
          type: typeKey,
          description: description.trim(),
          fields: definitionFields,
          options,
          displayNameField: selectedDisplayField
            ? toKey(selectedDisplayField.label)
            : null,
          filterFields: filters
            .map((id) => labeledFields.find((field) => field.id === id))
            .filter(Boolean)
            .map((field) => toKey(field.label)),
        },
      });

      navigate("/settings/metafields/manage");
    } catch (error) {
      setSaveError(error.message || "Definition save nahi ho saki.");
    } finally {
      setSaving(false);
    }
  };

  const typeKey = name
    ? name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")
    : "";

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-3 py-2.5">
        <Link
          to="/metaobjects"
          aria-label="Back"
          className="flex h-10 w-12 items-center justify-center gap-1 rounded-xl bg-white px-2.5 shadow-sm ring-1 ring-gray-200 hover:bg-gray-50"
        >
          <ChevronLeft className="h-5 w-5" />
          <Store className="h-5 w-5" />
        </Link>
        <div className="flex items-center gap-2 text-[13px] font-medium">
          <Store className="h-4 w-4 text-gray-600" />
          Metafields and metaobjects
        </div>
        <button
          type="button"
          onClick={saveDefinition}
          disabled={saving}
          className="ml-auto h-8 rounded-lg bg-gray-900 px-4 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </header>

      <main className="mx-auto max-w-140 px-4 pb-24 pt-3">
        <h1 className="mb-3 text-[18px] font-semibold tracking-tight">
          Add metaobject definition
        </h1>
        {saveError && <p className="mb-4 text-sm text-red-700">{saveError}</p>}

        {/* Name card */}
        <section className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
          <label htmlFor="name" className="mb-1.5 block text-[13px] font-semibold">
            Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Examples: Cart upsell, Fabric colors, Product bundle"
            className="h-8 w-full rounded-lg border border-gray-300 px-3 text-[13px] placeholder-gray-600 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
          />
          <p className="mt-2 text-xs text-gray-600">
            Type:{" "}
            {typeKey && <span className="font-mono text-gray-900">{typeKey}</span>}
          </p>

          {showDescription ? (
            <>
             <button
                type="button"
                onClick={() => setShowDescription(false)}
                className="mt-2 rounded-md px-1 text-[13px] font-medium hover:underline"
              >
                Hide description
              </button>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe what this metaobject is used for"
                className="mt-4 w-full rounded-lg border border-gray-300 p-3 text-[13px] focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
              />
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowDescription(true)}
              className="mt-8 rounded-md px-1 text-[13px] font-medium hover:underline"
            >
              Add description
            </button>
          )}
        </section>

        {/* Fields */}
        <h2 className="mb-2 mt-6 text-sm font-semibold">Fields</h2>
        <section className="rounded-2xl bg-white p-3 pb-3 shadow-sm ring-1 ring-gray-200">
          <div className="divide-y divide-transparent">
            {fields.map((f) => (
              <FieldRow
                key={f.id}
                field={f}
                onChange={(next) => updateField(f.id, next)}
                onRemove={() => removeField(f.id)}
              />
            ))}
          </div>
          <div className="mt-3 border-t border-gray-200 pt-3">
            <button
              type="button"
              onClick={addField}
              className="flex items-center gap-1.5 rounded-md text-[13px] font-medium hover:underline"
            >
              <PlusCircle className="h-4 w-4" />
              Add field
            </button>
          </div>
        </section>

        {/* Metaobject options */}
        <h2 className="mb-2 mt-6 flex items-center gap-2 text-sm font-semibold">
          Metaobject options
          <Info className="h-3.5 w-3.5 text-gray-600" />
        </h2>
        <section className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
          {OPTIONS.map((o, i) => (
            <div
              key={o.key}
              className={`flex items-center justify-between px-3 py-2.5 ${
                i > 0 ? "border-t border-gray-200" : ""
              }`}
            >
              <span className="text-[13px]">{o.label}</span>
              <Toggle
                label={o.label}
                checked={options[o.key]}
                onChange={(v) => setOptions((p) => ({ ...p, [o.key]: v }))}
              />
            </div>
          ))}
        </section>

        {/* Field options */}
        <h2 className="mb-2 mt-6 text-sm font-semibold">Field options</h2>
        <section className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
          <div className="flex items-center justify-between px-3 py-3">
            <span className="text-[13px]">Display name</span>
            <div className="relative">
              <div className="flex h-7 items-center gap-1.5 rounded-lg bg-gray-100 px-2.5 text-[13px] font-medium">
                <Code className="h-3.5 w-3.5" />
                {displayLabel}
                <ChevronsUpDown className="h-3.5 w-3.5 text-gray-600" />
              </div>
              <select
                aria-label="Display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                <option value="auto">Auto-generated</option>
                {labeledFields.map((f) => (
                  <option key={f.id} value={String(f.id)}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-gray-200 px-3 py-3">
            <span className="text-[13px]">
              Fields used as filters
              {filters.length > 0 && (
                <span className="ml-2 text-gray-600">({filters.length})</span>
              )}
            </span>
            <div className="relative">
              <button
                type="button"
                disabled={labeledFields.length === 0}
                onClick={() => setFilterMenu((v) => !v)}
                className="flex h-7 items-center gap-1.5 rounded-lg bg-gray-100 px-2.5 text-[13px] font-medium enabled:hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-gray-400"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add fields
              </button>
              {filterMenu && labeledFields.length > 0 && (
                <div className="absolute right-0 z-10 mt-1 w-56 rounded-xl bg-white p-2 shadow-lg ring-1 ring-gray-200">
                  {labeledFields.map((f) => (
                    <label
                      key={f.id}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[13px] hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={filters.includes(f.id)}
                        onChange={() => toggleFilter(f.id)}
                        className="h-4 w-4 rounded border-gray-400"
                      />
                      {f.label}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-xs">
          Learn more about{" "}
          <a href="#" className="underline underline-offset-2">
            metaobjects
          </a>
        </p>
      </main>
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