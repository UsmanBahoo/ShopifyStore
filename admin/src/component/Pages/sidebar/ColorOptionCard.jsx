import { useEffect, useMemo, useRef, useState } from "react";

const RECOMMENDED = [
  "Material",
  "Constitutive ingredients",
  "Cosmetic finish",
  "Coverage level",
  "Dispenser type",
  "Flavor",
  "Fragrance",
  "Lip makeup opacity",
  "Lipstick effect",
  "Makeup shade",
  "Makeup features",
  "Product certifications & standards",
  "Product form",
  "SPF level",
  "Suitable for skin type",
  "Texture",
];

const SWATCHES = [
  ["#ff6a5a", "#b3120f"],
  ["#e0473a", "#8a0b08"],
  ["#f5a3b5", "#c2456b"],
  ["#d9a679", "#8c5a34"],
  ["#c084fc", "#6b21a8"],
];

/* ---------- Icons ---------- */
const GripIcon = ({ w = 10, h = 16 }) => (
  <svg width={w} height={h} viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
    {[2, 8, 14].map((y) => (
      <g key={y}>
        <circle cx="2" cy={y} r="1.2" />
        <circle cx="8" cy={y} r="1.2" />
      </g>
    ))}
  </svg>
);

const PlusCircleIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v8M8 12h8" />
  </svg>
);

const DatabaseIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
    <path d="M4 11v6c0 1.7 3.6 3 8 3" />
    <circle cx="18" cy="18" r="2.5" />
  </svg>
);

const SearchIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

