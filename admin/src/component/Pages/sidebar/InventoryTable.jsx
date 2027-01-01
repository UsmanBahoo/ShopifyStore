import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../../../lib/api";

const Icon = ({ d, className = "h-4 w-4" }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const SEARCH = "M9 15A6 6 0 109 3a6 6 0 000 12zM14 14l3.5 3.5";
const UPDOWN = "M7 8l3-3 3 3M7 12l3 3 3-3";
const COLUMNS = "M3 4h14v12H3zM8 4v12M13 4v12";
const EYE = "M1.5 10S5 4.5 10 4.5 18.5 10 18.5 10 15 15.5 10 15.5 1.5 10 1.5 10zM10 12.2a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4z";
const EYE_OFF = `${EYE}M3 3l14 14`;
const SORT_ICON = "M6 4v12M3 13l3 3 3-3M14 16V4M11 7l3-3 3 3";
const CHECK = "M4 10.5l4 4 8-9";

const pill = "rounded-full bg-white px-3.5 py-1.5 text-sm font-medium shadow-sm ring-1 ring-gray-200 hover:bg-gray-50 disabled:opacity-50";

// Column definitions (order here = default order)
const COLUMN_LABELS = {
  sku: "SKU",
  unavailable: "Unavailable",
  committed: "Committed",
  available: "Available",
  onHand: "On hand",
  incoming: "Incoming",
  binName: "Bin name",
};
const DEFAULT_ORDER = ["sku", "unavailable", "committed", "available", "onHand", "incoming", "binName"];
const DEFAULT_HIDDEN = ["binName"];
const LEFT_ALIGNED = new Set(["sku", "binName"]);

const SORT_OPTIONS = [
  ["title", "Product"],
  ["sku", "SKU"],
  ["onHand", "On hand"],
  ["available", "Available"],
  ["committed", "Committed"],
  ["incoming", "Incoming"],
  ["unavailable", "Unavailable"],
  ["binName", "Bin name"],
];

const getOnHand = (row) =>
  (Number(row.quantity) || 0) + (Number(row.unavailable) || 0) + (Number(row.committed) || 0);

const getSortValue = (row, key) => {
  switch (key) {
    case "title": return String(row.title ?? "");
    case "sku": return String(row.sku ?? "");
    case "binName": return String(row.binName ?? "");
    case "onHand": return getOnHand(row);
    case "available": return Number(row.quantity) || 0;
    case "committed": return Number(row.committed) || 0;
    case "incoming": return Number(row.incoming) || 0;
    case "unavailable": return Number(row.unavailable) || 0;
    default: return String(row.title ?? "");
  }
};

const Checkbox = ({ checked, onChange, label, indeterminate = false }) => (
  <input
    type="checkbox"
    aria-label={label}
    ref={(el) => { if (el) el.indeterminate = indeterminate; }}
    checked={checked}
    onChange={onChange}
    className="h-4 w-4 rounded border-gray-400 accent-black"
  />
);

function Thumb({ row }) {
  const src = row.image || row.imageUrl;
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white p-0.5">
      {src ? (
        <img src={src} alt={row.title || ""} className="h-full w-full object-contain" />
      ) : (
        <Icon d="M4 14l4-4 3 3 2-2 3 3M4 4h12v12H4z" className="h-5 w-5 text-gray-400" />
      )}
    </div>
  );
}

