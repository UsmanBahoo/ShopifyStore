import { useState, useRef, useEffect } from "react";
import {
  Search,
  ArrowUpDown,
  LayoutGrid,
  List,
  X,
  ChevronDown,
  ImagePlus,
  Sparkles,
  Check,
} from "lucide-react";

const FILES = [];

function ImageThumb({ src }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-xs text-neutral-400">
        Preview unavailable
      </div>
    );
  }
  return (
    <img
      src={src}
      alt=""
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function Thumb({ thumb, src }) {
  if (src) {
    return <ImageThumb src={src} />;
  }
  switch (thumb) {
    case "dark":
      return (
        <div className="relative h-full w-full bg-neutral-800">
          <div className="absolute inset-x-2 top-2 text-[9px] font-semibold leading-tight text-white">
            FORMULA
            <br />
            INSPIRED
            <div className="mt-0.5 text-[7px] font-normal text-neutral-300">
              BY KOREAN SKINCARE
            </div>
          </div>
          <div className="absolute bottom-0 right-0 h-3/4 w-2/3 bg-linear-to-br from-amber-800 to-amber-950" />
        </div>
      );
    case "cream":
      return <div className="h-full w-full bg-linear-to-br from-amber-50 to-amber-100" />;
    case "gray":
      return <div className="h-full w-full bg-neutral-100" />;
    case "pink":
      return (
        <div className="relative h-full w-full bg-linear-to-br from-pink-300 to-pink-400">
          <div className="absolute left-1.5 top-1.5 text-[10px] font-black italic leading-none text-white drop-shadow">
            VINY
            <br />
            LOVE
          </div>
        </div>
      );
    case "video":
      return (
        <div className="relative h-full w-full bg-neutral-900">
          <span className="absolute bottom-1.5 left-1.5 text-[10px] font-medium text-white">
            0:23
          </span>
        </div>
      );
    case "lips-pink":
      return (
        <div className="relative h-full w-full bg-linear-to-b from-pink-200 to-pink-300">
          <span className="absolute bottom-1.5 left-1.5 rounded bg-white/80 px-1 text-[8px] font-semibold text-pink-600">
            01 PINKY
          </span>
        </div>
      );
    case "lipsticks":
      return (
        <div className="flex h-full w-full items-center justify-center bg-neutral-100">
          <div className="flex -space-x-1 rotate-12">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 w-2 rounded-sm bg-linear-to-b from-red-600 to-red-800" />
            ))}
          </div>
        </div>
      );
    case "lips-grid":
      return (
        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-px bg-neutral-300">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-linear-to-br from-rose-300 to-rose-500" />
          ))}
        </div>
      );
    case "lips-red":
    default:
      return (
        <div className="relative h-full w-full bg-linear-to-b from-rose-100 to-rose-200">
          <span className="absolute bottom-1.5 left-1.5 rounded bg-white/80 px-1 text-[8px] font-semibold text-red-600">
            10 BLUSHY
          </span>
        </div>
      );
  }
}

