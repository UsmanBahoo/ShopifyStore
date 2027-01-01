import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Info, Search, X, Globe } from "lucide-react";

const DEFAULT_ENTITIES = [
  { id: "my-store", name: "My Store - entity", country: "Pakistan" },
];

function PakistanFlag() {
  return (
    <svg
      viewBox="0 0 26 18"
      width="26"
      height="18"
      className="rounded-xs shrink-0"
      aria-hidden="true"
    >
      <rect width="26" height="18" fill="#fff" />
      <rect x="6.5" width="19.5" height="18" fill="#01411c" />
      <circle cx="16.5" cy="9" r="4.6" fill="#fff" />
      <circle cx="18" cy="8.2" r="3.9" fill="#01411c" />
      <text x="19.6" y="9.6" fontSize="4.5" fill="#fff" textAnchor="middle">
        ★
      </text>
    </svg>
  );
}

function EntityFlag({ country }) {
  if (country === "Pakistan") return <PakistanFlag />;
  return (
    <span className="w-6.5 flex justify-center shrink-0">
      <Globe size={17} className="text-gray-700" />
    </span>
  );
}

function ModalContent({ entities, onContinue, onClose, error }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const q = query.trim().toLowerCase();
  const filtered = entities.filter(
    (e) => e.name.toLowerCase().includes(q) || e.country.toLowerCase().includes(q)
  );
  const selected = entities.find((e) => e.id === selectedId);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
      style={{ zIndex: 10000 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="switch-business-title"
        className="w-full max-w-155 max-h-full overflow-y-auto bg-white rounded-2xl shadow-2xl font-sans text-gray-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-gray-100 border-b border-gray-200 rounded-t-2xl">
          <h2 id="switch-business-title" className="text-sm font-semibold">
            Switch business details
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-4">
          <div className="flex items-start gap-2.5 rounded-lg bg-sky-50 px-3.5 py-3 mb-4">
            <Info size={16} className="text-sky-800 shrink-0 mt-0.5" />
            <p className="text-sm text-sky-950">
              Switching will update this store's business details. You'll
              receive multiple tax forms and may need to verify your business.
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Search */}
            <div className="px-2 py-2 border-b border-gray-200">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="w-full rounded-lg bg-gray-50 pl-9 pr-3 py-2 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-800/30"
                />
              </div>
              {error && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                  {error}
                </p>
              )}
            </div>

            {/* Entities */}
            <div role="radiogroup" aria-label="Business entities">
              {filtered.map((e) => (
                <label
                  key={e.id}
                  className="flex items-center gap-3 px-4 py-3.5 cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name="business-entity"
                    checked={selectedId === e.id}
                    onChange={() => setSelectedId(e.id)}
                    className="w-4 h-4 accent-gray-900"
                  />
                  <EntityFlag country={e.country} />
                  <span className="leading-tight">
                    <span className="block text-sm font-semibold text-gray-900">
                      {e.name}
                    </span>
                    <span className="block text-sm text-gray-500">
                      {e.country}
                    </span>
                  </span>
                </label>
              ))}
              {filtered.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-gray-500">
                  No entities found
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3.5 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-gray-900 border border-gray-300 rounded-lg px-3.5 py-1.5 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selected}
            onClick={() => onContinue?.(selected)}
            className={`text-sm font-medium rounded-lg px-3.5 py-1.5 ${
              selected
                ? "bg-gray-900 text-white hover:bg-black"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function SwitchBusinessDetailsModal({
  open,
  entities = DEFAULT_ENTITIES,
  onContinue,
  onClose,
  error = "",
}) {
  if (!open) return null;
  return <ModalContent entities={entities} onContinue={onContinue} onClose={onClose} error={error} />;
}
