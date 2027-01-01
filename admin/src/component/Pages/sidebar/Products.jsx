import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProducts,
  fetchProductsPage,
  deleteProduct,
  subscribeToProducts,
  importProducts,
} from "../../../lib/productsStore";
import {
  Tag, ChevronsUpDown, Search, Image as ImageIcon, Columns3, Archive, EyeOff,
  Trash2, Tags, GripVertical, Eye, ArrowUpDown, FolderPlus, FolderMinus, Mail, MoreHorizontal, Star, Package,
  ChevronLeft, ChevronRight, X,
} from "lucide-react";

// "..." (More actions) menu
const PAGE_ACTIONS = [
  { label: "Create email campaign", Icon: Mail, color: "bg-purple-500" },
  { label: "View reviews", Icon: Star, color: "bg-teal-600" },
  { label: "Create Bundle", Icon: Package, color: "bg-sky-400" },
];

// Selected products wala menu (har array aik group hai)
const BULK_GROUPS = [
  [["Archive products", Archive], ["Unlist products", EyeOff], ["Delete products", Trash2]],
  [["Include in sales channels"], ["Exclude from sales channels"]],
  [["Include in catalogs"], ["Exclude from catalogs"]],
  [["Add tags", Tags], ["Remove tags", Tags]],
  [["Add to collection(s)", FolderPlus], ["Remove from collection(s)", FolderMinus]],
];

const grayButton = "cursor-pointer bg-[#e3e3e2] text-gray-900 font-medium px-3.5 py-2 rounded-lg hover:bg-gray-300 transition-colors";
const smallButton = "cursor-pointer bg-[#e3e3e2] text-gray-900 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-300 transition-colors";
const menuItem = "cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900";
const grid = "grid gap-x-2 items-center px-4 py-2.5";

// [key, label, shuru mein visible]
const COLUMNS = [
  ["status", "Status", true],
  ["inventory", "Inventory", true],
  ["category", "Category", true],
  ["channels", "Channels", true],
  ["type", "Product type", true],
  ["vendor", "Vendor", true],
  ["price", "Price", false],
  ["sku", "SKU", false],
  ["cost", "Cost per item", false],
  ["createdAt", "Created", false],
  ["updatedAt", "Updated", false],
].map(([key, label, visible]) => ({ key, label, visible }));

// [value, label, asc label, desc label]
const SORTS = [
  ["name", "Product title", "A–Z", "Z–A"],
  ["inventory", "Inventory", "Lowest first", "Highest first"],
  ["type", "Product type", "A–Z", "Z–A"],
  ["vendor", "Vendor", "A–Z", "Z–A"],
  ["createdAt", "Created", "Oldest first", "Newest first"],
  ["updatedAt", "Updated", "Oldest first", "Newest first"],
  ["publishingError", "Publishing error", "Oldest first", "Newest first"],
];

const PAGE_SIZE = 50;

/* ---------- Import / Export ---------- */
// [name, logo letter, color]
const PLATFORMS = [
  ["Etsy", "E", "#f1641e"], ["TikTok", "T", "#111"], ["Square", "S", "#111"], ["Amazon", "a", "#111"],
  ["eBay", "e", "#e53238"], ["Wix", "W", "#111"], ["Squarespace", "S", "#111"], ["GoDaddy", "G", "#00a4a6"],
  ["WooCommerce", "W", "#7f54b3"], ["WordPress", "W", "#21759b"], ["Walmart", "✳", "#f5a623"], ["Big Cartel", "B", "#111"],
  ["BigCommerce", "B", "#111"], ["Lightspeed", "L", "#e4434b"], ["Magento", "M", "#f26322"], ["OpenCart", "O", "#23a8e0"],
];

const EXPORT_KEYS = ["name", "status", "inventory", "category", "type", "vendor", "price", "sku", "cost"];