const CloseIcon = ({ size = 10 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
);

/* ---------- Small pieces ---------- */
const Swatch = ({ from, to }) => (
  <span
    className="mr-1 h-4 w-4 shrink-0 rounded-sm"
    style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
  />
);

/* ---------- Option picker dropdown ---------- */
function OptionPicker({ openUp, usedNames, onSelect, onCreateCustom, onClose }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECOMMENDED.filter(
      (name) => !usedNames.includes(name) && name.toLowerCase().includes(q)
    );
  }, [query, usedNames]);

  useEffect(() => setActive(0), [query]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[active]) onSelect(items[active]);
      else if (query.trim()) onCreateCustom(query.trim());
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div
      className={`absolute left-0 z-20 w-67.5 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl ${
        openUp ? "bottom-full mb-2" : "top-full mt-2"
      }`}
    >
      <div className="p-1.5">
        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-2 text-neutral-500 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30">
          <SearchIcon size={16} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search"
            className="w-full bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500"
          />
        </label>
      </div>

      <div className="max-h-90 overflow-y-auto px-1.5 pb-1.5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-400 [&::-webkit-scrollbar-track]:bg-transparent">
        <p className="px-3 pb-1 pt-2 text-sm text-neutral-500">Recommended</p>

        {items.length === 0 ? (
          <p className="px-3 py-4 text-sm text-neutral-500">No matching options</p>
        ) : (
          <ul role="listbox">
            {items.map((name, i) => (
              <li key={name} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => onSelect(name)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm text-neutral-800 ${
                    i === active ? "bg-neutral-200" : ""
                  }`}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-neutral-100 px-3 py-2.5">
        <button
          type="button"
          onClick={() => onCreateCustom(query.trim() || "Custom option")}
          className="flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-neutral-600"
        >
          <PlusCircleIcon size={16} />
          Create custom option
        </button>
      </div>
    </div>
  );
}

/* ---------- Collapsed row (click to edit) ---------- */
function CardSummary({ card, onEdit, onRemoveValue, onReorder, onUpdateValue, onEditValue }) {
  const [dragId, setDragId] = useState(null);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onEdit}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
          e.preventDefault();
          onEdit();
        }
      }}
      className="flex cursor-pointer items-start gap-4 px-5 pb-4 pt-4 outline-none transition hover:bg-neutral-50 focus-visible:bg-neutral-50"
    >
      <span className="mt-6 text-neutral-400">
        <GripIcon />
      </span>

      <div className="flex-1">
        <h3 className="text-sm font-bold">{card.name}</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {card.values.length === 0 && (
            <span className="text-sm text-neutral-400">No values yet</span>
          )}
          {card.values.map((v) => (
            <EditableChip
              key={v.id}
              compact
              v={v}
              dragging={dragId === v.id}
              usedLabels={card.values.map((x) => x.label)}
              dragProps={{
                onDragStart: () => setDragId(v.id),
                onDragOver: (e) => e.preventDefault(),
                onDrop: () => {
                  if (dragId !== null && dragId !== v.id) onReorder(dragId, v.id);
                  setDragId(null);
                },
                onDragEnd: () => setDragId(null),
              }}
              onRemove={() => onRemoveValue(v.id)}
              onUpdate={(patch) => onUpdateValue(v.id, patch)}
              onEdit={() => onEditValue(v.id)}
            />
          ))}
        </div>
      </div>

      <span className="flex h-7 w-10 items-center justify-center rounded-full bg-cyan-100 text-cyan-600">
        <DatabaseIcon />
      </span>
    </div>
  );
}

/* ---------- Extra icons ---------- */
const PencilIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20l4-1 11-11a2.1 2.1 0 00-3-3L5 16l-1 4z" />
    <path d="M14 7l3 3" />
  </svg>
);

const ReplaceIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
    <path d="M14 6h3a3 3 0 013 3v1M10 18H7a3 3 0 01-3-3v-1" />
    <path d="M18 8l2 2 2-2M6 16l-2-2-2 2" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

/* ---------- Entries that can replace a chip's value ---------- */
const ENTRY_POOL = [
  { label: "03 Goji Cocoa - Brown", color: "#b71916", from: "#e6322c", to: "#720b0b", round: false },
  { label: "04 Beige", color: "#dcb4a0", from: "#e3bfad", to: "#d4a994", round: false },
  { label: "03 Nude", color: "#cdb0a2", from: "#d6bcae", to: "#bfa092", round: false },
  { label: "02 Vanilla", color: "#efc0a0", from: "#f4cdb2", to: "#e6b08e", round: false },
  { label: "01 Ivory", color: "#e2c5b2", from: "#e9d1c0", to: "#d6b8a3", round: false },
  { label: "10 Blushy", color: "#b0213f", from: "#d44a68", to: "#7a1230", round: true },
  { label: "09 Hotty", color: "#a31535", from: "#cc3a5a", to: "#6e0c26", round: true },
  { label: "08 Honey", color: "#8b4a55", from: "#b0707a", to: "#5e2a33", round: true },
  { label: "07 Nudy", color: "#8a4a3c", from: "#b07060", to: "#5c2c22", round: true },
  { label: "06 Chillie", color: "#9a5560", from: "#c07c86", to: "#683038", round: true },
  { label: "05 Rosy", color: "#d66b7c", from: "#ee94a2", to: "#b04558", round: true },
];

const NEW_ENTRY_LOOK = { color: "#ffffff", from: "#ffffff", to: "#ffffff" };

/* "Replace value" panel (second step of a chip's menu) */
function ReplacePanel({ entries, onBack, onPick, onAddNew }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => e.label.toLowerCase().includes(q));
  }, [entries, query]);

  useEffect(() => setActive(0), [query]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[active]) onPick(items[active]);
    } else if (e.key === "Escape") {
      onBack();
    }
  };

  return (
    <div className="pb-1">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 px-4 pb-2 pt-3 text-sm font-semibold text-neutral-900"
      >
        <ChevronLeftIcon />
        Replace value
      </button>

      <div className="px-2.5 pb-2">
        <label className="flex items-center gap-2 rounded-xl border border-neutral-300 px-3 py-2 text-neutral-500 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30">
          <SearchIcon size={16} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search entries"
            className="w-full bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500"
          />
        </label>
      </div>

      <div className="max-h-80 overflow-y-auto px-2.5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-400 [&::-webkit-scrollbar-track]:bg-transparent">
        {items.length === 0 ? (
          <p className="px-3 py-4 text-sm text-neutral-500">No matching entries</p>
        ) : (
          <ul role="listbox">
            {items.map((e, i) => (
              <li key={e.label} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => onPick(e)}
                  className={`flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm text-neutral-800 ${
                    i === active ? "bg-neutral-200" : ""
                  }`}
                >
                  <span
                    className={`h-6 w-6 shrink-0 ${e.round ? "rounded-full" : "rounded-md"}`}
                    style={{
                      background: e.round
                        ? `radial-gradient(circle at 35% 30%, ${e.from}, ${e.color} 55%, ${e.to})`
                        : e.color,
                    }}
                  />
                  {e.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-neutral-100 px-2.5 py-2">
        <button
          type="button"
          onClick={() => onAddNew(query.trim() || "New entry")}
          className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-sm font-semibold text-neutral-900 hover:bg-neutral-100"
        >
          <PlusCircleIcon size={16} />
          Add new entry
        </button>
      </div>
    </div>
  );
}

/* ---------- Chip with hover grip + click menu ---------- */
function EditableChip({ v, dragging, usedLabels, dragProps, onRemove, onUpdate, onEdit, compact = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState("menu"); // "menu" | "replace"
  const [up, setUp] = useState(true);
  const ref = useRef(null);

  const closeMenu = () => {
    setMenuOpen(false);
    setView("menu");
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setMenuOpen(false);
        setView("menu");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  // open above the chip when there is room, otherwise below
  const place = (needed) => {
    if (ref.current) setUp(ref.current.getBoundingClientRect().top > needed);
  };

  const toggleMenu = () => {
    if (menuOpen) return closeMenu();
    setView("menu");
    place(140);
    setMenuOpen(true);
  };

  const openReplace = () => {
    place(520);
    setView("replace");
  };

  const pool = ENTRY_POOL.filter((e) => !usedLabels.includes(e.label));

  return (
    <span
      ref={ref}
      className="relative"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <span
        draggable
        {...dragProps}
        onClick={(e) => {
          e.stopPropagation();
          toggleMenu();
        }}
        className={`group flex cursor-pointer items-center rounded-md border bg-cyan-100 py-0.75 pl-1 pr-2 text-sm text-neutral-800 transition-colors hover:border-blue-500 ${
          dragging || menuOpen ? "border-blue-500" : "border-transparent"
        } ${dragging ? "opacity-50" : ""}`}
      >
        <Swatch from={v.from} to={v.to} />

        <span className="mr-2">{v.label}</span>

        <button
          type="button"
          aria-label={`Remove ${v.label}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={`text-neutral-600 hover:text-neutral-900 ${
            compact && !menuOpen ? "hidden group-hover:block" : ""
          }`}
        >
          <CloseIcon />
        </button>
      </span>

      {menuOpen && (
        <div
          className={`absolute left-0 z-30 rounded-2xl border border-neutral-200 bg-white shadow-xl ${
            up ? "bottom-full mb-2" : "top-full mt-2"
          } ${view === "replace" ? "w-68.75" : "w-48 p-1.5"}`}
        >
          {view === "menu" ? (
            <>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  onEdit();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-neutral-100"
              >
                <PencilIcon />
                Edit
              </button>
              <button
                type="button"
                onClick={openReplace}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-neutral-100"
              >
                <span className="flex items-center gap-3">
                  <ReplaceIcon />
                  Replace
                </span>
                <ChevronRightIcon />
              </button>
            </>
          ) : (
            <ReplacePanel
              entries={pool}
              onBack={() => setView("menu")}
              onPick={(e) => {
                onUpdate({ label: e.label, color: e.color, from: e.from, to: e.to });
                closeMenu();
              }}
              onAddNew={(label) => {
                onUpdate({ label, ...NEW_ENTRY_LOOK });
                closeMenu();
              }}
            />
          )}
        </div>
      )}
    </span>
  );
}

/* ---------- Expanded editor ---------- */
function CardEditor({ card, onRename, onAddValue, onRemoveValue, onReorder, onUpdateValue, onEditValue, onDelete, onDone }) {
  const [draft, setDraft] = useState("");
  const [dragId, setDragId] = useState(null);

  const commit = () => {
    const label = draft.trim();
    if (!label) return;
    onAddValue(label);
    setDraft("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !draft && card.values.length) {
      onRemoveValue(card.values[card.values.length - 1].id);
    }
  };

  return (
    <div className="flex items-start gap-4 px-5 pb-4 pt-4">
      <span className="mt-9 text-neutral-400">
        <GripIcon />
      </span>

      <div className="flex-1">
        <div className="flex items-center justify-between">
          <label htmlFor={`name-${card.id}`} className="text-sm font-medium">
            Option name
          </label>
          <span className="flex items-center gap-1 rounded-full bg-cyan-100 px-2 py-0.5 text-sm text-neutral-900">
            <span className="text-cyan-600">
              <DatabaseIcon size={14} />
            </span>
            {card.name || "Untitled"}
          </span>
        </div>

        <input
          id={`name-${card.id}`}
          value={card.name}
          onChange={(e) => onRename(e.target.value)}
          className="mt-2 w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
        />

        <div className="mt-3 rounded-xl border border-neutral-400 p-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30">
          <div className="flex flex-wrap gap-1.5">
            {card.values.map((v) => (
              <EditableChip
                key={v.id}
                v={v}
                dragging={dragId === v.id}
                usedLabels={card.values.map((x) => x.label)}
                dragProps={{
                  onDragStart: () => setDragId(v.id),
                  onDragOver: (e) => e.preventDefault(),
                  onDrop: () => {
                    if (dragId !== null && dragId !== v.id) onReorder(dragId, v.id);
                    setDragId(null);
                  },
                  onDragEnd: () => setDragId(null),
                }}
                onRemove={() => onRemoveValue(v.id)}
                onUpdate={(patch) => onUpdateValue(v.id, patch)}
                onEdit={() => onEditValue(v.id)}
              />
            ))}
          </div>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={commit}
            placeholder={`Add ${(card.name || "value").toLowerCase()}`}
            className="mt-1.5 w-full bg-transparent px-1 py-1 text-sm outline-none placeholder:text-neutral-500"
          />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onDelete}
            className="rounded-full bg-red-100 px-4 py-1.5 text-sm font-semibold text-red-700 transition hover:bg-red-200"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={onDone}
            className="rounded-full bg-neutral-900 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-neutral-700"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Entry page helpers ---------- */
const BASE_COLORS = ["Red", "Pink", "Brown", "Orange", "Purple", "Nude", "Black", "White"];
const PATTERNS = ["Solid", "Striped", "Dotted", "Plaid", "Floral"];
const REFERENCES = [
  "VELVET MATT LIPSTICK NO 501",
  "VELVET MATT LIPSTICK NO 506",
  "VELVET MATT LIPSTICK NO 510",
  "VELVET MATT LIPSTICK NO 511",
  "VELVET MATT LIPSTICK NO 512",
  "Super Fruit Gel Lip Tint \u2013 Hydrating Lip Tint",
];
const HEX = /^#[0-9a-f]{6}$/i;
const parseHex = (raw) => {
  let t = raw.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(t)) t = t.split("").map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/i.test(t) ? "#" + t.toLowerCase() : null;
};
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const mix = (hex, target, t) => {
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex);
  const b = n(target);
  return "#" + a.map((c, i) => Math.round(c + (b[i] - c) * t).toString(16).padStart(2, "0")).join("");
};

const StackIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="10" width="16" height="10" rx="2" />
    <path d="M8 10V7a2 2 0 012-2h4a2 2 0 012 2v3M4 14h16" />
  </svg>
);
const UpDownIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 9l4-4 4 4M8 15l4 4 4-4" />
  </svg>
);
const InfoIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
);
const DotsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.6" />
    <circle cx="12" cy="12" r="1.6" />
    <circle cx="19" cy="12" r="1.6" />
  </svg>
);
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const ReferenceThumb = ({ src }) => (
  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-white">
    {src ? (
      <img src={src} alt="" className="h-full w-full object-cover" />
    ) : (
      <svg width="18" height="26" viewBox="0 0 18 26" aria-hidden="true">
        <rect x="4" y="12" width="10" height="12" rx="1.5" fill="#222" />
        <rect x="5" y="4" width="8" height="8" rx="2" fill="#b24a5a" />
      </svg>
    )}
  </span>
);