export default function SelectFileModal({
  onClose = () => {},
  onDone = () => {},
  onSelect = () => {},
}) {
  const [files, setFiles] = useState(FILES);
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const fileInputRef = useRef(null);
  const viewMenuRef = useRef(null);
  const sortMenuRef = useRef(null);
  const filtersRef = useRef(null);

  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [sortOption, setSortOption] = useState("newest");

  const sortOptions = [
    { key: "newest", label: "Date added (newest first)" },
    { key: "oldest", label: "Date added (oldest first)" },
    { key: "name-asc", label: "File name (A-Z)" },
    { key: "name-desc", label: "File name (Z-A)" },
    { key: "size-asc", label: "File size (smallest first)" },
    { key: "size-desc", label: "File size (largest first)" },
  ];

  // which filter dropdown is open: "fileType" | "fileSize" | "usedIn" | "product" | null
  const [openFilter, setOpenFilter] = useState(null);

  const [fileTypes, setFileTypes] = useState([]); // e.g. ["Images", "Videos"]
  const [minSize, setMinSize] = useState("");
  const [maxSize, setMaxSize] = useState("");
  const [usedIn, setUsedIn] = useState(""); // "Product media" | "Other"
  const [productQuery, setProductQuery] = useState("");

  const toggleFileType = (val) =>
    setFileTypes((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));

  const toggle = (id) => {
    const isSelected = selected.includes(id);
    if (!isSelected) {
      const selectedFile = files.find((file) => file.id === id);
      if (selectedFile?.src) onSelect(selectedFile);
    }
    setSelected((prev) => (isSelected ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Read files as base64 data URLs (survives longer than blob: URLs, and
  // is what the rest of this app's forms already expect to store as `src`/`url`).
  const handleFilesPicked = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;

    const newEntries = await Promise.all(
      picked.map(
        (file, i) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                id: Date.now() + i,
                name: file.name.replace(/\.[^/.]+$/, ""),
                type: (file.name.split(".").pop() || "").toUpperCase(),
                src: reader.result,
              });
            reader.readAsDataURL(file);
          })
      )
    );

    // newly added files show up first, like Shopify's picker
    setFiles((prev) => [...newEntries, ...prev]);
    setSelected((prev) => [...newEntries.map((f) => f.id), ...prev]);
    newEntries.forEach((f) => f.src && onSelect(f));

    // reset input so picking the same file again still fires onChange
    e.target.value = "";
  };

  // close the view dropdown when clicking outside it
  useEffect(() => {
    if (!viewMenuOpen) return;
    const handleClick = (e) => {
      if (viewMenuRef.current && !viewMenuRef.current.contains(e.target)) {
        setViewMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [viewMenuOpen]);

  // close the sort dropdown when clicking outside it
  useEffect(() => {
    if (!sortMenuOpen) return;
    const handleClick = (e) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target)) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [sortMenuOpen]);

  // close whichever filter dropdown is open when clicking outside the filters row
  useEffect(() => {
    if (!openFilter) return;
    const handleClick = (e) => {
      if (filtersRef.current && !filtersRef.current.contains(e.target)) {
        setOpenFilter(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [openFilter]);

  const filters = [
    { key: "fileType", label: "File type" },
    { key: "fileSize", label: "File size" },
    { key: "usedIn", label: "Used in" },
    { key: "product", label: "Product" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <h2 className="text-base font-semibold text-neutral-900">Select file</h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-3 px-6 pt-4">
          <div className="relative w-full max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search files"
              className="w-full rounded-lg border border-neutral-300 py-1.5 pl-9 pr-3 text-sm text-neutral-800 placeholder-neutral-400 outline-none focus:border-neutral-500"
            />
          </div>
          <div className="flex items-center gap-2">
            {/* Sort dropdown */}
            <div className="relative" ref={sortMenuRef}>
              <button
                onClick={() => setSortMenuOpen((v) => !v)}
                className="flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                <ArrowUpDown size={14} />
                Sort
              </button>

              {sortMenuOpen && (
                <div className="absolute right-0 top-full z-10 mt-1.5 w-64 rounded-lg border border-neutral-200 bg-white p-3 shadow-lg">
                  <div className="flex flex-col gap-3">
                    {sortOptions.map((opt) => (
                      <label
                        key={opt.key}
                        className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-800"
                      >
                        <input
                          type="radio"
                          name="sort"
                          checked={sortOption === opt.key}
                          onChange={() => {
                            setSortOption(opt.key);
                            setSortMenuOpen(false);
                          }}
                          className="h-4 w-4 border-neutral-400 text-neutral-900 focus:ring-0"
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* View mode dropdown */}
            <div className="relative" ref={viewMenuRef}>
              <button
                onClick={() => setViewMenuOpen((v) => !v)}
                className="flex items-center gap-1 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm text-neutral-700 hover:bg-neutral-50"
              >
                {viewMode === "grid" ? <LayoutGrid size={14} /> : <List size={14} />}
                <ChevronDown size={12} />
              </button>

              {viewMenuOpen && (
                <div className="absolute right-0 top-full z-10 mt-1.5 w-40 rounded-lg border border-neutral-200 bg-white py-1 shadow-lg">
                  <button
                    onClick={() => {
                      setViewMode("list");
                      setViewMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-neutral-50"
                  >
                    <span className="flex items-center gap-2 text-neutral-700">
                      <List size={14} />
                      List view
                    </span>
                    {viewMode === "list" && <Check size={14} className="text-neutral-900" />}
                  </button>
                  <button
                    onClick={() => {
                      setViewMode("grid");
                      setViewMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-neutral-50"
                  >
                    <span className="flex items-center gap-2 font-semibold text-neutral-900">
                      <LayoutGrid size={14} />
                      Grid view
                    </span>
                    {viewMode === "grid" && <Check size={14} className="text-neutral-900" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div ref={filtersRef} className="relative flex items-center gap-2 px-6 pt-3">
          {filters.map((f) => {
            const isOpen = openFilter === f.key;
            const isActive =
              (f.key === "fileType" && fileTypes.length > 0) ||
              (f.key === "fileSize" && (minSize || maxSize)) ||
              (f.key === "usedIn" && usedIn) ||
              (f.key === "product" && productQuery);

            return (
              <div key={f.key} className="relative">
                <button
                  onClick={() => setOpenFilter(isOpen ? null : f.key)}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium hover:bg-neutral-50 ${
                    isActive ? "border-neutral-800 text-neutral-900" : "border-neutral-300 text-neutral-700"
                  }`}
                >
                  {f.label}
                  <ChevronDown size={12} />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full z-10 mt-1.5 w-56 rounded-lg border border-neutral-200 bg-white p-3 shadow-lg">
                    {f.key === "fileType" && (
                      <>
                        <div className="flex flex-col gap-2.5">
                          {["Images", "Videos", "External videos", "3D Models"].map((opt) => (
                            <label
                              key={opt}
                              className="flex cursor-pointer items-center gap-2 text-sm text-neutral-800"
                            >
                              <input
                                type="checkbox"
                                checked={fileTypes.includes(opt)}
                                onChange={() => toggleFileType(opt)}
                                className="h-4 w-4 rounded border-neutral-300 text-neutral-800 focus:ring-0"
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                        <button
                          onClick={() => setFileTypes([])}
                          disabled={fileTypes.length === 0}
                          className="mt-3 text-sm text-neutral-400 hover:text-neutral-700 disabled:cursor-not-allowed disabled:hover:text-neutral-400"
                        >
                          Clear
                        </button>
                      </>
                    )}

                    {f.key === "fileSize" && (
                      <>
                        <label className="mb-1 block text-xs font-medium text-neutral-700">
                          Min size (MB)
                        </label>
                        <input
                          type="number"
                          value={minSize}
                          onChange={(e) => setMinSize(e.target.value)}
                          className="mb-3 w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-sm outline-none focus:border-neutral-500"
                        />
                        <label className="mb-1 block text-xs font-medium text-neutral-700">
                          Max size (MB)
                        </label>
                        <input
                          type="number"
                          value={maxSize}
                          onChange={(e) => setMaxSize(e.target.value)}
                          className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-sm outline-none focus:border-neutral-500"
                        />
                        <button
                          onClick={() => {
                            setMinSize("");
                            setMaxSize("");
                          }}
                          disabled={!minSize && !maxSize}
                          className="mt-3 text-sm text-neutral-400 hover:text-neutral-700 disabled:cursor-not-allowed disabled:hover:text-neutral-400"
                        >
                          Clear
                        </button>
                      </>
                    )}

                    {f.key === "usedIn" && (
                      <>
                        <div className="flex flex-col gap-2.5">
                          {["Product media", "Other"].map((opt) => (
                            <label
                              key={opt}
                              className="flex cursor-pointer items-center gap-2 text-sm text-neutral-800"
                            >
                              <input
                                type="radio"
                                name="usedIn"
                                checked={usedIn === opt}
                                onChange={() => setUsedIn(opt)}
                                className="h-4 w-4 border-neutral-300 text-neutral-800 focus:ring-0"
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                        <button
                          onClick={() => setUsedIn("")}
                          disabled={!usedIn}
                          className="mt-3 text-sm text-neutral-400 hover:text-neutral-700 disabled:cursor-not-allowed disabled:hover:text-neutral-400"
                        >
                          Clear
                        </button>
                      </>
                    )}

                    {f.key === "product" && (
                      <>
                        <label className="mb-1 block text-xs font-medium text-neutral-700">
                          Product
                        </label>
                        <input
                          type="text"
                          value={productQuery}
                          onChange={(e) => setProductQuery(e.target.value)}
                          placeholder="Search products"
                          className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-sm outline-none focus:border-neutral-500"
                        />
                        <button
                          onClick={() => setProductQuery("")}
                          disabled={!productQuery}
                          className="mt-3 text-sm text-neutral-400 hover:text-neutral-700 disabled:cursor-not-allowed disabled:hover:text-neutral-400"
                        >
                          Clear
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Upload dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFilesPicked({ target: { files: e.dataTransfer.files, value: "" } });
          }}
          className="mx-6 mt-4 flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-neutral-300 py-8"
        >
          <input
            ref={fileInputRef}
            id="add-media-input"
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFilesPicked}
            className="hidden"
          />
          <div className="flex items-center gap-2">
            <label
              htmlFor="add-media-input"
              className="flex cursor-pointer select-none items-center gap-1 rounded-lg border border-neutral-300 px-4 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              <ImagePlus size={14} />
              Add media
              <ChevronDown size={12} />
            </label>
            <button
              type="button"
              className="flex items-center gap-1 rounded-lg border border-purple-300 bg-purple-50 px-4 py-1.5 text-sm font-medium text-purple-700 hover:bg-purple-100"
            >
              <Sparkles size={14} />
              Generate image
            </button>
          </div>
          <p className="text-sm text-neutral-500">Drag and drop images, videos, 3D models, and files</p>
        </div>

        {/* File grid / list */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-6">
              {files.map((file) => {
                const isChecked = selected.includes(file.id);
                return (
                  <div
                    role="button"
                    tabIndex={0}
                    key={file.id}
                    onClick={() => toggle(file.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") toggle(file.id);
                    }}
                    className="group flex cursor-pointer flex-col items-start text-left"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                      <Thumb thumb={file.thumb} src={file.src} />
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggle(file.id)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Select ${file.name}`}
                        className="absolute left-1.5 top-1.5 h-4 w-4 cursor-pointer accent-purple-600"
                      />
                    </div>
                    <p className="mt-1.5 w-full truncate text-xs font-medium text-neutral-800">
                      {file.name}
                    </p>
                    <p className="text-[11px] text-neutral-500">{file.type}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-neutral-100">
              {files.map((file) => {
                const isChecked = selected.includes(file.id);
                return (
                  <div
                    role="button"
                    tabIndex={0}
                    key={file.id}
                    onClick={() => toggle(file.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") toggle(file.id);
                    }}
                    className="flex cursor-pointer items-center gap-3 py-2 text-left hover:bg-neutral-50"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggle(file.id)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Select ${file.name}`}
                      className="h-4 w-4 flex-none cursor-pointer accent-purple-600"
                    />
                    <div className="h-10 w-10 flex-none overflow-hidden rounded border border-neutral-200 bg-neutral-100">
                      <Thumb thumb={file.thumb} src={file.src} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-800">{file.name}</p>
                    </div>
                    <span className="flex-none text-xs text-neutral-500">{file.type}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-neutral-200 px-6 py-3.5">
          <button
            onClick={onClose}
            className="rounded-lg border border-neutral-300 px-4 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onDone(files.filter((file) => selected.includes(file.id)))}
            disabled={selected.length === 0}
            className="rounded-lg bg-neutral-800 px-4 py-1.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}