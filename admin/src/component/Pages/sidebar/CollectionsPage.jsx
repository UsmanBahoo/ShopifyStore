import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Archive, EyeOff, Eye, Trash2, Tags, FolderPlus, FolderMinus, Mail, MoreHorizontal,
  ChevronsUpDown, Tag, Search, Columns3, GripVertical, ArrowUpDown, Image as ImageIcon,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import {
  getCollections, fetchCollectionsPage, deleteCollection, subscribeToCollections,
} from "../../../lib/collectionsStore";

const COLUMNS = [
  { key: "products", label: "Products", visible: true, width: "90px" },
  { key: "conditions", label: "Conditions", visible: true, width: "minmax(0,1fr)" },
  { key: "updatedAt", label: "Updated", visible: false, width: "130px" },
  { key: "salesChannels", label: "Sales channels", visible: false, width: "120px" },
];

const PAGE_SIZE = 50;

// [value, label, asc label, desc label]
const SORTS = [
  ["title", "Title", "A–Z", "Z–A"],
  ["updatedAt", "Updated", "Oldest first", "Newest first"],
];

function SortMenu({ sortBy, sortOrder, onSortBy, onSortOrder }) {
  const [open, setOpen] = useState(false);
  const current = SORTS.find(([value]) => value === sortBy);

  const option = (key, label, active, onClick) => (
    <button
      key={key}
      type="button"
      onClick={() => { onClick(); setOpen(false); }}
      className={`cursor-pointer flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-[#f1f1f1] ${active ? "font-semibold" : ""}`}
    >
      <span className="w-4">{active ? "✓" : ""}</span>
      {label}
    </button>
  );

  return (
    <div className="relative flex items-center gap-2 p-3 border-b border-gray-100">
      <ArrowUpDown className="w-4 h-4" />
      <span className="flex-1">Sort by</span>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="cursor-pointer flex items-center gap-1 rounded-lg px-1.5 py-0.5 hover:bg-[#f1f1f1]">
        {current[1]} <ChevronsUpDown className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-2 top-full z-40 w-36 rounded-xl border border-[#e3e3e3] bg-white p-1 shadow-lg">
          {SORTS.map(([value, label]) => option(value, label, value === sortBy, () => onSortBy(value)))}
          <div className="my-1 border-t border-gray-100" />
          {option("asc", current[2], sortOrder === "asc", () => onSortOrder("asc"))}
          {option("desc", current[3], sortOrder === "desc", () => onSortOrder("desc"))}
        </div>
      )}
    </div>
  );
}

const BULK_GROUPS = [
  [["Archive collections", Archive], ["Unlist collections", EyeOff], ["Delete collections", Trash2]],
  [["Include in sales channels"], ["Exclude from sales channels"]],
  [["Add tags", Tags], ["Remove tags", Tags]],
  [["Add to collection(s)", FolderPlus], ["Remove from collection(s)", FolderMinus]],
  [["Create email campaign", Mail]],
];

const gray = "cursor-pointer bg-[#e3e3e2] font-medium px-3 py-1.5 rounded-lg hover:bg-gray-300";
const item = "cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-[#fafafa]";
const row = "grid gap-x-3 items-center px-3 py-2.5 text-sm";
const box = "w-4 h-4 accent-[#1a1a1a]";

