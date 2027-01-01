import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronsUpDown,
  FileText,
  GripVertical,
  ListTree,
  Mic,
  Minus,
  PanelRight,
  Plus,
  PlusCircle,
  Search,
  Star,
  Trash2,
} from "lucide-react";

const INITIAL_MENUS = [
  { name: "Main menu", items: "Home, All, Face, Eyes, Lips" },
  { name: "Footer menu", items: "Contact, Privacy Policy, Shipping and Returns Policy" },
  { name: "Customer account main menu", items: "Orders, Profile" },
];

const INITIAL_REDIRECTS = [
  {
    id: 1,
    from: "/s/b3b122",
    to: "https://google-pixel-7d0mrfuw.myshopify.com/?utm_campaign=b3b122&utm_source=shareable_link",
  },
  {
    id: 2,
    from: "/s/569b52",
    to: "https://google-pixel-7d0mrfuw.myshopify.com/?utm_campaign=569b52&utm_source=shareable_link",
  },
];

const ROUTES = {
  "Main menu": "/menus/main",
  "Footer menu": "/menus/footer",
  "Customer account main menu": "/menus/customer-account",
};

const slugify = (v) =>
  v
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ---------- Shared pieces ---------- */
function SidekickBar() {
  return (
    <div className="fixed bottom-2 left-1/2 w-94 max-w-[calc(100%-24px)] -translate-x-1/2">
      <div className="flex h-12.5 items-center gap-2.5 rounded-full border border-gray-200 bg-white pl-4 pr-3 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 ring-2 ring-indigo-200">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5">
            <circle cx="6.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <circle cx="13.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <line x1="9.5" y1="10" x2="10.5" y2="10" stroke="#fff" strokeWidth="1.2" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Work with Sidekick"
          className="min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-gray-400 focus:outline-none"
        />
        <button type="button" aria-label="Add" className="text-gray-600 hover:text-gray-900">
          <Plus className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Voice" className="text-gray-600 hover:text-gray-900">
          <Mic className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <span className="h-4 w-px bg-gray-200" />
        <button type="button" aria-label="Toggle panel" className="text-gray-600 hover:text-gray-900">
          <PanelRight className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}

const Checkbox = ({ checked, indeterminate = false, onChange, label }) => (
  <label className="flex cursor-pointer items-center" onClick={(e) => e.stopPropagation()}>
    <input type="checkbox" checked={checked} onChange={onChange} aria-label={label} className="peer sr-only" />
    <span
      className={`flex h-4 w-4 items-center justify-center rounded-[5px] border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
        checked || indeterminate ? "border-gray-950 bg-gray-950" : "border-gray-300 bg-white"
      }`}
    >
      {indeterminate ? (
        <Minus className="h-3 w-3 text-white" strokeWidth={3} />
      ) : (
        checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />
      )}
    </span>
  </label>
);

/* ============================================================
   Screen 1: Menus list (your original table)
   ============================================================ */
function MenusList({ menus, onCreate, onRedirects }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-[13px] text-gray-900">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <ListTree size={17} strokeWidth={2} />
          <span>Menus</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRedirects}
            className="rounded-md border border-gray-300 bg-gray-100 px-3 py-1.5 text-[13px] font-medium hover:bg-gray-200"
          >
            URL redirects
          </button>
          <button
            type="button"
            onClick={onCreate}
            className="rounded-md bg-gray-900 px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-gray-800"
          >
            Create menu
          </button>
        </div>
      </div>

      <div className="mx-5 rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-left text-gray-600">
              <th className="px-4 py-2.5 font-medium">
                <span className="inline-flex items-center gap-1">
                  Menu
                  <ChevronsUpDown size={13} />
                </span>
              </th>
              <th className="px-2 py-2.5 font-medium">Menu items</th>
            </tr>
          </thead>
          <tbody>
            {menus.map((m, i) => (
              <tr key={i} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES[m.name] ?? `/menus/${slugify(m.name)}`)}
                    className="text-blue-700 hover:underline"
                  >
                    {m.name}
                  </button>
                </td>
                <td className="px-2 py-3 text-gray-900">{m.items}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   Screen 2: Add menu  (now with "Add menu item" rows)
   ============================================================ */
const newItem = () => ({ id: Date.now() + Math.random(), label: "", link: "", editing: true });

const itemInputCls =
  "h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[12.5px] text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] placeholder:text-gray-600 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600";

function MenuItemRow({ item, onChange, onConfirm, onEdit, onDelete }) {
  /* collapsed (confirmed) row */
  if (!item.editing) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onEdit}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onEdit()}
        className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2.5 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
      >
        <GripVertical className="h-3.5 w-3.5 shrink-0 text-gray-400" strokeWidth={2} aria-hidden="true" />
        <span className="shrink-0 text-[12.5px] font-medium">{item.label}</span>
        <span className="min-w-0 flex-1 truncate text-[12.5px] text-gray-600">{item.link}</span>
        <button
          type="button"
          aria-label={`Delete ${item.label}`}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="flex h-7 w-7 items-center justify-center rounded-md text-gray-700 hover:bg-gray-100"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </div>
    );
  }

  /* editing row (matches the screenshot) */
  const canConfirm = item.label.trim() !== "";

  return (
    <div className="flex items-end gap-2 rounded-lg border border-gray-200 bg-white py-3.5 pl-3 pr-3">
      <GripVertical className="mb-2.5 mr-1 h-3.5 w-3.5 shrink-0 text-gray-400" strokeWidth={2} aria-hidden="true" />

      <div className="min-w-0 flex-1">
        <label className="mb-1.5 block text-[12.5px] font-medium">Label</label>
        <input
          autoFocus
          value={item.label}
          onChange={(e) => onChange({ label: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && canConfirm && onConfirm()}
          placeholder="e.g., About us"
          className={itemInputCls}
        />
      </div>

      <div className="min-w-0 flex-1">
        <label className="mb-1.5 block text-[12.5px] font-medium">Link</label>
        <input
          value={item.link}
          onChange={(e) => onChange({ link: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && canConfirm && onConfirm()}
          placeholder="Search or paste link"
          className={itemInputCls}
        />
      </div>

      <div className="flex items-center gap-3 pb-1">
        <button
          type="button"
          aria-label="Done"
          disabled={!canConfirm}
          onClick={onConfirm}
          className={`flex h-7 w-7 items-center justify-center rounded-md ${
            canConfirm ? "text-gray-800 hover:bg-gray-100" : "cursor-not-allowed text-gray-400"
          }`}
        >
          <Check className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label="Delete menu item"
          onClick={onDelete}
          className="flex h-7 w-7 items-center justify-center rounded-md text-gray-800 hover:bg-gray-100"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </div>
    </div>
  );
}

function AddMenu({ onBack, onSave }) {
  const [name, setName] = useState("");
  const [items, setItems] = useState([]);
  const [showUnsavedBar, setShowUnsavedBar] = useState(false);
  const handle = slugify(name);

  const addItem = () => {
    setItems((prev) => [...prev, newItem()]);
    setShowUnsavedBar(true);
  };
  const discardChanges = () => {
    setItems((prev) => prev.filter((item) => !item.editing));
    setShowUnsavedBar(false);
  };
  const updateItem = (id, patch) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const removeItem = (id) => setItems((prev) => prev.filter((it) => it.id !== id));

  const itemsSummary = items
    .filter((it) => it.label.trim())
    .map((it) => it.label.trim())
    .join(", ");

  return (
    <div className="relative min-h-screen bg-white pb-28 font-sans text-[#303030] antialiased">
      <header className="flex items-center gap-3 px-3.5 pt-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to menus"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <div className="flex items-center gap-2 text-gray-700">
          <ListTree className="h-3.75 w-3.75" strokeWidth={1.7} />
          <span className="text-[12.5px] font-medium">Menus</span>
        </div>
      </header>

      {showUnsavedBar && (
        <div className="fixed left-1/2 top-15 z-60 -translate-x-1/2">
          <div
            role="status"
            className="flex h-9 items-center rounded-full bg-[#141414] pl-3 pr-1 text-white shadow-[0_10px_32px_rgba(0,0,0,0.28)] ring-2 ring-black"
          >
            <span className="whitespace-nowrap pr-5 text-[13px] font-medium">Unsaved changes</span>
            <button
              type="button"
              onClick={discardChanges}
              className="h-7 rounded-full bg-[#303030] px-3 text-[13px] font-semibold underline transition hover:bg-[#3d3d3d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => onSave({ name: name.trim() || "Untitled menu", items: itemsSummary })}
              className="ml-px h-7 rounded-full bg-white px-3.5 text-[13px] font-semibold text-gray-900 transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
            >
              Save
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto mt-5 w-full max-w-196 px-4 lg:px-0">
        <h1 className="text-[24px] font-medium tracking-[-0.01em]">Add menu</h1>

        <div className="mt-4 rounded-[18px] border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <label htmlFor="menu-name" className="mb-1.5 block text-[12.5px] font-medium">
            Name
          </label>
          <input
            id="menu-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Sidebar menu"
            className="h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[12.5px] text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] placeholder:text-gray-600 focus:border-gray-900 focus:outline-none"
          />
          <p className="mt-3.5 pb-1 text-[12.5px] font-medium">
            Handle: <span className="font-normal">{handle}</span>
          </p>
        </div>

        <h2 className="mb-3 mt-10 text-[14px] font-medium">Menu items</h2>
        <div className="space-y-1 rounded-[18px] border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {items.map((item) => (
            <MenuItemRow
              key={item.id}
              item={item}
              onChange={(patch) => updateItem(item.id, patch)}
              onConfirm={() => updateItem(item.id, { editing: false })}
              onEdit={() => updateItem(item.id, { editing: true })}
              onDelete={() => removeItem(item.id)}
            />
          ))}

          <button
            type="button"
            onClick={addItem}
            className="flex h-11.5 w-full items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 text-left text-[12.5px] font-medium hover:bg-gray-50"
          >
            <PlusCircle className="h-4 w-4 text-blue-600" strokeWidth={1.8} />
            Add menu item
          </button>
        </div>
      </div>

      <SidekickBar />
    </div>
  );
}

/* ============================================================
   Screen 3: URL redirects
   ============================================================ */
const HeaderPill = ({ children }) => (
  <button
    type="button"
    className="h-7.5 rounded-full border border-gray-200 bg-white px-3 text-[12.5px] font-medium text-gray-950 shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
  >
    {children}
  </button>
);

function UrlRedirects({ onBack }) {
  const [rows, setRows] = useState(INITIAL_REDIRECTS);
  const [filter, setFilter] = useState("");
  const [sortDir, setSortDir] = useState(null); // null | "asc" | "desc"
  const [selected, setSelected] = useState(() => new Set());
  const [editingId, setEditingId] = useState(null);

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    let list = rows.filter((r) => !q || r.from.toLowerCase().includes(q) || r.to.toLowerCase().includes(q));
    if (sortDir) {
      list = [...list].sort((a, b) => (sortDir === "asc" ? 1 : -1) * a.from.localeCompare(b.from));
    }
    return list;
  }, [rows, filter, sortDir]);

  const selectedCount = rows.filter((r) => selected.has(r.id)).length;
  const allSelected = visible.length > 0 && visible.every((r) => selected.has(r.id));
  const someSelected = selectedCount > 0 && !allSelected;

  const toggleAll = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) visible.forEach((r) => next.delete(r.id));
      else visible.forEach((r) => next.add(r.id));
      return next;
    });

  const toggleOne = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const cycleSort = () => setSortDir((d) => (d === null ? "asc" : d === "asc" ? "desc" : null));

  const deleteSelected = () => {
    setRows((prev) => prev.filter((r) => !selected.has(r.id)));
    setSelected(new Set());
  };

  /* ----- detail screen ----- */
  const editing = rows.find((r) => r.id === editingId);
  if (editing) {
    return (
      <RedirectDetail
        redirect={editing}
        onBack={() => setEditingId(null)}
        onSave={(from, to) => {
          setRows((prev) => prev.map((r) => (r.id === editing.id ? { ...r, from, to } : r)));
          setEditingId(null);
        }}
        onDelete={() => {
          setRows((prev) => prev.filter((r) => r.id !== editing.id));
          setSelected((prev) => {
            const next = new Set(prev);
            next.delete(editing.id);
            return next;
          });
          setEditingId(null);
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-white font-sans text-[#303030] antialiased">
      {/* top bar */}
      <header className="flex items-center justify-between px-4 pt-3">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to menus"
            className="flex h-8 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
            <ListTree className="h-4 w-4" strokeWidth={1.7} />
          </button>
          <div className="flex items-center gap-2.5 text-gray-800">
            <FileText className="h-4 w-4" strokeWidth={1.7} />
            <span className="text-[12.5px] font-medium">URL redirects</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <HeaderPill>Export</HeaderPill>
          <HeaderPill>Import</HeaderPill>
          <button
            type="button"
            className="h-7.5 rounded-full bg-[#1a1a1a] px-3 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-[#303030]"
          >
            Create URL redirect
          </button>
        </div>
      </header>

      {/* card */}
      <div className="mx-4 mt-6 overflow-hidden rounded-[22px] border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        {/* tabs */}
        <div className="flex border-b border-gray-200 px-3">
          <button
            type="button"
            className="relative px-4 py-4 text-[12.5px] font-semibold text-gray-950 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-gray-950"
          >
            All
          </button>
        </div>

        {/* filter row */}
        <div className="flex items-center gap-2 px-4 py-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter items"
              aria-label="Filter items"
              className="h-8 w-full rounded-full border border-gray-300 bg-white pl-10 pr-3 text-[12.5px] shadow-[0_1px_0_rgba(0,0,0,0.04)] placeholder:text-gray-600 focus:border-gray-900 focus:outline-none"
            />
          </div>
          <button type="button" className="h-8 rounded-full bg-gray-200 px-3 text-[12.5px] font-medium hover:bg-gray-300">
            More filters
          </button>
          <button
            type="button"
            disabled
            className="flex h-8 cursor-not-allowed items-center gap-1.5 rounded-full bg-gray-100 px-3 text-[12.5px] font-medium text-gray-400"
          >
            <Star className="h-3.5 w-3.5 fill-current" strokeWidth={1.5} />
            Saved
          </button>
          <button
            type="button"
            onClick={cycleSort}
            aria-label="Sort"
            className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium hover:bg-gray-300 ${
              sortDir ? "bg-gray-300" : "bg-gray-200"
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={2} />
            Sort
          </button>
        </div>

        {/* bulk-selection bar (replaces the column header while rows are selected) */}
        {selectedCount > 0 && (
          <div className="flex items-center justify-between bg-white py-2.5 pl-3.5 pr-2.5 text-[12.5px]">
            <div className="flex items-center gap-3">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onChange={toggleAll}
                label="Select all"
              />
              <span>{selectedCount} selected</span>
            </div>
            <button
              type="button"
              onClick={deleteSelected}
              className="h-6.5 rounded-full bg-gray-200 px-2.5 text-[12px] font-medium hover:bg-gray-300"
            >
              Delete selected redirects
            </button>
          </div>
        )}

        {/* table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[12.5px]">
            {selectedCount === 0 && (
              <thead>
                <tr className="bg-[#f7f7f7] text-left text-gray-700">
                  <th className="w-9.5 py-3 pl-3.5 pr-0 font-normal">
                    <Checkbox checked={allSelected} onChange={toggleAll} label="Select all" />
                  </th>
                  <th className="w-50.5 py-3 pl-4 font-normal">Redirect from</th>
                  <th className="py-3 font-normal">Redirect to</th>
                </tr>
              </thead>
            )}
            <tbody>
              {visible.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setEditingId(r.id)}
                  className={`cursor-pointer border-t border-gray-200 ${
                    selected.has(r.id) ? "bg-[#f1f1f1]" : "hover:bg-gray-50"
                  }`}
                >
                  <td className="w-9.5 py-2.5 pl-3.5 pr-0">
                    <Checkbox checked={selected.has(r.id)} onChange={() => toggleOne(r.id)} label={`Select ${r.from}`} />
                  </td>
                  <td className="w-50.5 py-2.5 pl-4">{r.from}</td>
                  <td className="py-2.5">{r.to}</td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr className="border-t border-gray-200">
                  <td colSpan={3} className="py-8 text-center text-gray-600">
                    No URL redirects found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-7 text-center text-[12.5px] text-gray-950">
        Learn more about{" "}
        <a href="#" className="underline">
          URL redirects
        </a>
      </p>

      <SidekickBar />
    </div>
  );
}

/* ============================================================
   Screen 4: URL redirect (edit one)
   ============================================================ */
function RedirectDetail({ redirect, onBack, onSave, onDelete }) {
  const [from, setFrom] = useState(redirect.from);
  const [to, setTo] = useState(redirect.to);

  const dirty = from !== redirect.from || to !== redirect.to;
  const canSave = dirty && from.trim() !== "" && to.trim() !== "";

  const fieldCls =
    "h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[12.5px] text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none";

  return (
    <div className="relative min-h-screen bg-white pb-28 font-sans text-[#303030] antialiased">
      <header className="px-4 pt-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to URL redirects"
          className="flex h-8 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
          <FileText className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </header>

      <div className="mx-auto mt-7 w-full max-w-241.5 px-4 lg:px-0">
        <h1 className="text-[24px] font-medium tracking-[-0.01em]">URL redirect</h1>

        {/* redirect from */}
        <section className="mt-6 grid gap-4 pb-7 lg:grid-cols-[300px_634px] lg:justify-between">
          <div>
            <h2 className="mt-4 text-[14px] font-medium">Redirect from</h2>
            <p className="mt-3 text-[12.5px] leading-5 text-gray-600">
              The original URL that you'd like to forward visitors from. Usually, this is an old page the visitors can
              no longer access because the content was moved to a different URL or deleted.
            </p>
          </div>
          <div className="self-start rounded-[18px] border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <label htmlFor="redirect-from" className="mb-1.5 block text-[12.5px] font-medium">
              Redirect from
            </label>
            <input id="redirect-from" value={from} onChange={(e) => setFrom(e.target.value)} className={fieldCls} />
          </div>
        </section>

        <hr className="border-gray-200" />

        {/* redirect to */}
        <section className="grid gap-4 pt-4 lg:grid-cols-[300px_634px] lg:justify-between">
          <div>
            <h2 className="mt-4 text-[14px] font-medium">Redirect to</h2>
            <p className="mt-3 text-[12.5px] leading-5 text-gray-600">
              The new URL that visitors should be forwarded to. If you want to redirect to your store's homepage, enter /
              (a forward slash).
            </p>
          </div>
          <div className="self-start rounded-[18px] border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <label htmlFor="redirect-to" className="mb-1.5 block text-[12.5px] font-medium">
              Redirect to
            </label>
            <input id="redirect-to" value={to} onChange={(e) => setTo(e.target.value)} className={fieldCls} />
          </div>
        </section>

        {/* actions */}
        <div className="mt-8 flex justify-end gap-2">
          <button
            type="button"
            onClick={onDelete}
            className="rounded-full bg-[#e22c1f] px-3.5 py-1.5 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] hover:bg-[#c92519]"
          >
            Delete redirect
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={() => onSave(from.trim(), to.trim())}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
              canSave ? "bg-[#1a1a1a] text-white hover:bg-[#303030]" : "cursor-not-allowed bg-gray-200 text-gray-400"
            }`}
          >
            Save redirect
          </button>
        </div>

        <p className="mt-9 text-center text-[12.5px] text-gray-950">
          Learn more about{" "}
          <a href="#" className="underline">
            creating a URL redirect
          </a>
        </p>
      </div>

      <SidekickBar />
    </div>
  );
}

/* ============================================================
   Root
   ============================================================ */
export default function MenusTable() {
  const [view, setView] = useState("list"); // "list" | "create" | "redirects"
  const [menus, setMenus] = useState(INITIAL_MENUS);

  if (view === "create") {
    return (
      <AddMenu
        onBack={() => setView("list")}
        onSave={(menu) => {
          setMenus((prev) => [...prev, menu]);
          setView("list");
        }}
      />
    );
  }

  if (view === "redirects") return <UrlRedirects onBack={() => setView("list")} />;

  return <MenusList menus={menus} onCreate={() => setView("create")} onRedirects={() => setView("redirects")} />;
}