export default function InventoryTable() {
  const [inventory, setInventory] = useState([]);
  const [location, setLocation] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [ascending, setAscending] = useState(true);
  const [selected, setSelected] = useState(() => new Set());
  const importRef = useRef(null);
  const menuRef = useRef(null);
  const selectRef = useRef(null);
  const [selectMenuOpen, setSelectMenuOpen] = useState(false);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);

  // Columns popover state
  const columnsRef = useRef(null);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [sortKey, setSortKey] = useState("title");
  const [columnOrder, setColumnOrder] = useState(DEFAULT_ORDER);
  const [hiddenColumns, setHiddenColumns] = useState(() => new Set(DEFAULT_HIDDEN));
  const [dragKey, setDragKey] = useState(null);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status !== "All") params.set("status", status);
      const result = await apiRequest(`/inventory${params.toString() ? `?${params}` : ""}`);
      setInventory(Array.isArray(result.inventory) ? result.inventory : []);
      setLocation(result.location || null);
      setSelected(new Set());
    } catch (loadError) {
      setError(loadError.message || "Could not load inventory");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = window.setTimeout(loadInventory, 250);
    return () => window.clearTimeout(timer);
  }, [loadInventory]);

  useEffect(() => {
    const refreshAfterProductChange = (event) => {
      const deletedProductId = event?.detail?.deletedProductId;
      if (deletedProductId) {
        setInventory((current) =>
          current.filter((row) => String(row.productId) !== String(deletedProductId)),
        );
      }
      loadInventory();
    };
    window.addEventListener("shopify-admin-products-updated", refreshAfterProductChange);
    window.addEventListener("shopify-admin-store-changed", refreshAfterProductChange);
    window.addEventListener("shopify-admin-inventory-changed", refreshAfterProductChange);
    return () => {
      window.removeEventListener("shopify-admin-products-updated", refreshAfterProductChange);
      window.removeEventListener("shopify-admin-store-changed", refreshAfterProductChange);
      window.removeEventListener("shopify-admin-inventory-changed", refreshAfterProductChange);
    };
  }, [loadInventory]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeMenu = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, [menuOpen]);

  useEffect(() => {
    if (!selectMenuOpen) return;
    const close = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) setSelectMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [selectMenuOpen]);

  useEffect(() => {
    if (!columnsOpen) return;
    const close = (event) => {
      if (columnsRef.current && !columnsRef.current.contains(event.target)) {
        setColumnsOpen(false);
        setSortMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [columnsOpen]);

  const rows = useMemo(
    () =>
      [...inventory].sort((a, b) => {
        const va = getSortValue(a, sortKey);
        const vb = getSortValue(b, sortKey);
        const result =
          typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
        return result * (ascending ? 1 : -1);
      }),
    [inventory, ascending, sortKey],
  );
  const visibleColumns = useMemo(
    () => columnOrder.filter((key) => !hiddenColumns.has(key)),
    [columnOrder, hiddenColumns],
  );
  const rowKey = (row) => `${row.productId}:${row.variantId || "default"}`;
  const visibleRows = showSelectedOnly && selected.size ? rows.filter((row) => selected.has(rowKey(row))) : rows;
  const allSelected = rows.length > 0 && selected.size === rows.length;
  const toggleRow = (key) =>
    setSelected((current) => {
      const next = new Set(current);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const toggleColumn = (key) =>
    setHiddenColumns((current) => {
      const next = new Set(current);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const moveColumn = (from, to) => {
    if (from === to) return;
    setColumnOrder((current) => {
      const next = current.filter((key) => key !== from);
      next.splice(next.indexOf(to), 0, from);
      // dragging downwards should land after the target
      if (current.indexOf(from) < current.indexOf(to)) {
        const fixed = current.filter((key) => key !== from);
        fixed.splice(fixed.indexOf(to) + 1, 0, from);
        return fixed;
      }
      return next;
    });
  };

  const updateQuantity = async (row, value) => {
    const quantity = Number(value);
    if (!Number.isInteger(quantity)) return;
    setSavingId(rowKey(row));
    setError("");
    try {
      await apiRequest(`/inventory/${row.productId}`, {
        method: "PATCH",
        body: { quantity, variantId: row.variantId || undefined },
      });
      setInventory((current) =>
        current.map((item) =>
          item.productId === row.productId && item.variantId === row.variantId ? { ...item, quantity } : item,
        ),
      );
    } catch (updateError) {
      setError(updateError.message || "Could not update quantity");
    } finally {
      setSavingId("");
    }
  };

  const exportInventory = () => {
    const header = ["productId", "variantId", "title", "variant", "sku", "quantity"];
    const lines = rows.map((row) =>
      [row.productId, row.variantId || "", row.title, row.variantTitle, row.sku, row.quantity]
        .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "inventory.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importInventory = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((line) => line.trim());
      if (lines.length < 2) throw new Error("CSV file has no inventory rows");
      const header = lines[0].split(",").map((value) => value.replace(/^"|"$/g, "").trim());
      const productIndex = header.indexOf("productId");
      const variantIndex = header.indexOf("variantId");
      const quantityIndex = header.indexOf("quantity");
      if (productIndex < 0 || quantityIndex < 0) {
        throw new Error("CSV must contain productId and quantity columns");
      }
      const updates = lines.slice(1).map((line) => {
        const values = line.match(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)?.map((value) =>
          value.replace(/^,/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim(),
        ) || [];
        return {
          productId: values[productIndex],
          variantId: variantIndex >= 0 ? values[variantIndex] || undefined : undefined,
          quantity: Number(values[quantityIndex]),
        };
      }).filter((update) => update.productId);
      const result = await apiRequest("/inventory/bulk", { method: "POST", body: { updates } });
      await loadInventory();
      setError(result.updated ? "" : "No valid inventory rows were updated");
    } catch (importError) {
      setError(importError.message || "Could not import inventory");
    } finally {
      event.target.value = "";
    }
  };

  const renderCell = (columnKey, row, key, isSelected) => {
    const alignClass = LEFT_ALIGNED.has(columnKey) ? "" : "text-right";
    switch (columnKey) {
      case "sku":
        return <td key={columnKey} className="whitespace-nowrap px-3 py-3 text-[#616161]">{row.sku || "No SKU"}</td>;
      case "unavailable":
        return (
          <td key={columnKey} className={`px-3 py-3 ${alignClass}`}>
            {Number(row.unavailable) || 0}{isSelected && <span aria-hidden className="ml-1 text-xs">⌄</span>}
          </td>
        );
      case "committed":
        return (
          <td key={columnKey} className={`px-3 py-3 ${alignClass}`}>
            {Number(row.committed) || 0}{isSelected && <span aria-hidden className="ml-1 text-xs">⌄</span>}
          </td>
        );
      case "available":
        return (
          <td key={columnKey} className={`px-3 py-3 ${alignClass}`}>
            <input
              key={`${key}-${row.quantity}`}
              type="number"
              defaultValue={row.quantity}
              disabled={!row.inventoryTracked || savingId === key}
              onBlur={(event) => {
                if (event.target.value !== "" && Number(event.target.value) !== row.quantity) updateQuantity(row, event.target.value);
              }}
              onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
              className="h-8 w-20 rounded-lg border border-transparent bg-transparent px-2 text-right outline-none hover:border-gray-300 focus:border-gray-900 focus:bg-white disabled:text-gray-500 disabled:hover:border-transparent"
            />
          </td>
        );
      case "onHand":
        return <td key={columnKey} className={`px-3 py-3 ${alignClass}`}>{getOnHand(row)}</td>;
      case "incoming":
        return <td key={columnKey} className={`px-3 py-3 ${alignClass}`}>{Number(row.incoming) || 0}</td>;
      case "binName":
        return <td key={columnKey} className="whitespace-nowrap px-3 py-3 text-[#616161]">{row.binName || "—"}</td>;
      default:
        return null;
    }
  };

  const sortLabel = SORT_OPTIONS.find(([value]) => value === sortKey)?.[1] || "Product";

  return (
    <div className="min-h-screen w-full min-w-0 bg-white px-3 pb-10 font-sans text-[#303030] sm:px-4">
      <header className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-3">
          <Icon d="M3 9l7-5 7 5v8H3zM8 17v-5h4v5" className="h-5 w-5" />
          <h1 className="text-sm font-semibold">Inventory</h1>
          {location?.name && <span className="rounded-full bg-[#f1f1f1] px-3 py-1 text-xs font-medium">{location.name}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className={pill}>Stock counts</button>
          <button type="button" onClick={exportInventory} disabled={rows.length === 0} className={pill}>Export</button>
          <input ref={importRef} type="file" accept=".csv,text/csv" onChange={importInventory} className="hidden" />
          <button type="button" onClick={() => importRef.current?.click()} className={pill}>Import</button>
        </div>
      </header>

      {error && (
        <div role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      )}

      <div className="w-full min-w-0 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
        <div className="flex items-center gap-2 rounded-full border border-gray-200 px-2 py-1.5">
          <div ref={menuRef} className="relative">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className="flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium hover:bg-gray-100">
              {status} <Icon d={UPDOWN} />
            </button>
            {menuOpen && (
              <div className="absolute left-0 top-full z-20 mt-2 w-40 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
                {["All", "Active", "Draft", "Archived"].map((option) => (
                  <button
                    type="button"
                    key={option}
                    onClick={() => { setStatus(option); setMenuOpen(false); }}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100 ${status === option ? "bg-[#f1f1f1] font-semibold" : ""}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Icon d={SEARCH} className="h-4 w-4 shrink-0 text-gray-500" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search and filter"
            className="h-7 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-500"
          />

          {/* Columns popover */}
          <div ref={columnsRef} className="relative">
            <button
              type="button"
              aria-label="Columns"
              aria-expanded={columnsOpen}
              onClick={() => { setColumnsOpen((open) => !open); setSortMenuOpen(false); }}
              className={`rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 ${columnsOpen ? "bg-gray-200" : ""}`}
            >
              <Icon d={COLUMNS} className="h-5 w-5" />
            </button>

            {columnsOpen && (
              <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-2 text-sm shadow-lg">
                {/* Sort by */}
                <div className="flex items-center justify-between px-2 py-1.5">
                  <div className="flex items-center gap-2 font-medium">
                    <Icon d={SORT_ICON} className="h-4 w-4" /> Sort by
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSortMenuOpen((open) => !open)}
                      className="flex items-center gap-1 rounded-lg bg-[#f1f1f1] px-2 py-1 font-medium hover:bg-gray-200"
                    >
                      {sortLabel} <Icon d={UPDOWN} />
                    </button>
                    {sortMenuOpen && (
                      <div className="absolute right-0 top-full z-40 mt-1 w-44 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
                        {SORT_OPTIONS.map(([value, label]) => (
                          <button
                            type="button"
                            key={value}
                            onClick={() => { setSortKey(value); setSortMenuOpen(false); }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-gray-100"
                          >
                            <span className="inline-flex h-4 w-4 items-center justify-center">
                              {sortKey === value && <Icon d={CHECK} className="h-3.5 w-3.5" />}
                            </span>
                            <span className={sortKey === value ? "font-semibold" : ""}>{label}</span>
                          </button>
                        ))}
                        <div className="my-1 border-t border-gray-200" />
                        {[[true, "Ascending"], [false, "Descending"]].map(([value, label]) => (
                          <button
                            type="button"
                            key={label}
                            onClick={() => { setAscending(value); setSortMenuOpen(false); }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-gray-100"
                          >
                            <span className="inline-flex h-4 w-4 items-center justify-center">
                              {ascending === value && <Icon d={CHECK} className="h-3.5 w-3.5" />}
                            </span>
                            <span className={ascending === value ? "font-semibold" : ""}>{label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="my-1 border-t border-gray-200" />

                {/* Column list */}
                <p className="px-2 pb-1 pt-1.5 text-xs font-medium text-[#616161]">Columns</p>
                <ul>
                  {columnOrder.map((key) => {
                    const hidden = hiddenColumns.has(key);
                    return (
                      <li
                        key={key}
                        draggable
                        onDragStart={(event) => { setDragKey(key); event.dataTransfer.effectAllowed = "move"; }}
                        onDragOver={(event) => {
                          event.preventDefault();
                          if (dragKey && dragKey !== key) moveColumn(dragKey, key);
                        }}
                        onDragEnd={() => setDragKey(null)}
                        onDrop={(event) => { event.preventDefault(); setDragKey(null); }}
                        className={`flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-gray-100 ${dragKey === key ? "bg-gray-100 opacity-60" : ""}`}
                      >
                        <div className={`flex items-center gap-2 ${hidden ? "text-gray-400" : ""}`}>
                          <span aria-hidden className="cursor-grab select-none text-gray-500">⋮⋮</span>
                          {COLUMN_LABELS[key]}
                        </div>
                        <button
                          type="button"
                          aria-label={`${hidden ? "Show" : "Hide"} ${COLUMN_LABELS[key]}`}
                          onClick={() => toggleColumn(key)}
                          className={`rounded p-0.5 hover:bg-gray-200 ${hidden ? "text-gray-400" : "text-gray-700"}`}
                        >
                          <Icon d={hidden ? EYE_OFF : EYE} className="h-4 w-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-gray-600">Loading inventory...</div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <h2 className="font-semibold">No inventory found</h2>
            <p className="mt-1 text-sm text-[#616161]">Try changing the filters or search term.</p>
            <button type="button" onClick={() => { setSearch(""); setStatus("All"); }} className="mt-4 rounded-full bg-[#1a1a1a] px-4 py-2 text-sm font-medium text-white">
              Clear search and filters
            </button>
          </div>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-220 text-sm">
              <thead>
                <tr className="bg-[#f7f7f7] text-left text-[#616161]">
                  <th className="w-10 rounded-l-lg px-3 py-2.5">
                    <Checkbox label="Select all" checked={allSelected} indeterminate={selected.size > 0 && !allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map(rowKey)))} />
                  </th>
                  {selected.size > 0 ? (
                    <th colSpan={visibleColumns.length + 1} className="rounded-r-lg px-3 py-1.5 font-normal text-[#303030]">
                      <div className="flex flex-wrap items-center gap-2">
                        <div ref={selectRef} className="relative">
                          <button type="button" onClick={() => setSelectMenuOpen((open) => !open)} className="flex items-center gap-1 rounded-lg px-2 py-1 font-medium hover:bg-gray-200">
                            {selected.size} selected <span aria-hidden className="text-xs">⌄</span>
                          </button>
                          {selectMenuOpen && (
                            <div className="absolute left-0 top-full z-20 mt-1 w-52 rounded-xl border border-gray-200 bg-white p-1 text-left shadow-lg">
                              <button type="button" onClick={() => { setSelected(new Set(rows.map(rowKey))); setSelectMenuOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100">
                                Select all {rows.length} on page
                              </button>
                              <button type="button" onClick={() => { setSelected(new Set()); setSelectMenuOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-100">
                                Unselect all
                              </button>
                            </div>
                          )}
                        </div>
                        {["Bulk edit", "Create transfer", "Create purchase order"].map((label) => (
                          <button key={label} type="button" className="whitespace-nowrap rounded-lg bg-[#ebebeb] px-3 py-1 font-medium hover:bg-[#dedede]">{label}</button>
                        ))}
                        <label className="ml-auto flex items-center gap-2 whitespace-nowrap">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={showSelectedOnly}
                            onClick={() => setShowSelectedOnly((value) => !value)}
                            className={`relative h-5 w-9 rounded-full transition-colors ${showSelectedOnly ? "bg-[#1a1a1a]" : "bg-[#d5d5d5]"}`}
                          >
                            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${showSelectedOnly ? "left-4.5" : "left-0.5"}`} />
                          </button>
                          Show all selected
                        </label>
                      </div>
                    </th>
                  ) : (
                    <>
                      <th className="px-3 py-2.5 font-medium">
                        <button
                          type="button"
                          onClick={() => {
                            if (sortKey === "title") setAscending((value) => !value);
                            else { setSortKey("title"); setAscending(true); }
                          }}
                          className="flex items-center gap-1.5"
                        >
                          Product {sortKey === "title" && <span aria-hidden>{ascending ? "↑" : "↓"}</span>}
                        </button>
                      </th>
                      {visibleColumns.map((key, i) => (
                        <th
                          key={key}
                          className={`px-3 py-2.5 font-medium ${LEFT_ALIGNED.has(key) ? "" : "text-right"} ${i === visibleColumns.length - 1 ? "rounded-r-lg" : ""}`}
                        >
                          <span className={LEFT_ALIGNED.has(key) ? "" : "underline decoration-dotted underline-offset-4"}>
                            {COLUMN_LABELS[key]}
                          </span>
                        </th>
                      ))}
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => {
                  const key = rowKey(row);
                  const isSelected = selected.has(key);
                  return (
                    <tr key={key} className={`border-b border-gray-100 last:border-b-0 hover:bg-[#f7f7f7] ${isSelected ? "bg-[#f7f7f7]" : ""}`}>
                      <td className="px-3 py-3"><Checkbox label={`Select ${row.title}`} checked={isSelected} onChange={() => toggleRow(key)} /></td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <Thumb row={row} />
                          <div className="min-w-0">
                            <p className="font-medium">{row.title}</p>
                            {row.variantTitle && row.variantTitle !== "Default" && <p className="mt-0.5 text-xs text-gray-500">{row.variantTitle}</p>}
                          </div>
                        </div>
                      </td>
                      {visibleColumns.map((columnKey) => renderCell(columnKey, row, key, isSelected))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!loading && rows.length > 0 && <p className="px-3 pb-1 pt-3 text-xs text-gray-500">{rows.length} items</p>}
      </div>
    </div>
  );
}