import React, { useEffect, useRef, useState } from "react";
import { FileText, FolderPlus, Link2, Mic, MoreHorizontal, PanelRight, Plus, X } from "lucide-react";

/* ---------- Illustration ---------- */
function FilesIllustration() {
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        {/* circle + everything above its centre line (so cards can poke out of the top) */}
        <clipPath id="filesClip">
          <circle cx="80" cy="80" r="74" />
          <rect x="0" y="0" width="160" height="80" />
        </clipPath>
        <filter id="filesShadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#000000" floodOpacity="0.14" />
        </filter>
      </defs>

      {/* backdrop */}
      <circle cx="80" cy="80" r="74" fill="#EEEFEF" />

      {/* image card */}
      <rect x="84" y="27" width="70" height="60" rx="2" fill="#78B8C0" />
      <path d="M84 66 L106 47 L120 60 L139 52 L154 66 V87 H84 Z" fill="#3F8F9A" />
      <circle cx="128" cy="41" r="7" fill="#FFFFFF" />

      {/* video card */}
      <g filter="url(#filesShadow)">
        <rect x="9" y="17" width="69" height="44" rx="2" fill="#FFFFFF" />
      </g>
      <circle cx="43" cy="39" r="12" fill="#DD5B4A" />
      <path d="M40 33.5 L49 39 L40 44.5 Z" fill="#FFFFFF" />

      {/* document */}
      <g clipPath="url(#filesClip)">
        <g filter="url(#filesShadow)">
          <rect x="35" y="67" width="88" height="90" rx="2" fill="#FFFFFF" />
        </g>
        <rect x="45" y="78" width="31" height="31" fill="#8CC3C9" />
        <path d="M45 109 L76 78 V109 Z" fill="#4C9BA5" />
        <rect x="45" y="120" width="68" height="4" rx="2" fill="#E3E3E3" />
        <rect x="45" y="132" width="68" height="4" rx="2" fill="#E3E3E3" />
        <rect x="45" y="143" width="46" height="4" rx="2" fill="#E3E3E3" />
      </g>
    </svg>
  );
}

/* ---------- Sidekick bar ---------- */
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

/* ---------- New folder modal ---------- */
const MAX_NAME = 200;

function NewFolderModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const canCreate = name.trim().length > 0;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const submit = () => canCreate && onCreate(name.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-folder-title"
        className="w-full max-w-98 rounded-[22px] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 id="new-folder-title" className="text-[14.5px] font-semibold text-gray-950">
            New folder
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <div className="px-5 pt-5">
          <label htmlFor="folder-name" className="mb-1.5 block text-[13px] font-medium text-gray-950">
            Name <span className="font-bold">*</span>
          </label>
          <div className="relative">
            <input
              id="folder-name"
              autoFocus
              value={name}
              maxLength={MAX_NAME}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              className="h-9 w-full rounded-[10px] border border-gray-300 bg-white pl-3 pr-14 text-[13px] text-gray-950 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-600">
              {name.length}/{MAX_NAME}
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 pb-5 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-gray-950 shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canCreate}
            onClick={submit}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
              canCreate ? "bg-[#1a1a1a] text-white hover:bg-[#303030]" : "cursor-not-allowed bg-gray-200 text-gray-400"
            }`}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Add file from URL modal ---------- */
const isValidUrl = (value) => {
  try {
    const u = new URL(value.trim());
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
  } catch {
    return false;
  }
};

function UrlModal({ onClose, onAdd }) {
  const [url, setUrl] = useState("https://");
  const canAdd = isValidUrl(url);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const submit = () => canAdd && onAdd(url.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="url-modal-title"
        className="w-full max-w-156.25 rounded-[22px] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 id="url-modal-title" className="text-[14.5px] font-semibold text-gray-950">
            Add file from URL
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <div className="px-5 pt-5">
          <label htmlFor="file-url" className="mb-1.5 block text-[12.5px] font-medium text-gray-950">
            Image, YouTube, or Vimeo URL
          </label>
          <input
            id="file-url"
            autoFocus
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onFocus={(e) => {
              const end = e.target.value.length;
              e.target.setSelectionRange(end, end);
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="h-9 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-[13px] text-gray-950 shadow-[0_1px_0_rgba(0,0,0,0.04)] outline-none transition focus:border-gray-900"
          />
        </div>

        <div className="flex justify-end gap-2 px-5 pb-5 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-gray-950 shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canAdd}
            onClick={submit}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
              canAdd ? "bg-[#1a1a1a] text-white hover:bg-[#303030]" : "cursor-not-allowed bg-gray-200 text-gray-400"
            }`}
          >
            Add file
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function FilesEmptyState() {
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);

  // close the "..." menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const openPicker = () => inputRef.current?.click();
  const onFiles = (e) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length) console.log("Selected files:", files);
    e.target.value = "";
  };

  return (
    <div className="relative min-h-screen bg-white font-sans text-[#303030] antialiased">
      <input ref={inputRef} type="file" multiple onChange={onFiles} className="hidden" />

      {/* Header */}
      <header className="flex h-12.5 items-center justify-between px-4">
        <div className="flex items-center gap-2.5 pl-1 text-gray-800">
          <FileText className="h-4 w-4" strokeWidth={1.8} />
          <span className="text-[13px] font-medium">Files</span>
        </div>

        <div className="flex items-center gap-2">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="More actions"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className={`flex h-7.5 w-7.5 items-center justify-center rounded-full border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50 ${
                menuOpen ? "bg-gray-100" : "bg-white"
              }`}
            >
              <MoreHorizontal className="h-4 w-4" strokeWidth={2} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute -left-2 top-full z-30 mt-2 w-max rounded-2xl border border-gray-200 bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setUrlOpen(true);
                  }}
                  className="flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-left text-[13px] font-medium text-gray-950 hover:bg-gray-100"
                >
                  <Link2 className="h-4 w-4 text-gray-600" strokeWidth={1.8} />
                  Upload from URL
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFolderOpen(true)}
            className="flex h-7.5 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 text-[12.5px] font-medium text-gray-950 shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
          >
            <FolderPlus className="h-4 w-4" strokeWidth={1.7} />
            New folder
          </button>
          <button
            type="button"
            onClick={openPicker}
            className="flex h-7.5 items-center gap-1.5 rounded-full bg-[#1a1a1a] px-3 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-[#303030]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            Files
          </button>
        </div>
      </header>

      {/* Main card */}
      <div className="mx-4 mt-0.5 rounded-[22px] border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col items-center px-6 pb-20 pt-14 text-center">
          <FilesIllustration />
          <h2 className="mt-9 text-[14.5px] font-medium text-gray-950">Upload and manage your files</h2>
          <p className="mt-2 text-[12.5px] text-gray-600">Files can be images, videos, documents, and more.</p>
          <button
            type="button"
            onClick={openPicker}
            className="mt-4 rounded-full bg-gray-200 px-3 py-1.5 text-[12.5px] font-medium text-gray-950 hover:bg-gray-300"
          >
            Upload files
          </button>
        </div>
      </div>

      <p className="mt-7 text-center text-[12.5px] font-medium text-gray-950">
        <a href="#" className="hover:underline">
          Learn more about files
        </a>
      </p>

      <SidekickBar />

      {urlOpen && (
        <UrlModal
          onClose={() => setUrlOpen(false)}
          onAdd={(url) => {
            console.log("Add file from URL:", url);
            setUrlOpen(false);
          }}
        />
      )}

      {folderOpen && (
        <NewFolderModal
          onClose={() => setFolderOpen(false)}
          onCreate={(name) => {
            console.log("Create folder:", name);
            setFolderOpen(false);
          }}
        />
      )}
    </div>
  );
}