import React from "react";

export default function UnsavedCollectionBar({
  onDiscard = () => {},
  onSave = () => {},
  saveDisabled = true,
}) {
  return (
    <div className="w-full flex items-center justify-between gap-4 rounded-lg bg-neutral-900 border border-neutral-800 px-4 py-2.5">
      <div className="flex items-center gap-2 text-neutral-100">
        <svg
          className="w-4 h-4 text-neutral-400 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <span className="text-sm font-semibold">Unsaved collection</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onDiscard}
          className="text-sm font-medium text-neutral-200 bg-neutral-700/70 hover:bg-neutral-700 transition-colors rounded-md px-3.5 py-1.5"
        >
          Discard
        </button>
        <button
          onClick={onSave}
          disabled={saveDisabled}
          className="text-sm font-medium rounded-md px-3.5 py-1.5 transition-colors
            disabled:bg-neutral-800 disabled:text-neutral-500 disabled:cursor-not-allowed
            enabled:bg-neutral-700/70 enabled:text-neutral-200 enabled:hover:bg-neutral-700"
        >
          Save
        </button>
      </div>
    </div>
  );
}