function downloadCsv(rows, filename, excel) {
  const quote = (v) => {
    let s = String(v ?? "");
    if (typeof v === "string" && /^[=+\-@]/.test(s)) s = `'${s}`; // Excel formula se bachao
    return `"${s.replace(/"/g, '""')}"`;
  };
  const text = (excel ? "\uFEFF" : "") + rows.map((r) => r.map(quote).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-155 flex-col rounded-2xl bg-white p-5 text-sm text-gray-800 shadow-2xl"
      >
        <div className="mb-4 flex shrink-0 items-center justify-between">
          <h2 className="text-base font-semibold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="cursor-pointer rounded-lg p-1.5 hover:bg-gray-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ImportModal({ onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleImport = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const data = await importProducts(file);
      setResult(data);
      onImported?.();
    } catch (err) {
      setError(err.message || "Import nahi ho saka");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Import products" onClose={onClose}>
      <div className="min-h-0 overflow-y-auto">
        <h3 className="font-semibold">Bulk import via CSV</h3>
        <p className="mb-2 text-gray-600">
          Import a CSV file that's already formatted to fit the template.{" "}
          <button type="button" className="cursor-pointer underline" onClick={() => downloadCsv([EXPORT_KEYS], "sample.csv", true)}>
            Download sample CSV
          </button>
        </p>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-gray-400 py-8">
          <span className="rounded-lg bg-gray-200 px-3 py-1.5 font-medium">Add files</span>
          <span className="text-gray-500">{file ? file.name : "Accepts .csv, .txt, and .xls"}</span>
          <input type="file" accept=".csv,.txt" className="sr-only" onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-red-700">{error}</p>}
        {result && (
          <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-green-700">
            {result.message}{result.skipped ? `, ${result.skipped} invalid row(s) skipped` : ""}
          </p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={smallButton}>Cancel</button>
          <button
            type="button"
            disabled={!file || busy}
            onClick={handleImport}
            className="cursor-pointer rounded-lg bg-[#2c2c2c] px-3 py-1.5 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Importing..." : "Import products"}
          </button>
        </div>

        <div className="my-4 flex items-center gap-3 text-gray-500">
          <span className="h-px flex-1 bg-gray-200" /> or <span className="h-px flex-1 bg-gray-200" />
        </div>

        <h3 className="font-semibold">Import from your platform</h3>
        <p className="mb-3 text-gray-600">Import a copy of your data from another platform using one of our recommended apps.</p>
        <div className="grid grid-cols-2 gap-2">
          {PLATFORMS.map(([name, letter, color]) => (
            <button key={name} type="button" className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 px-6 py-5 text-base hover:bg-gray-50">
              <span className="w-6 text-xl font-bold" style={{ color }}>{letter}</span>
              {name}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

function Radio({ name, label, checked, disabled, onChange }) {
  return (
    <label className={`flex items-center gap-2 py-1 ${disabled ? "text-gray-400" : "cursor-pointer"}`}>
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onChange} className="h-4 w-4 accent-gray-900" />
      {label}
    </label>
  );
}

function ExportModal({ onClose, onExport, selectedCount, matching }) {
  const [scope, setScope] = useState("page");
  const [format, setFormat] = useState("excel");
  const [busy, setBusy] = useState(false);
  const scopes = [
    ["page", "Current page", false],
    ["all", "All products", false],
    ["selected", `Selected: ${selectedCount} products`, !selectedCount],
    ["matching", "Products matching your search", !matching],
  ];

  return (
    <Modal title="Export products" onClose={onClose}>
      <p className="mb-4">
        This CSV file can update all product information. To update just inventory quantities use the{" "}
        <span className="text-blue-600">CSV file for inventory</span>.
      </p>
      <div className="font-medium">Export</div>
      {scopes.map(([value, label, disabled]) => (
        <Radio key={value} name="scope" label={label} disabled={disabled} checked={scope === value} onChange={() => setScope(value)} />
      ))}
      <div className="mt-3 font-medium">Export as</div>
      <Radio name="format" label="CSV for Excel, Numbers, or other spreadsheet programs" checked={format === "excel"} onChange={() => setFormat("excel")} />
      <Radio name="format" label="Plain CSV file" checked={format === "plain"} onChange={() => setFormat("plain")} />

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className={smallButton}>Cancel</button>
        <button
          type="button"
          disabled={busy}
          className="cursor-pointer rounded-lg bg-gray-900 px-3 py-1.5 font-medium text-white disabled:opacity-50"
          onClick={async () => { setBusy(true); await onExport(scope, format === "excel"); onClose(); }}
        >
          {busy ? "Exporting..." : "Export products"}
        </button>
      </div>
    </Modal>
  );
}

function SortMenu({ sortBy, sortOrder, onSortBy, onSortOrder }) {
  const [open, setOpen] = useState(false);
  const current = SORTS.find(([value]) => value === sortBy);

  const option = (key, label, active, onClick) => (
    <button
      key={key}
      type="button"
      onClick={() => { onClick(); setOpen(false); }}
      className={`cursor-pointer flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-gray-100 ${active ? "font-semibold" : ""}`}
    >
      <span className="w-4">{active ? "✓" : ""}</span>
      {label}
    </button>
  );

  return (
    <div className="relative flex items-center gap-2">
      <ArrowUpDown className="w-4 h-4" />
      <span className="flex-1">Sort by</span>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex cursor-pointer items-center gap-1">
        {current[1]} <ChevronsUpDown className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-1 w-48 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
          {SORTS.map(([value, label]) => option(value, label, value === sortBy, () => onSortBy(value)))}
          <div className="my-1 border-t border-gray-100" />
          {option("asc", current[2], sortOrder === "asc", () => onSortOrder("asc"))}
          {option("desc", current[3], sortOrder === "desc", () => onSortOrder("desc"))}
        </div>
      )}
    </div>
  );
}

function renderCell(key, p) {
  if (key === "status") {
    const color =
      p.status === "Active" ? "bg-[#c8f4d0] text-[#0a5c2a]"
      : p.status === "Draft" ? "bg-gray-200 text-gray-700"
      : "bg-[#f4e3c8] text-[#7a5a0a]";
    return <span className={`inline-flex rounded-full font-medium px-2.5 py-1 ${color}`}>{p.status}</span>;
  }
  if (key === "inventory") return <span className="text-[#c0392b] font-medium">{p.inventory}</span>;
  if (key === "category") return p.category || "Uncategorized";
  if (key === "createdAt" || key === "updatedAt")
    return p[key] ? new Date(p[key]).toLocaleDateString() : "—";
  return p[key] ?? "—";
}

export default function ProductsPagePreview() {
  const navigate = useNavigate();
  const [products, setProducts] = useState(() => getProducts());
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [actionsOpen, setActionsOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [selectedMenuOpen, setSelectedMenuOpen] = useState(false);
  const [showAllSelected, setShowAllSelected] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refreshIndex, setRefreshIndex] = useState(0);

  const [columnsOpen, setColumnsOpen] = useState(false);
  const [columns, setColumns] = useState(COLUMNS);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [hideArchived, setHideArchived] = useState(false);
  const [dragKey, setDragKey] = useState(null);
  const [modal, setModal] = useState(null); // "import" | "export"

  const columnsRef = useRef(null);
  const actionsRef = useRef(null);
  const moreMenuRef = useRef(null);
  const selectedMenuRef = useRef(null);
  const filterRef = useRef(null);

  useEffect(() => {
    return subscribeToProducts((next) => setProducts(next));
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (columnsRef.current && !columnsRef.current.contains(e.target)) setColumnsOpen(false);
      if (actionsRef.current && !actionsRef.current.contains(e.target)) setActionsOpen(false);
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) setMoreMenuOpen(false);
      if (selectedMenuRef.current && !selectedMenuRef.current.contains(e.target)) setSelectedMenuOpen(false);
      if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setLoadError("");
      try {
        const result = await fetchProductsPage({
          page,
          limit: PAGE_SIZE,
          search: searchQuery.trim() || undefined,
          status: statusFilter === "All" ? undefined : statusFilter,
          hideArchived: hideArchived && statusFilter !== "Archived" ? true : undefined,
          sortBy,
          sortOrder,
        }, { signal: controller.signal });
        if (active) {
          setTotal(result.total);
          setTotalPages(result.pages);
          if (page > Math.max(1, result.pages)) setPage(Math.max(1, result.pages));
        }
      } catch (err) {
        if (active) setLoadError(err.message || "Products load nahi ho sake");
      } finally {
        if (active) setLoading(false);
      }
    }, searchQuery.trim() ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, statusFilter, hideArchived, sortBy, sortOrder, page, refreshIndex]);

  const filteredProducts = products;

  const visibleColumns = columns.filter((c) => c.visible);
  const gridStyle = {
    gridTemplateColumns: `40px minmax(0,1.6fr) repeat(${visibleColumns.length}, minmax(0,1fr))`,
  };

  const toggleColumn = (key) =>
    setColumns((list) => list.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)));

  const moveColumn = (targetKey) => {
    if (!dragKey || dragKey === targetKey) return;
    setColumns((list) => {
      const next = [...list];
      const from = next.findIndex((c) => c.key === dragKey);
      const to = next.findIndex((c) => c.key === targetKey);
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  };

  const allSelected =
    filteredProducts.length > 0 && filteredProducts.every((p) => selectedIds.has(p.id));
  const someSelected = selectedIds.size > 0;

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (allSelected) filteredProducts.forEach((product) => next.delete(product.id));
      else filteredProducts.forEach((product) => next.add(product.id));
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    setMoreMenuOpen(false);
    setSelectedMenuOpen(false);
  };

  const handleDelete = async () => {
    if (selectedIds.size === 0) return;
    try {
      await Promise.all(Array.from(selectedIds).map((id) => deleteProduct(id)));
    } catch (err) {
      setLoadError(err.message || "Delete nahi ho saka");
    } finally {
      setRefreshIndex((value) => value + 1);
      clearSelection();
    }
  };

  const exportProducts = async (scope, excel) => {
    let list = scope === "selected" ? products.filter((p) => selectedIds.has(p.id)) : products;
    const fetchAll = scope === "all" || scope === "matching";
    try {
      if (fetchAll) {
        list = [];
        const filters = scope === "matching"
          ? {
              search: searchQuery.trim() || undefined,
              status: statusFilter === "All" ? undefined : statusFilter,
              hideArchived: hideArchived && statusFilter !== "Archived" ? true : undefined,
            }
          : {};
        let pages = 1;
        for (let n = 1; n <= pages; n++) {
          const result = await fetchProductsPage({ ...filters, page: n, limit: PAGE_SIZE, sortBy, sortOrder });
          pages = result.pages;
          list.push(...(result.products ?? getProducts()));
        }
      }
      downloadCsv([EXPORT_KEYS, ...list.map((p) => EXPORT_KEYS.map((k) => p[k]))], "products.csv", excel);
    } catch (err) {
      setLoadError(err.message || "Export nahi ho saka");
    } finally {
      if (fetchAll) setRefreshIndex((v) => v + 1); // current page wapas load
    }
  };

  const openProduct = (product) => navigate("/products/add", { state: { product } });
  const changeStatusFilter = (status) => {
    setStatusFilter(status);
    setPage(1);
    setSelectedIds(new Set());
    setFilterOpen(false);
    if (status === "Archived") setHideArchived(false);
  };

  const selectAllBox = (
    <input
      type="checkbox"
      checked={allSelected}
      ref={(el) => {
        if (el) el.indeterminate = !allSelected && someSelected;
      }}
      onChange={toggleSelectAll}
      className="w-4 h-4 rounded border-gray-300"
    />
  );

  return (
    <div className="min-h-screen bg-[#f1f1f0] p-8 text-base">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Tag className="w-4.5 h-4.5 text-gray-900" strokeWidth={1.75} />
          <h1 className="text-[19px] font-semibold text-gray-900">Products</h1>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className={grayButton} onClick={() => setModal("export")}>Export</button>
          <button type="button" className={grayButton} onClick={() => setModal("import")}>Import</button>

          <div className="relative" ref={actionsRef}>
            <button
              type="button"
              aria-label="More actions"
              aria-expanded={actionsOpen}
              onClick={() => setActionsOpen((v) => !v)}
              className={`${grayButton} flex items-center py-2.5`}
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {actionsOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-xl border border-gray-200 shadow-lg p-1.5 z-30">
                {PAGE_ACTIONS.map(({ label, Icon, color }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActionsOpen(false)}
                    className="cursor-pointer w-full flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-gray-900 hover:bg-gray-100"
                  >
                    <span className={`flex w-6 h-6 items-center justify-center rounded-md text-white ${color}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/products/add")}
            className="cursor-pointer bg-gray-900 text-white font-medium px-3.5 py-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            Add product
          </button>
        </div>
      </div>

      {loadError && (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
          {loadError}
        </div>
      )}

      {/* overflow-hidden hata diya taake dropdown menus kat na jayein */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        {someSelected ? (
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-200">
            {selectAllBox}

            <div className="relative" ref={selectedMenuRef}>
              <button
                onClick={() => setSelectedMenuOpen((v) => !v)}
                className="cursor-pointer flex items-center gap-1 font-medium text-gray-900"
              >
                <span>{selectedIds.size} selected</span>
                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-500" />
              </button>
              {selectedMenuOpen && (
                <div className="absolute left-0 top-full mt-1 w-44 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-20">
                  <button
                    onClick={() => { toggleSelectAll(); setSelectedMenuOpen(false); }}
                    className={menuItem}
                  >
                    {allSelected ? "Deselect all" : `Select all ${filteredProducts.length}`}
                  </button>
                  <button onClick={clearSelection} className={menuItem}>Clear selection</button>
                </div>
              )}
            </div>

            <button className={smallButton}>Bulk edit</button>
            <button onClick={clearSelection} className={smallButton}>Set as draft</button>

            <div className="relative" ref={moreMenuRef}>
              <button
                onClick={() => setMoreMenuOpen((v) => !v)}
                className="cursor-pointer flex items-center justify-center w-7 h-7 rounded-md hover:bg-gray-100 text-gray-700"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {moreMenuOpen && (
                <div className="absolute left-0 top-full mt-1 w-64 bg-white rounded-lg border border-gray-200 shadow-lg py-1.5 z-20">
                  {BULK_GROUPS.map((group, i) => (
                    <div key={i} className="border-b border-gray-100 py-1">
                      {group.map(([label, Icon]) => (
                        <button
                          key={label}
                          onClick={label === "Delete products" ? handleDelete : undefined}
                          className={`${menuItem} ${label === "Delete products" ? "text-red-600! hover:bg-red-50!" : ""}`}
                        >
                          {Icon && <Icon className="w-4 h-4" />}
                          {label}
                        </button>
                      ))}
                    </div>
                  ))}
                  <div className="px-3 py-1 text-gray-400 font-medium">Apps</div>
                  <button className={menuItem}>
                    <Mail className="w-4 h-4 text-gray-500" />
                    Create email campaign
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1" />

            <label className="flex items-center gap-2 cursor-pointer select-none text-gray-700">
              <span>Show all selected</span>
              <span
                onClick={() => setShowAllSelected((v) => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${showAllSelected ? "bg-gray-900" : "bg-gray-300"}`}
              >
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${showAllSelected ? "translate-x-4.5" : "translate-x-1"}`} />
              </span>
            </label>
          </div>
        ) : (
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-200">
            <div className="relative" ref={filterRef}>
              <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((v) => !v)} className="cursor-pointer flex items-center gap-1 font-medium text-gray-900">
                <span>{statusFilter}</span>
                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-500" />
              </button>
              {filterOpen && (
                <div className="absolute left-0 top-full z-30 mt-2 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                  {["All", "Active", "Draft", "Archived"].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => changeStatusFilter(status)}
                      className={`w-full px-3 py-1.5 text-left hover:bg-gray-50 ${statusFilter === status ? "font-medium text-gray-900" : "text-gray-700"}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div
              onClick={() => setSearchOpen(true)}
              className="flex flex-1 items-center gap-2 text-gray-400 cursor-text"
            >
              <Search className="w-4 h-4" />
              {searchOpen ? (
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                    setSelectedIds(new Set());
                  }}
                  placeholder="Search products"
                  className="w-full border-none bg-transparent text-base text-gray-700 outline-none placeholder:text-gray-400"
                />
              ) : (
                <span>Search and filter</span>
              )}
            </div>
            <div className="relative" ref={columnsRef}>
              <button
                type="button"
                aria-label="Columns"
                aria-expanded={columnsOpen}
                onClick={() => setColumnsOpen((v) => !v)}
                className={`cursor-pointer flex items-center justify-center w-7 h-7 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-100 ${columnsOpen ? "bg-gray-100" : ""}`}
              >
                <Columns3 className="w-4 h-4" />
              </button>

              {columnsOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl border border-gray-200 shadow-lg z-30 text-gray-900">
                  <div className="p-3 space-y-2 border-b border-gray-100">
                    <SortMenu
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSortBy={(value) => { setSortBy(value); setPage(1); }}
                      onSortOrder={(value) => { setSortOrder(value); setPage(1); }}
                    />
                    <div className="flex items-center gap-2">
                      <Archive className="w-4 h-4" />
                      <span className="flex-1">Hide archived</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={hideArchived}
                        aria-label="Hide archived"
                        onClick={() => { setHideArchived((v) => !v); setPage(1); setSelectedIds(new Set()); }}
                        className={`cursor-pointer h-5 w-9 rounded-full p-0.5 transition-colors ${hideArchived ? "bg-gray-900" : "bg-gray-300"}`}
                      >
                        <span className={`block h-4 w-4 rounded-full bg-white transition-transform ${hideArchived ? "translate-x-4" : ""}`} />
                      </button>
                    </div>
                  </div>

                  <div className="p-2">
                    <div className="px-1 py-1 text-gray-500">Columns</div>
                    {columns.map((c) => (
                      <div
                        key={c.key}
                        draggable
                        onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.key); setDragKey(c.key); }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); moveColumn(c.key); }}
                        onDragEnd={() => setDragKey(null)}
                        className={`flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-gray-50 cursor-grab ${c.visible ? "" : "text-gray-400"}`}
                      >
                        <GripVertical className="w-4 h-4" />
                        <span className="flex-1">{c.label}</span>
                        <button type="button" aria-label={`${c.visible ? "Hide" : "Show"} ${c.label}`} onClick={() => toggleColumn(c.key)} className="cursor-pointer">
                          {c.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div style={gridStyle} className={`${grid} bg-[#fafafa] border-b border-gray-200 text-gray-500 font-medium`}>
          {selectAllBox}
          <span>Product</span>
          {visibleColumns.map((c) => (
            <span key={c.key}>{c.label}</span>
          ))}
        </div>

        {loading ? (
          <div className="px-4 py-10 text-center text-gray-400">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-4 py-10 text-center text-gray-400">
            {searchQuery || statusFilter !== "All" || hideArchived
              ? "No products match these filters."
              : "No products available."}
          </div>
        ) : (
          filteredProducts.map((p) => (
            <div
              key={p.id}
              style={gridStyle}
              onClick={(e) => {
                if (!e.target.closest("input")) openProduct(p);
              }}
              className={`${grid} border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer ${selectedIds.has(p.id) ? "bg-gray-50" : ""}`}
            >
              <input
                type="checkbox"
                checked={selectedIds.has(p.id)}
                onChange={() => toggleSelectOne(p.id)}
                className="w-4 h-4 rounded border-gray-300"
              />

              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-md border border-gray-200 bg-[#fafafa] flex items-center justify-center shrink-0 overflow-hidden">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <span className="text-gray-900 font-medium hover:underline">{p.name}</span>
              </div>

              {visibleColumns.map((c) => (
                <div key={c.key} className="min-w-0 text-gray-900">{renderCell(c.key, p)}</div>
              ))}
            </div>
          ))
        )}

        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2 text-sm text-gray-600">
          <span>
            {total === 0 ? "0" : `${(page - 1) * PAGE_SIZE + 1}-${Math.min(page * PAGE_SIZE, total)}`} of {total}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous products page"
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="rounded-md p-1.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next products page"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              className="rounded-md p-1.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="text-center mt-5">
        <button className="cursor-pointer font-semibold text-gray-900 hover:underline">
          Learn more about products
        </button>
      </div>

      {modal === "import" && (
        <ImportModal
          onClose={() => setModal(null)}
          onImported={() => setRefreshIndex((value) => value + 1)}
        />
      )}
      {modal === "export" && (
        <ExportModal
          onClose={() => setModal(null)}
          onExport={exportProducts}
          selectedCount={selectedIds.size}
          matching={Boolean(searchQuery.trim()) || statusFilter !== "All"}
        />
      )}
    </div>
  );
}