import React, { useState, useRef, useEffect } from "react";
import {
  UserRoundCog,
  Search,
  ChevronsUpDown,
  MoreHorizontal,
  Minus,
  PlusCircle,
  Copy,
  Upload,
  Pencil,
  Trash2,
} from "lucide-react";

function ShopifyBadge() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="22" height="22" rx="5" fill="#95BF47" />
      <path
        d="M16.3 6.3c0-.1-.1-.2-.2-.2h-1.4l-1-1.1s-.1-.1-.2-.1l-.6 12.9 3.9-.9-.5-10.6Z"
        fill="#5E8E3E"
      />
      <path
        d="M12.9 5.1c-.1 0-.2 0-.3.1 0 0-.4.1-.9.3-.1-.3-.3-.6-.5-.9-.5-.5-1.1-.6-1.5-.6-.1 0-.2 0-.2.1-.1 0-.2 0-.3.1-.1-.1-.2-.2-.4-.2-.9 0-1.4 1.2-1.5 1.9l-1.4.4c-.4.1-.4.1-.5.5L7 17.9l7.6 1.4L16.3 6.3l-3.4-1.2Z"
        fill="#95BF47"
      />
      <path
        d="M10.9 4.3c0 .1 0 .2-.1.3-.1.3-.2.7-.3 1.1-.6.2-1.2.4-1.8.6.3-1.2.9-1.8 1.4-2.1.3.1.5.1.8.1Z"
        fill="#FFFFFF"
      />
      <path
        d="M11.9 8.6l-.7 1.9s-.5-.3-1.2-.2c-1 0-1 .6-1 .8.1.9 2.3 1 2.4 3 .1 1.6-.8 2.6-2.1 2.7-1.6.1-2.5-.8-2.5-.8l.3-1.4s.9.7 1.7.6c.5 0 .7-.5.6-.8-.1-1.1-1.9-1-2-2.9-.1-1.5.9-3.1 3.1-3.2.9 0 1.4.3 1.4.3Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

const segments = [
  { name: "Customers added to companies", pct: "0%", date: "Apr 9, 2026" },
  { name: "Customers not added to companies", pct: "0%", date: "Apr 9, 2026" },
  { name: "Customers who have purchased at least once", pct: "0%", date: "Dec 3, 2024" },
  { name: "Email subscribers", pct: "0%", date: "Dec 3, 2024" },
  { name: "Abandoned checkouts in the last 30 days", pct: "0%", date: "Dec 3, 2024" },
  { name: "Customers who have purchased more than once", pct: "0%", date: "Dec 3, 2024" },
  { name: "Customers who haven't purchased", pct: "0%", date: "Dec 3, 2024" },
];

const rowActions = [
  { key: "use", label: "Use segment", icon: PlusCircle },
  { key: "duplicate", label: "Duplicate", icon: Copy },
  { key: "export", label: "Export", icon: Upload },
  { key: "rename", label: "Rename", icon: Pencil },
  { key: "delete", label: "Delete", icon: Trash2, danger: true },
];

function RowActionsMenu({ open, onToggle, onClose, onAction }) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose]);

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        onClick={onToggle}
        className="rounded p-1 text-gray-500 hover:bg-gray-100"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <MoreHorizontal size={16} />
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {rowActions.map(({ key, label, icon: Icon, danger }) => (
            <button
              key={key}
              onClick={() => onAction(key)}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] font-medium ${
                danger ? "text-red-600 hover:bg-red-50" : "text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Icon size={15} strokeWidth={2} />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SegmentsTable() {
  const [selected, setSelected] = useState(new Set());
  const [openMenuIndex, setOpenMenuIndex] = useState(null);

  const allSelected = selected.size === segments.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(segments.map((s) => s.name)));
    }
  };

  const toggleOne = (name) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const handleAction = (segmentName, actionKey) => {
    // Wire these up to real handlers as needed.
    console.log(actionKey, segmentName);
    setOpenMenuIndex(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-[13px] text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <UserRoundCog size={17} strokeWidth={2} />
          <span>Segments</span>
        </div>
        <button className="rounded-md bg-gray-900 px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-gray-800">
          Create segment
        </button>
      </div>

      {/* Card */}
      <div className="mx-5 rounded-lg border border-gray-200 bg-white">
        {/* Search bar OR selection action bar */}
        {selected.size === 0 ? (
          <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-2.5 text-gray-400">
            <Search size={15} />
            <span className="text-[13px]">Search segments</span>
          </div>
        ) : (
          <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleAll}
                className="flex h-4 w-4 items-center justify-center rounded border border-gray-900 bg-gray-900 text-white"
                aria-label="Toggle select all"
              >
                {someSelected ? (
                  <Minus size={11} strokeWidth={3} />
                ) : (
                  <svg
                    viewBox="0 0 12 12"
                    className="h-2.5 w-2.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 6l3 3 5-6" />
                  </svg>
                )}
              </button>
              <span className="text-[13px] font-semibold text-gray-900">
                {selected.size} selected
              </span>
            </div>
            <button className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-red-600 hover:bg-red-50">
              Delete segment{selected.size > 1 ? "s" : ""}
            </button>
          </div>
        )}

        {/* Table */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-left text-gray-600">
              <th className="w-10 px-4 py-2.5">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={toggleAll}
                />
              </th>
              <th className="px-2 py-2.5 font-medium">Name</th>
              <th className="px-2 py-2.5 text-right font-medium">% of customers</th>
              <th className="px-2 py-2.5 font-medium">
                <span className="inline-flex items-center gap-1">
                  Last activity
                  <ChevronsUpDown size={13} />
                </span>
              </th>
              <th className="px-2 py-2.5 font-medium">Created by</th>
              <th className="w-10 px-2 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {segments.map((s, i) => (
              <tr
                key={i}
                className={`border-b border-gray-100 last:border-b-0 hover:bg-gray-50 ${
                  selected.has(s.name) ? "bg-gray-50" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300"
                    checked={selected.has(s.name)}
                    onChange={() => toggleOne(s.name)}
                  />
                </td>
                <td className="px-2 py-3 font-medium text-gray-900">{s.name}</td>
                <td className="px-2 py-3 text-right text-gray-900">{s.pct ?? ""}</td>
                <td className="px-2 py-3 text-gray-900">Created on {s.date}</td>
                <td className="px-2 py-3">
                  <span className="inline-flex items-center gap-1.5 text-gray-900">
                    <ShopifyBadge />
                    Shopify
                  </span>
                </td>
                <td className="px-2 py-3 text-right">
                  <RowActionsMenu
                    open={openMenuIndex === i}
                    onToggle={() =>
                      setOpenMenuIndex((prev) => (prev === i ? null : i))
                    }
                    onClose={() => setOpenMenuIndex(null)}
                    onAction={(actionKey) => handleAction(s.name, actionKey)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer link */}
      <div className="mt-6 text-center">
        <a href="#" className="text-[13px] font-medium text-gray-900 hover:underline">
          Learn more about segments
        </a>
      </div>
    </div>
  );
}