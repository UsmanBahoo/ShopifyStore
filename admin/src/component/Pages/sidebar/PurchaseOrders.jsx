import React, { useEffect, useRef, useState } from "react";
import {
  PackageSearch,
  Search,
  ChevronLeft,
  ChevronDown,
  ChevronsUpDown,
  ArrowUpDown,
  GripVertical,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  Building2,
  MapPin,
  Download,
  ScanBarcode,
  Pencil,
  Plus,
  Mic,
  PanelRight,
} from "lucide-react";

/* ---------- Columns icon (matches Shopify) ---------- */
const ColumnsIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 4h14v12H3zM8 4v12M13 4v12" />
  </svg>
);

/* ---------- Columns popover config ---------- */
const COLUMN_LABELS = {
  supplier: "Supplier",
  destination: "Destination",
  status: "Status",
  linkedTransfer: "Linked transfer",
  received: "Received",
  total: "Total",
  expectedArrival: "Expected arrival",
};
const DEFAULT_ORDER = ["supplier", "destination", "status", "linkedTransfer", "received", "total", "expectedArrival"];
const SORT_OPTIONS = [
  ["supplier", "Supplier"],
  ["destination", "Destination"],
  ["status", "Status"],
  ["created", "Created"],
];

function ColumnsMenu({ sortKey, setSortKey, newestFirst, setNewestFirst, order, setOrder, hidden, setHidden }) {
  const [open, setOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [dragKey, setDragKey] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const toggleHidden = (key) =>
    setHidden((current) => {
      const next = new Set(current);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const moveColumn = (from, to) => {
    if (from === to) return;
    setOrder((current) => {
      const movingDown = current.indexOf(from) < current.indexOf(to);
      const next = current.filter((key) => key !== from);
      next.splice(next.indexOf(to) + (movingDown ? 1 : 0), 0, from);
      return next;
    });
  };

  const sortLabel = SORT_OPTIONS.find(([value]) => value === sortKey)?.[1] || "Created";

  const Option = ({ checked, onClick, children }) => (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-gray-100">
      <span className="inline-flex h-4 w-4 items-center justify-center">{checked && <Check size={14} />}</span>
      <span className={checked ? "font-semibold" : ""}>{children}</span>
    </button>
  );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Columns"
        aria-expanded={open}
        onClick={() => { setOpen((v) => !v); setSortOpen(false); }}
        className={`rounded-md p-1.5 hover:bg-gray-100 ${open ? "bg-gray-200" : ""}`}
      >
        <ColumnsIcon />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-2 text-[13px] shadow-lg">
          {/* Sort by */}
          <div className="flex items-center justify-between px-2 py-1.5">
            <div className="flex items-center gap-2 font-medium">
              <ArrowUpDown size={15} /> Sort by
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((v) => !v)}
                className="flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 font-medium hover:bg-gray-200"
              >
                {sortLabel} <ChevronsUpDown size={13} />
              </button>
              {sortOpen && (
                <div className="absolute right-0 top-full z-40 mt-1 w-44 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">
                  {SORT_OPTIONS.map(([value, label]) => (
                    <Option key={value} checked={sortKey === value} onClick={() => { setSortKey(value); setSortOpen(false); }}>
                      {label}
                    </Option>
                  ))}
                  <div className="my-1 border-t border-gray-200" />
                  <Option checked={!newestFirst} onClick={() => { setNewestFirst(false); setSortOpen(false); }}>Oldest first</Option>
                  <Option checked={newestFirst} onClick={() => { setNewestFirst(true); setSortOpen(false); }}>Newest first</Option>
                </div>
              )}
            </div>
          </div>

          <div className="my-1 border-t border-gray-200" />

          {/* Columns */}
          <p className="px-2 pb-1 pt-1.5 text-xs font-medium text-gray-600">Columns</p>
          <ul>
            {order.map((key) => {
              const isHidden = hidden.has(key);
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
                  <div className={`flex items-center gap-2 ${isHidden ? "text-gray-400" : ""}`}>
                    <GripVertical size={15} className="cursor-grab text-gray-500" />
                    {COLUMN_LABELS[key]}
                  </div>
                  <button
                    type="button"
                    aria-label={`${isHidden ? "Show" : "Hide"} ${COLUMN_LABELS[key]}`}
                    onClick={() => toggleHidden(key)}
                    className={`rounded p-0.5 hover:bg-gray-200 ${isHidden ? "text-gray-400" : "text-gray-700"}`}
                  >
                    {isHidden ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------- Empty state illustration (unchanged) ---------- */
function PurchaseOrderIllustration() {
  return (
    <svg width="150" height="150" viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="90" cy="72" r="55" fill="#E8A33D" />
      <circle cx="90" cy="72" r="55" fill="url(#fade)" />
      <defs>
        <linearGradient id="fade" x1="35" y1="20" x2="145" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#EDEDED" />
          <stop offset="0.55" stopColor="#EDEDED" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="118" y="38" width="10" height="10" rx="2" fill="#2F6F6A" />
      <rect x="118" y="92" width="8" height="8" rx="2" fill="#FDFDFD" />
      <g filter="url(#shadow)">
        <path d="M40 30 H108 V118 Q108 122 104 122 H44 Q40 122 40 118 Z" fill="#FFFFFF" />
        <path d="M96 30 L108 42 H100 Q96 42 96 38 Z" fill="#DADADA" />
        <path d="M40 30 H96 V38 Q96 42 100 42 H108 V118 Q108 122 104 122 H44 Q40 122 40 118 Z" stroke="#E3E3E3" />
      </g>
      <defs>
        <filter id="shadow" x="20" y="20" width="108" height="122" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.12" />
        </filter>
      </defs>
      <rect x="50" y="46" width="26" height="20" rx="4" fill="#EAF4F3" />
      <path d="M54 60 L61 51 L67 58 L72 52" stroke="#2F8F86" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="84" y="50" width="16" height="3" rx="1.5" fill="#D9D9D9" />
      <rect x="84" y="58" width="12" height="3" rx="1.5" fill="#E5E5E5" />
      <rect x="50" y="72" width="26" height="20" rx="4" fill="#EAF4F3" />
      <path d="M60 77 L64 80 L68 77 L71 80 L69 83 V90 H59 V83 L57 80 Z" fill="#2F8F86" />
      <rect x="84" y="76" width="16" height="3" rx="1.5" fill="#D9D9D9" />
      <rect x="84" y="84" width="12" height="3" rx="1.5" fill="#E5E5E5" />
      <rect x="50" y="98" width="26" height="16" rx="4" fill="#EAF4F3" />
      <path d="M63 100 L69 111 H57 Z" fill="#2F8F86" />
      <rect x="84" y="101" width="16" height="3" rx="1.5" fill="#D9D9D9" />
      <rect x="84" y="107" width="10" height="3" rx="1.5" fill="#E5E5E5" />
    </svg>
  );
}

/* ---------- Screen 1: Empty state ---------- */
function EmptyState({ onCreate }) {
  const [sortKey, setSortKey] = useState("created");
  const [newestFirst, setNewestFirst] = useState(true);
  const [order, setOrder] = useState(DEFAULT_ORDER);
  const [hidden, setHidden] = useState(() => new Set());

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-[13px] text-gray-900">
      <div className="flex items-center gap-2 px-5 pt-5 pb-3 text-[15px] font-semibold">
        <PackageSearch size={17} strokeWidth={2} />
        <span>Purchase orders</span>
      </div>

      <div className="mx-5 rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-2.5">
          <button className="flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium hover:bg-gray-100">
            All
            <ChevronDown size={10} className="ml-0.5 opacity-60" />
          </button>
          <div className="flex flex-1 items-center gap-2 text-gray-400">
            <Search size={15} />
            <span className="text-[13px]">Search and filter</span>
          </div>
          <ColumnsMenu
            sortKey={sortKey}
            setSortKey={setSortKey}
            newestFirst={newestFirst}
            setNewestFirst={setNewestFirst}
            order={order}
            setOrder={setOrder}
            hidden={hidden}
            setHidden={setHidden}
          />
        </div>

        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <PurchaseOrderIllustration />
          <h2 className="mt-6 text-[16px] font-semibold text-gray-900">Manage your purchase orders</h2>
          <p className="mt-1 text-gray-600">Track and receive inventory ordered from suppliers.</p>
          <button
            onClick={onCreate}
            className="mt-5 rounded-md bg-gray-900 px-4 py-2 text-[13px] font-semibold text-white hover:bg-gray-800"
          >
            Create purchase order
          </button>
        </div>
      </div>

      <div className="mt-6 text-center">
        <a href="#" className="text-[13px] font-medium text-gray-900 hover:underline">
          Learn more about purchase orders
        </a>
      </div>
    </div>
  );
}

/* ---------- Small helpers for screen 2 ---------- */
const Pill = ({ icon: Icon, children }) => (
  <button className="flex items-center gap-2 rounded-lg bg-gray-100 px-2.5 py-1.5 text-[13px] font-medium text-gray-900 hover:bg-gray-200">
    <Icon size={14} strokeWidth={2} />
    <span>{children}</span>
    <ChevronDown size={14} className="ml-0.5 text-gray-600" />
  </button>
);

const SectionTitle = ({ children, editable }) => (
  <div className="mb-3 flex items-center justify-between px-0.5">
    <h3 className="text-[15px] font-medium text-gray-900">{children}</h3>
    {editable && (
      <button className="text-gray-700 hover:text-black">
        <Pencil size={15} />
      </button>
    )}
  </div>
);

const card = "rounded-2xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/* ---------- Screen 2: Create purchase order ---------- */
function CreatePurchaseOrder({ onBack }) {
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [tag, setTag] = useState("");

  return (
    <div className="relative min-h-screen bg-white font-sans text-[13px] text-gray-900">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 pt-4">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex items-center gap-2 text-[13px] text-gray-800">
          <PackageSearch size={15} className="text-gray-600" />
          <span>Purchase orders</span>
        </div>
      </div>

      <div className="mx-auto mt-6 w-full max-w-242 px-6 pb-32">
        <h1 className="text-[26px] font-semibold tracking-tight text-gray-950">Create purchase order</h1>

        <div className="mt-6 flex gap-4">
          {/* LEFT column */}
          <div className="w-158.5 shrink-0">
            <div className={`${card} overflow-hidden`}>
              <div className="flex items-center gap-3 border-b border-gray-200 px-2 py-2">
                <Pill icon={Building2}>Select supplier</Pill>
                <ArrowRight size={14} className="text-gray-600" />
                <Pill icon={MapPin}>Select destination</Pill>
              </div>
              <div className="flex items-center gap-3 px-4 py-3.5 text-gray-500">
                <Search size={15} className="text-gray-700" />
                <span className="flex-1 text-[13px]">Search products to add</span>
                <button className="text-gray-700 hover:text-black" aria-label="Import">
                  <Download size={15} />
                </button>
                <button className="text-gray-700 hover:text-black" aria-label="Scan barcode">
                  <ScanBarcode size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT column */}
          <div className="w-79.5 shrink-0">
            {/* Cost summary */}
            <div className="mt-0.5">
              <SectionTitle editable>Cost summary</SectionTitle>
              <div className={`${card} p-4`}>
                <p className="text-[13px] font-medium">Order details</p>
                <div className="mt-2 flex justify-between text-gray-800">
                  <span>0 variants (0 items)</span>
                  <span>$0.00</span>
                </div>
                <div className="mt-1.5 flex justify-between text-gray-800">
                  <span>Taxes (Included)</span>
                  <span>$0.00</span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4 text-[15px] font-semibold">
                  <span>Total</span>
                  <span>$0.00</span>
                </div>
              </div>
            </div>

            {/* PO details */}
            <div className="mt-10">
              <SectionTitle>Purchase order details</SectionTitle>
              <div className={card}>
                <div className="p-4 pb-3">
                  <label className="block text-[13px] font-medium">Reference number</label>
                  <div className="mt-2 flex items-center rounded-lg border border-gray-300 px-3 py-1.5">
                    <input
                      value={reference}
                      maxLength={255}
                      onChange={(e) => setReference(e.target.value)}
                      className="min-w-0 flex-1 bg-transparent outline-none"
                    />
                    <span className="text-gray-500">{reference.length}/255</span>
                  </div>

                  <label className="mt-4 block text-[13px] font-medium">Note to supplier</label>
                  <div className="relative mt-2 rounded-lg border border-gray-300 px-3 py-2">
                    <textarea
                      value={note}
                      maxLength={5000}
                      onChange={(e) => setNote(e.target.value)}
                      className="h-14.5 w-full resize-none bg-transparent outline-none"
                    />
                    <span className="block text-right text-gray-500">{note.length}/5000</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-gray-100 px-2 py-1 text-[12px] text-gray-700">
                      Terms <span className="ml-1 rounded bg-gray-200 px-1 font-medium text-gray-800">None</span>
                    </span>
                    <span className="rounded-md bg-gray-100 px-2 py-1 text-[12px] text-gray-700">
                      Currency <span className="ml-1 rounded bg-gray-200 px-1 font-medium text-gray-800">USD $</span>
                    </span>
                  </div>
                  <ChevronDown size={15} className="text-gray-700" />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="mt-10">
              <SectionTitle editable>Tags</SectionTitle>
              <div className={`${card} p-4`}>
                <div className="flex items-center rounded-lg border border-gray-300 px-3 py-1.5">
                  <input
                    value={tag}
                    maxLength={40}
                    onChange={(e) => setTag(e.target.value)}
                    className="min-w-0 flex-1 bg-transparent outline-none"
                  />
                  <span className="text-gray-500">{tag.length}/40</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sidekick bar */}
      <div className="fixed bottom-0 left-1/2 mb-1.5 -translate-x-1/2">
        <div className="flex w-94 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-3.5 py-3 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-700 text-[9px] text-white">☺</div>
          <span className="flex-1 text-gray-500">Work with Sidekick</span>
          <Plus size={15} className="text-gray-700" />
          <Mic size={15} className="text-gray-700" />
          <span className="h-4 w-px bg-gray-300" />
          <PanelRight size={15} className="text-gray-700" />
        </div>
      </div>
    </div>
  );
}

/* ---------- Root: switches screens ---------- */
export default function PurchaseOrders() {
  const [view, setView] = useState("empty"); // "empty" | "create"

  return view === "empty" ? (
    <EmptyState onCreate={() => setView("create")} />
  ) : (
    <CreatePurchaseOrder onBack={() => setView("empty")} />
  );
}