export default function CollectionsPage() {
  const navigate = useNavigate();
  const [collections, setCollections] = useState(() => getCollections());
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [openMenu, setOpenMenu] = useState(null); // "selected" | "more" | "columns"
  const [columns, setColumns] = useState(COLUMNS);
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [dragKey, setDragKey] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const menuRef = useRef(null);
  const filterRef = useRef(null);

  useEffect(() => {
    return subscribeToCollections((next) => setCollections(next));
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpenMenu(null);
      if (!filterRef.current?.contains(e.target)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setLoadError("");
      try {
        const result = await fetchCollectionsPage({
          page,
          limit: PAGE_SIZE,
          search: searchQuery.trim() || undefined,
          status: statusFilter === "All" ? undefined : statusFilter,
          sortBy,
          sortOrder,
        }, { signal: controller.signal });
        if (active) {
          setTotal(result.total);
          setTotalPages(result.pages);
          if (page > Math.max(1, result.pages)) setPage(Math.max(1, result.pages));
        }
      } catch (err) {
        if (active) setLoadError(err.message || "Collections load nahi ho sakin");
      } finally {
        if (active) setLoading(false);
      }
    }, searchQuery.trim() ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, statusFilter, sortBy, sortOrder, page, refreshIndex]);

  const list = collections;

  const visible = columns.filter((c) => c.visible);
  const gridStyle = {
    gridTemplateColumns: `24px 32px minmax(0,2fr) ${visible.map((c) => c.width).join(" ")}`,
  };

  const allSelected = list.length > 0 && list.every((c) => selectedIds.has(c.id));
  const someSelected = selectedIds.size > 0;
  const toggleSelectAll = () =>
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (allSelected) list.forEach((collection) => next.delete(collection.id));
      else list.forEach((collection) => next.add(collection.id));
      return next;
    });
  const toggleSelectOne = (id) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const clearSelection = () => {
    setSelectedIds(new Set());
    setOpenMenu(null);
  };

  const handleDelete = async () => {
    const count = selectedIds.size;
    if (!count || !window.confirm(`Delete ${count} collection${count > 1 ? "s" : ""}? This can't be undone.`)) return;
    try {
      await Promise.all([...selectedIds].map((id) => deleteCollection(id)));
    } catch (err) {
      setLoadError(err.message || "Delete nahi ho saka");
    } finally {
      setRefreshIndex((value) => value + 1);
      clearSelection();
    }
  };

  const toggleColumn = (key) =>
    setColumns((cols) => cols.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)));

  const moveColumn = (target) => {
    if (!dragKey || dragKey === target) return;
    setColumns((cols) => {
      const next = [...cols];
      const from = next.findIndex((c) => c.key === dragKey);
      const to = next.findIndex((c) => c.key === target);
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  };

  const selectAllBox = (
    <input
      type="checkbox"
      aria-label="Select all"
      checked={allSelected}
      ref={(el) => {
        if (el) el.indeterminate = !allSelected && someSelected;
      }}
      onChange={toggleSelectAll}
      className={box}
    />
  );

  const cell = (key, c) => {
    if (key === "updatedAt") return c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : "—";
    return c[key] || (key === "products" ? 0 : "");
  };

  const toggleMenu = (name) => setOpenMenu((m) => (m === name ? null : name));
  const changeStatusFilter = (status) => {
    setStatusFilter(status);
    setPage(1);
    setSelectedIds(new Set());
    setFilterOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#1a1a1a]">
      <div className="max-w-[1680px] mx-auto px-8 pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            <h1 className="text-xl font-semibold">Collections</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate("/collections/add")}
            className="bg-[#1a1a1a] hover:bg-black text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            Add collection
          </button>
        </div>

        {loadError && (
          <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{loadError}</div>
        )}

        <div className="bg-white rounded-xl border border-[#e3e3e3] shadow-sm">
          {someSelected ? (
            <div className="flex items-center gap-3 px-3 py-2.5 border-b border-[#e3e3e3] text-sm">
              {selectAllBox}
              <span className="font-medium">{selectedIds.size} selected</span>
              <button onClick={clearSelection} className={gray}>Clear selection</button>
              <button className={gray}>Bulk edit</button>
              <div className="relative" ref={openMenu === "more" ? menuRef : null}>
                <button aria-label="More" onClick={() => toggleMenu("more")} className="cursor-pointer p-1.5 rounded-md hover:bg-[#f1f1f1]">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {openMenu === "more" && (
                  <div className="absolute left-0 top-full mt-1 w-64 bg-white rounded-lg border border-[#e3e3e3] shadow-lg py-1 z-20">
                    {BULK_GROUPS.map((group, i) => (
                      <div key={i} className="border-b last:border-0 border-gray-100 py-1">
                        {group.map(([label, Icon]) => {
                          const danger = label === "Delete collections";
                          return (
                            <button key={label} onClick={danger ? handleDelete : undefined} className={`${item} ${danger ? "text-red-600" : ""}`}>
                              {Icon && <Icon className="w-4 h-4" />}
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-3 py-2 border-b border-[#e3e3e3]">
              <div className="relative" ref={filterRef}>
                <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((v) => !v)} className="flex items-center gap-1 text-sm font-medium px-2 py-1 rounded hover:bg-[#f1f1f1]">
                  {statusFilter} <ChevronsUpDown className="w-3.5 h-3.5 text-[#6d6d6d]" />
                </button>
                {filterOpen && (
                  <div className="absolute left-0 top-full z-30 mt-2 w-40 rounded-lg border border-[#e3e3e3] bg-white py-1 shadow-lg">
                    {["All", "Active", "Draft"].map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => changeStatusFilter(status)}
                        className={`w-full px-3 py-1.5 text-left text-sm hover:bg-[#fafafa] ${statusFilter === status ? "font-medium text-[#1a1a1a]" : "text-[#4a4a4a]"}`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Search className="w-4 h-4 text-[#6d6d6d]" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                  setSelectedIds(new Set());
                }}
                placeholder="Search and filter"
                className="flex-1 bg-transparent text-sm outline-none"
              />

              <div className="relative" ref={openMenu === "columns" ? menuRef : null}>
                <button
                  aria-label="Columns"
                  aria-expanded={openMenu === "columns"}
                  onClick={() => toggleMenu("columns")}
                  className={`cursor-pointer p-1.5 rounded-lg hover:bg-[#f1f1f1] ${openMenu === "columns" ? "bg-[#e3e3e3]" : ""}`}
                >
                  <Columns3 className="w-4 h-4" />
                </button>
                {openMenu === "columns" && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl border border-[#e3e3e3] shadow-lg z-30 text-sm">
                    <SortMenu
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSortBy={(value) => { setSortBy(value); setPage(1); }}
                      onSortOrder={(value) => { setSortOrder(value); setPage(1); }}
                    />
                    <div className="p-2">
                      <div className="px-1 py-1 text-[#6d6d6d]">Columns</div>
                      {columns.map((c) => (
                        <div
                          key={c.key}
                          draggable
                          onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.key); setDragKey(c.key); }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => { e.preventDefault(); moveColumn(c.key); }}
                          className={`flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-[#fafafa] cursor-grab ${c.visible ? "" : "text-gray-400"}`}
                        >
                          <GripVertical className="w-4 h-4" />
                          <span className="flex-1">{c.label}</span>
                          <button aria-label={`Toggle ${c.label}`} onClick={() => toggleColumn(c.key)}>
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

          <div style={gridStyle} className={`${row} bg-[#fafafa] border-b border-[#e3e3e3] font-medium`}>
            {selectAllBox}
            <span />
            <span>Title</span>
            {visible.map((c) => (
              <span key={c.key} className={c.key === "products" ? "text-right" : ""}>{c.label}</span>
            ))}
          </div>

          {loading || !list.length ? (
            <div className="px-3 py-2.5 text-sm text-[#6d6d6d]">
              {loading ? "Loading collections..." : searchQuery || statusFilter !== "All" ? "No collections match these filters." : "No collections available."}
            </div>
          ) : (
            list.map((col) => (
              <div
                key={col.id}
                style={gridStyle}
                onClick={(e) => {
                  if (!e.target.closest("input")) navigate("/collections/add", { state: { collection: col } });
                }}
                className={`${row} border-b border-gray-100 last:border-0 hover:bg-[#fafafa] cursor-pointer`}
              >
                <input type="checkbox" aria-label={`Select ${col.title}`} checked={selectedIds.has(col.id)} onChange={() => toggleSelectOne(col.id)} className={box} />
                <div className="w-8 h-8 rounded-lg border border-[#e3e3e3] flex items-center justify-center overflow-hidden">
                  {col.image ? <img src={col.image} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-4 h-4 text-[#8a8a8a]" />}
                </div>
                <span className="font-medium hover:underline">{col.title}</span>
                {visible.map((c) => (
                  <span key={c.key} className={`min-w-0 text-[#4a4a4a] ${c.key === "products" ? "text-right" : ""}`}>{cell(c.key, col)}</span>
                ))}
              </div>
            ))
          )}

          <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-sm text-[#6d6d6d]">
            <span>
              {total === 0 ? "0" : `${(page - 1) * PAGE_SIZE + 1}-${Math.min(page * PAGE_SIZE, total)}`} of {total}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous collections page"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className="rounded-md p-1.5 hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next collections page"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                className="rounded-md p-1.5 hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}