const Row = ({ label, required, info, children }) => (
  <div className="grid grid-cols-[130px_1fr] items-center gap-3 py-2 sm:grid-cols-[224px_1fr]">
    <div className="flex items-center gap-1 text-sm text-neutral-800">
      {label}
      {required && <span>*</span>}
      {info && (
        <span className="ml-0.5 text-neutral-500">
          <InfoIcon />
        </span>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);

const pill =
  "inline-flex items-center gap-2 rounded-lg bg-neutral-100 px-2.5 py-1.5 text-sm text-neutral-900";

function SelectPill({ value, options, onChange, removable }) {
  return (
    <label className={`${pill} relative cursor-pointer hover:bg-neutral-200/70`}>
      <span className="text-neutral-600">
        <StackIcon size={15} />
      </span>
      <span>{value}</span>
      <span className="text-neutral-500">
        <UpDownIcon />
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
        {removable && <option value="__remove">Remove</option>}
      </select>
    </label>
  );
}

const DEFINITION_FIELDS = [
  ["Label", "Single line text", true],
  ["Color", "Color", false],
  ["Image", "File", false],
  ["Base color", "Reference (list)", true],
  ["Base pattern", "Reference", true],
];

/* "..." button with its dropdown */
function MoreMenu({ onDefinition, onEntries }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const choose = (fn) => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="More"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-7 w-7 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-200 ${
          open ? "bg-neutral-200" : ""
        }`}
      >
        <DotsIcon />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-48 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-xl">
          <button
            type="button"
            onClick={() => choose(onDefinition)}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-neutral-900 hover:bg-neutral-100"
          >
            View definition
          </button>
          <button
            type="button"
            onClick={() => choose(onEntries)}
            className="w-full rounded-lg px-3 py-2 text-left text-sm text-neutral-900 hover:bg-neutral-100"
          >
            View all entries
          </button>
        </div>
      )}
    </div>
  );
}

function PanelDialog({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/30 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-label={title}
        className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-neutral-100"
          >
            <CloseIcon size={12} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Entry page (opens from the chip's "Edit") ---------- */
function EntryModal({ v, optionName, entries, onOpenEntry, onChange, onClose }) {
  const color = v.color ?? v.from;
  const baseColors = v.baseColors ?? [];
  const basePattern = v.basePattern ?? "Solid";
  const handle = v.handle ?? slugify(v.label);

  const [hexDraft, setHexDraft] = useState(color.toUpperCase());
  const [editingHandle, setEditingHandle] = useState(false);
  const [panel, setPanel] = useState(null); // null | "definition" | "entries"
  const fileRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (panel) setPanel(null);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, panel]);

  const commitColor = (hex) =>
    onChange({ color: hex, from: mix(hex, "#ffffff", 0.25), to: mix(hex, "#000000", 0.35) });

  // typing in the hex box: keep exactly what the user typed, apply as soon as it is valid
  const onHexType = (raw) => {
    setHexDraft(raw);
    const hex = parseHex(raw);
    if (hex) commitColor(hex);
  };

  // leaving the box: tidy a valid value, or fall back to the last good color
  const onHexBlur = () => {
    const hex = parseHex(hexDraft);
    setHexDraft((hex || color).toUpperCase());
  };

  // color picker (circle)
  const onPick = (hex) => {
    setHexDraft(hex.toUpperCase());
    commitColor(hex);
  };

  const hexInvalid = hexDraft.trim() !== "" && !parseHex(hexDraft);

  const unusedBase = BASE_COLORS.filter((c) => !baseColors.includes(c));

  const setBaseColor = (index, val) => {
    if (val === "__remove") onChange({ baseColors: baseColors.filter((_, i) => i !== index) });
    else onChange({ baseColors: baseColors.map((c, i) => (i === index ? val : c)) });
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    onChange({ image: f.name, imageUrl: URL.createObjectURL(f) });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3 text-sm">
          <span className="text-neutral-700">
            <StackIcon size={18} />
          </span>
          {v.label || "Untitled entry"}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-800 hover:bg-neutral-100"
        >
          <CloseIcon size={12} />
        </button>
      </header>

      <div className="mx-auto grid max-w-275 grid-cols-1 gap-8 px-6 pb-40 pt-6 lg:grid-cols-[minmax(0,760px)_300px]">
        {/* Left column */}
        <div>
          <div className="rounded-2xl border border-neutral-200 px-4 py-3 shadow-sm">
            <Row label="Label" required info>
              <label className={`${pill} focus-within:ring-2 focus-within:ring-blue-500/40`}>
                <span className="font-serif text-base leading-none text-neutral-600">A</span>
                <input
                  value={v.label}
                  onChange={(e) => onChange({ label: e.target.value })}
                  style={{ width: `${Math.max(v.label.length, 6)}ch` }}
                  className="bg-transparent outline-none"
                />
              </label>
            </Row>

            <Row label="Color">
              <div
                className={`${pill} focus-within:ring-2 ${
                  hexInvalid
                    ? "ring-2 ring-red-400 focus-within:ring-red-400"
                    : "focus-within:ring-blue-500/40"
                }`}
              >
                <span
                  className="relative h-5 w-5 shrink-0 cursor-pointer overflow-hidden rounded-full"
                  style={{ background: HEX.test(color) ? color : "#ccc" }}
                >
                  <input
                    type="color"
                    value={HEX.test(color) ? color : "#cccccc"}
                    onChange={(e) => onPick(e.target.value)}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    aria-label="Pick color"
                  />
                </span>
                <input
                  value={hexDraft}
                  onChange={(e) => onHexType(e.target.value)}
                  onBlur={onHexBlur}
                  onFocus={(e) => e.target.select()}
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                  spellCheck={false}
                  placeholder="#000000"
                  style={{ width: "9ch" }}
                  className="bg-transparent font-medium uppercase outline-none"
                  aria-label="Hex color"
                  aria-invalid={hexInvalid}
                />
              </div>
              {hexInvalid && (
                <span className="text-xs text-red-600">Enter a valid hex like #F61F1F</span>
              )}
            </Row>

            <Row label="Image">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={`${pill} hover:bg-neutral-200/70`}
                title="Click to replace image"
              >
                <span
                  className="h-5 w-5 shrink-0 overflow-hidden rounded-full"
                  style={{ background: `linear-gradient(135deg, ${v.from}, ${v.to})` }}
                >
                  {v.imageUrl && (
                    <img src={v.imageUrl} alt="" className="h-full w-full object-cover" />
                  )}
                </span>
                {v.image || "Add image"}
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
            </Row>

            <Row label="Base color" required>
              {baseColors.map((c, i) => (
                <SelectPill
                  key={i}
                  value={c}
                  options={[c, ...unusedBase]}
                  removable={baseColors.length > 1}
                  onChange={(val) => setBaseColor(i, val)}
                />
              ))}
              {unusedBase.length > 0 && (
                <button
                  type="button"
                  aria-label="Add base color"
                  onClick={() => onChange({ baseColors: [...baseColors, unusedBase[0]] })}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700 hover:bg-neutral-200/70"
                >
                  <PlusIcon />
                </button>
              )}
            </Row>

            <Row label="Base pattern" required>
              <SelectPill
                value={basePattern}
                options={PATTERNS}
                onChange={(val) => onChange({ basePattern: val })}
              />
            </Row>
          </div>

          {/* References */}
          <h2 className="mt-8 flex items-center gap-2 text-[15px] font-medium">
            References
            <span className="text-neutral-500">
              <InfoIcon />
            </span>
          </h2>
          <ul className="mt-3 overflow-hidden rounded-2xl border border-neutral-200 shadow-sm">
            {REFERENCES.map((name, i) => (
              <li
                key={name}
                className={`flex items-center gap-3 px-3 py-2.5 ${i > 0 ? "border-t border-neutral-200" : ""}`}
              >
                <ReferenceThumb src={v.imageUrl} />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{name}</p>
                  <p className="text-sm text-neutral-500">{optionName}</p>
                </div>
                <span className="text-sm">Product</span>
              </li>
            ))}
          </ul>

          <p className="mt-10 text-center text-sm">
            Learn more about{" "}
            <a href="#" onClick={(e) => e.preventDefault()} className="underline">
              entries
            </a>
          </p>
        </div>

        {/* Right column */}
        <aside className="text-sm">
          <div className="flex items-center justify-between text-neutral-600">
            <span>{optionName}</span>
            <MoreMenu
              onDefinition={() => setPanel("definition")}
              onEntries={() => setPanel("entries")}
            />
          </div>
          <p className="mt-3 text-xs">by Shopify</p>

          <div className="my-4 border-t border-neutral-200" />

          <div className="flex items-center justify-between text-neutral-600">
            <span>Handle</span>
            <button
              type="button"
              aria-label="Edit handle"
              onClick={() => setEditingHandle((e) => !e)}
              className="rounded p-1 text-neutral-800 hover:bg-neutral-100"
            >
              <PencilIcon />
            </button>
          </div>
          {editingHandle ? (
            <input
              autoFocus
              value={handle}
              onChange={(e) => onChange({ handle: slugify(e.target.value) })}
              onBlur={() => setEditingHandle(false)}
              onKeyDown={(e) => e.key === "Enter" && setEditingHandle(false)}
              className="mt-3 w-full rounded-lg border border-neutral-300 px-2 py-1 font-mono text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          ) : (
            <p className="mt-3 font-mono text-xs">{handle}</p>
          )}
        </aside>
      </div>

      {panel === "definition" && (
        <PanelDialog title={`${optionName} definition`} onClose={() => setPanel(null)}>
          <p className="text-sm text-neutral-600">
            Defined by Shopify. Every entry of this option has these fields.
          </p>
          <ul className="mt-3 divide-y divide-neutral-200 rounded-xl border border-neutral-200">
            {DEFINITION_FIELDS.map(([name, type, required]) => (
              <li key={name} className="flex items-center justify-between px-3 py-2.5 text-sm">
                <span className="font-medium">
                  {name}
                  {required && <span> *</span>}
                </span>
                <span className="text-neutral-500">{type}</span>
              </li>
            ))}
          </ul>
        </PanelDialog>
      )}

      {panel === "entries" && (
        <PanelDialog title={`All ${optionName.toLowerCase()} entries`} onClose={() => setPanel(null)}>
          <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200">
            {entries.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPanel(null);
                    if (e.id !== v.id) onOpenEntry(e.id);
                  }}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-neutral-50 ${
                    e.id === v.id ? "bg-neutral-100" : ""
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 overflow-hidden rounded-full"
                    style={{ background: `linear-gradient(135deg, ${e.from}, ${e.to})` }}
                  >
                    {e.imageUrl && <img src={e.imageUrl} alt="" className="h-full w-full object-cover" />}
                  </span>
                  <span className="flex-1">{e.label}</span>
                  {e.id === v.id && <span className="text-xs text-neutral-500">Open</span>}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-neutral-500">
            {entries.length} {entries.length === 1 ? "entry" : "entries"}
          </p>
        </PanelDialog>
      )}

      {/* Sidekick bar */}
      <div className="fixed bottom-6 left-1/2 flex w-[min(92vw,380px)] -translate-x-1/2 items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 shadow-lg">
        <span className="h-5 w-5 shrink-0 rounded-full bg-linear-to-br from-indigo-500 to-purple-300" />
        <span className="flex-1 text-sm text-neutral-500">Work with Sidekick</span>
        <span className="text-neutral-600">
          <PlusIcon />
        </span>
        <span className="h-5 border-l border-neutral-300" />
        <span className="h-4 w-4 rounded border-2 border-neutral-700" />
      </div>
    </div>
  );
}

/* ---------- Main component ---------- */
export default function ColorOptionCard({ variantOptions = [], onOptionsChange }) {
  const [cards, setCards] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [entry, setEntry] = useState(null); // { cardId, valueId } of the open entry page
  const [pickerOpen, setPickerOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    setCards((previous) => {
      const existingByName = new Map(previous.map((card) => [card.name, card]));
      const finalizedOptions = variantOptions.filter(
        (option) => !option.editing && option.name.trim()
      );
      const syncedCards = finalizedOptions
        .map((option, cardIndex) => {
          const existing = existingByName.get(option.name);
          const existingByLabel = new Map(
            (existing?.values || []).map((value) => [value.label, value])
          );

          return {
            id: existing?.id ?? `variant-${option.id ?? cardIndex}`,
            name: option.name,
            values: option.values
              .filter((label) => label.trim())
              .map((label, valueIndex) => {
                const current = existingByLabel.get(label);
                if (current) return current;
                const savedColor = option.colors?.[valueIndex];
                const [from, to] = savedColor?.from && savedColor?.to
                  ? [savedColor.from, savedColor.to]
                  : SWATCHES[valueIndex % SWATCHES.length];
                return {
                  id: `${option.id ?? cardIndex}-${valueIndex}`,
                  label,
                  from,
                  to,
                  color: savedColor?.color || from,
                };
              }),
          };
        });

      return syncedCards;
    });
  }, [variantOptions]);

  useEffect(() => {
    if (!pickerOpen) return;
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [pickerOpen]);

  const togglePicker = () => {
    if (!pickerOpen && wrapRef.current) {
      setOpenUp(wrapRef.current.getBoundingClientRect().top > 460);
    }
    setPickerOpen((o) => !o);
  };

  const updateCard = (id, patch) =>
    setCards((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
      onOptionsChange?.(next);
      return next;
    });

  const addCard = (name) => {
    const id = Date.now();
    setCards((prev) => {
      const next = [...prev, { id, name, values: [] }];
      onOptionsChange?.(next);
      return next;
    });
    setEditingId(id); // open new option straight in edit mode
    setPickerOpen(false);
  };

  const addValue = (cardId, label) =>
    setCards((prev) => {
      const next = prev.map((c) => {
        if (c.id !== cardId) return c;
        return {
          ...c,
          values: [
            ...c.values,
            {
              id: Date.now() + Math.random(),
              label,
              color: "#ffffff",
              from: "#ffffff",
              to: "#ffffff",
            },
          ],
        };
      });
      onOptionsChange?.(next);
      return next;
    });

  const removeValue = (cardId, valueId) =>
    setCards((prev) => {
      const next = prev.map((c) =>
        c.id === cardId
          ? { ...c, values: c.values.filter((v) => v.id !== valueId) }
          : c
      );
      onOptionsChange?.(next);
      return next;
    });

  const updateValue = (cardId, valueId, patch) =>
    setCards((prev) => {
      const next = prev.map((c) =>
        c.id === cardId
          ? { ...c, values: c.values.map((v) => (v.id === valueId ? { ...v, ...patch } : v)) }
          : c
      );
      onOptionsChange?.(next);
      return next;
    });

  const reorderValues = (cardId, fromId, toId) =>
    setCards((prev) => {
      const next = prev.map((c) => {
        if (c.id !== cardId) return c;
        const list = [...c.values];
        const from = list.findIndex((v) => v.id === fromId);
        const to = list.findIndex((v) => v.id === toId);
        if (from < 0 || to < 0) return c;
        const [moved] = list.splice(from, 1);
        list.splice(to, 0, moved);
        return { ...c, values: list };
      });
      onOptionsChange?.(next);
      return next;
    });

  const deleteCard = (id) => {
    setCards((prev) => {
      const next = prev.filter((c) => c.id !== id);
      onOptionsChange?.(next);
      return next;
    });
    setEditingId(null);
  };

  const entryCard = entry && cards.find((c) => c.id === entry.cardId);
  const entryValue = entryCard && entryCard.values.find((x) => x.id === entry.valueId);

  if (!cards.length) return null;

  return (
    <div className="rounded-xl bg-white font-sans text-neutral-900">
      <div className="w-full">
        <div className="rounded-2xl border border-neutral-300 bg-white">
          {cards.map((card, idx) => (
            <div key={card.id} className={idx > 0 ? "border-t border-neutral-100" : ""}>
              {editingId === card.id ? (
                <CardEditor
                  card={card}
                  onRename={(name) => updateCard(card.id, { name })}
                  onAddValue={(label) => addValue(card.id, label)}
                  onRemoveValue={(vid) => removeValue(card.id, vid)}
                  onReorder={(a, b) => reorderValues(card.id, a, b)}
                  onUpdateValue={(vid, patch) => updateValue(card.id, vid, patch)}
                  onEditValue={(vid) => setEntry({ cardId: card.id, valueId: vid })}
                  onDelete={() => deleteCard(card.id)}
                  onDone={() => setEditingId(null)}
                />
              ) : (
                <CardSummary
                  card={card}
                  onEdit={() => setEditingId(card.id)}
                  onRemoveValue={(vid) => removeValue(card.id, vid)}
                  onReorder={(a, b) => reorderValues(card.id, a, b)}
                  onUpdateValue={(vid, patch) => updateValue(card.id, vid, patch)}
                  onEditValue={(vid) => setEntry({ cardId: card.id, valueId: vid })}
                />
              )}
            </div>
          ))}

          <div ref={wrapRef} className="relative border-t border-neutral-100 px-4 py-3">
            <button
              type="button"
              onClick={togglePicker}
              aria-expanded={pickerOpen}
              className="flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:text-neutral-600"
            >
              <PlusCircleIcon />
              Add another option
            </button>

            {pickerOpen && (
              <div className="absolute inset-x-4 top-0 h-full">
                <OptionPicker
                  openUp={openUp}
                  usedNames={cards.map((c) => c.name)}
                  onSelect={addCard}
                  onCreateCustom={addCard}
                  onClose={() => setPickerOpen(false)}
                />
              </div>
            )}
          </div>
        </div>

      </div>

      {entryValue && (
        <EntryModal
          key={entry.valueId}
          v={entryValue}
          optionName={entryCard.name}
          entries={entryCard.values}
          onOpenEntry={(vid) => setEntry({ cardId: entry.cardId, valueId: vid })}
          onChange={(patch) => updateValue(entry.cardId, entry.valueId, patch)}
          onClose={() => setEntry(null)}
        />
      )}
    </div>
  );
}
