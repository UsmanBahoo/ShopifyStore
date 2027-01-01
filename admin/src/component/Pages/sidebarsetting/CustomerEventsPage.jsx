import { useEffect, useMemo, useState } from "react";
import { Sparkle, Search, ArrowUpDown, MoreHorizontal, X } from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

function MetaIcon() {
  return (
    <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-blue-600">
        <path d="M6.5 4C3.5 4 1 8 1 12.5S3.5 21 6.5 21c1.8 0 3.2-1.3 4.5-3.2.6.9 1.2 1.7 1.9 2.3.5-.4 1-1 1.4-1.6-.9-.8-1.7-1.9-2.4-3-1.1-1.7-2-3.7-2.8-5.5-.6-1.3-1.5-2-2.6-2C4.6 8 3 10 3 12.5S4.6 17 6.5 17c1 0 1.9-.6 2.7-1.7-.5-.9-1-1.9-1.5-3-.3-.7-.6-1.5-1.2-1.5-.7 0-1 1-1 2.2s.3 2.2 1 2.2M17.5 4c-1.1 0-2 .7-2.6 2-.8 1.8-1.7 3.8-2.8 5.5-.7 1.1-1.5 2.2-2.4 3 .4.6.9 1.2 1.4 1.6.7-.6 1.3-1.4 1.9-2.3C14.3 19.7 15.7 21 17.5 21c3 0 5.5-4 5.5-8.5S20.5 4 17.5 4m0 4c-.6 0-.9.8-1.2 1.5-.5 1.1-1 2.1-1.5 3 .8 1.1 1.7 1.7 2.7 1.7 1.9 0 3.5-2 3.5-4.5S19.4 5.2 17.5 5.2c-.9 0-1.6.6-2.1 1.5" />
      </svg>
    </div>
  );
}

function GoogleIcon() {
  return (
    <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5">
        <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.44H12v4.62h6.47a5.53 5.53 0 01-2.4 3.63v3h3.89c2.27-2.09 3.57-5.17 3.57-8.81z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.89-3c-1.08.73-2.46 1.16-4.06 1.16-3.12 0-5.77-2.11-6.71-4.94H1.28v3.1A11.997 11.997 0 0012 24z" />
        <path fill="#FBBC05" d="M5.29 14.3a7.2 7.2 0 010-4.6v-3.1H1.28a12 12 0 000 10.8l4.01-3.1z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.28 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z" />
      </svg>
    </div>
  );
}

const DEFAULT_PIXELS = [
  {
    id: "meta",
    name: "Facebook & Instagram",
    provider: "meta",
    pixelId: "",
    webEnabled: true,
    serverEnabled: true,
    dataSharing: "optimized",
    active: true,
  },
  {
    id: "google",
    name: "Google & YouTube",
    provider: "google",
    pixelId: "",
    webEnabled: true,
    serverEnabled: true,
    dataSharing: "optimized",
    active: true,
  },
];

export default function CustomerEventsPage() {
  const [pixels, setPixels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [search, setSearch] = useState("");
  const [descending, setDescending] = useState(false);
  const [openPixelMenu, setOpenPixelMenu] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftPixelId, setDraftPixelId] = useState("");
  const [draftWebEnabled, setDraftWebEnabled] = useState(true);
  const [draftServerEnabled, setDraftServerEnabled] = useState(false);
  const [draftDataSharing, setDraftDataSharing] = useState("optimized");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!active) return;
        const savedPixels = settings.customerEvents?.pixels;
        setPixels(Array.isArray(savedPixels) ? savedPixels : DEFAULT_PIXELS);
        setLoaded(true);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load customer events settings.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistPixels = async (nextPixels) => {
    const previousPixels = pixels;
    setPixels(nextPixels);
    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        customerEvents: { pixels: nextPixels },
      });
      setPixels(settings.customerEvents.pixels);
      setSaveMessage("Saved");
      return true;
    } catch (requestError) {
      setPixels(previousPixels);
      setError(requestError.message || "Could not save customer events settings.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const visiblePixels = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...pixels]
      .filter(
        (pixel) =>
          pixel.name.toLowerCase().includes(query) ||
          (pixel.pixelId || "").toLowerCase().includes(query),
      )
      .sort((a, b) =>
        descending
          ? b.name.localeCompare(a.name)
          : a.name.localeCompare(b.name),
      );
  }, [pixels, search, descending]);

  const addCustomPixel = async (event) => {
    event.preventDefault();
    const pixel = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: draftName.trim(),
      provider: "custom",
      pixelId: draftPixelId.trim(),
      webEnabled: draftWebEnabled,
      serverEnabled: draftServerEnabled,
      dataSharing: draftDataSharing,
      active: true,
    };
    if (await persistPixels([...pixels, pixel])) {
      setAddModalOpen(false);
      setDraftName("");
      setDraftPixelId("");
    }
  };

  const updatePixel = (id, patch) =>
    persistPixels(pixels.map((pixel) => (pixel.id === id ? { ...pixel, ...patch } : pixel)));

  const deletePixel = (id) => {
    setOpenPixelMenu("");
    return persistPixels(pixels.filter((pixel) => pixel.id !== id));
  };

  if (loading || !loaded) {
    return (
      <div
        role={error ? "alert" : undefined}
        className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700"
      >
        {error || "Loading customer events..."}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gray-100 p-6">
      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="fixed top-20 right-6 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkle className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">
              Customer events
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="text-sm font-medium text-gray-900 bg-gray-200 rounded-full px-4 py-1.5 hover:bg-gray-300 transition-colors"
            >
              Add custom pixel
            </button>
            <button className="text-sm font-medium text-white bg-gray-900 rounded-full px-4 py-1.5 hover:bg-gray-800 transition-colors">
              Explore pixel apps
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {(saving || saveMessage) && (
          <p role="status" className="mb-4 text-right text-xs text-green-700">
            {saving ? "Saving..." : saveMessage}
          </p>
        )}

        {/* Pixels card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Pixels</h2>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Search bar */}
            <div className="flex items-center gap-2 p-3 border-b border-gray-200">
              <div className="flex-1 flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="search"
                  aria-label="Search pixels"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search pixels"
                  className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
                />
              </div>
              <button
                type="button"
                aria-label="Sort pixels by name"
                onClick={() => setDescending((value) => !value)}
                className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors shrink-0"
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>

            {/* Table header */}
            <div className="grid grid-cols-[2fr_1.5fr_1fr_auto] px-4 py-2 bg-gray-50 text-sm text-gray-500 font-medium">
              <div className="flex items-center gap-1">
                Pixels
                <span className="text-gray-400">↑</span>
              </div>
              <div>Status</div>
              <div>Data</div>
              <div />
            </div>

            {visiblePixels.map((pixel, i) => (
              <div
                key={pixel.id}
                className={`grid grid-cols-[2fr_1.5fr_1fr_auto] items-center px-4 py-3 text-sm ${
                  i !== visiblePixels.length - 1
                    ? "border-b border-gray-100"
                    : ""
                } hover:bg-gray-50 transition-colors`}
              >
                <div className="flex items-center gap-2 font-medium text-gray-900">
                  {pixel.provider === "meta" ? (
                    <MetaIcon />
                  ) : pixel.provider === "google" ? (
                    <GoogleIcon />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 text-xs font-semibold text-gray-600">
                      C
                    </div>
                  )}
                  {pixel.name}
                </div>
                <div className="flex items-center gap-1.5">
                  {!pixel.active ? (
                    <span className="text-xs font-medium text-gray-600 bg-gray-100 rounded-full px-2.5 py-1">
                      Inactive
                    </span>
                  ) : [
                    ...(pixel.serverEnabled ? ["Server"] : []),
                    ...(pixel.webEnabled ? ["Web"] : []),
                  ].map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 text-xs font-medium text-green-800 bg-green-100 rounded-full px-2.5 py-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-green-700" />
                      {s}
                    </span>
                  ))}
                  {pixel.active && !pixel.serverEnabled && !pixel.webEnabled && (
                    <span className="text-xs text-gray-500">No channels</span>
                  )}
                </div>
                <div className="text-gray-900 capitalize">{pixel.dataSharing}</div>
                <div className="relative justify-self-end">
                  <button
                    type="button"
                    aria-label={`Actions for ${pixel.name}`}
                    aria-expanded={openPixelMenu === pixel.id}
                    disabled={saving}
                    onClick={() =>
                      setOpenPixelMenu((current) => current === pixel.id ? "" : pixel.id)
                    }
                    className="text-gray-400 hover:text-gray-700 transition-colors disabled:opacity-50"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  {openPixelMenu === pixel.id && (
                    <div className="absolute right-0 top-full z-10 mt-1 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenPixelMenu("");
                          updatePixel(pixel.id, { active: !pixel.active });
                        }}
                        className="w-full px-3 py-2 text-left text-sm text-gray-800 hover:bg-gray-50"
                      >
                        {pixel.active ? "Disable pixel" : "Enable pixel"}
                      </button>
                      {pixel.provider === "custom" && (
                        <button
                          type="button"
                          onClick={() => deletePixel(pixel.id)}
                          className="w-full px-3 py-2 text-left text-sm text-red-700 hover:bg-gray-50"
                        >
                          Delete pixel
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {visiblePixels.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-gray-500">
                {search ? "No pixels match your search." : "No pixels configured."}
              </p>
            )}
          </div>
        </div>

        {/* Footer link */}
        <div className="text-center mt-6">
          <a href="#" className="text-sm font-medium text-gray-900 hover:underline">
            Learn more about pixels
          </a>
        </div>
      </div>

      {addModalOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={addCustomPixel}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Add custom pixel</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setAddModalOpen(false)}
                className="text-gray-500 hover:text-gray-900"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mb-4 text-sm text-gray-500">
              Save pixel metadata and channel preferences. This does not install tracking code or send events.
            </p>
            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Pixel name</span>
              <input
                required
                maxLength={80}
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Pixel ID</span>
              <input
                required
                maxLength={160}
                value={draftPixelId}
                onChange={(event) => setDraftPixelId(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="mb-4 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Data sharing</span>
              <select
                value={draftDataSharing}
                onChange={(event) => setDraftDataSharing(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="standard">Standard</option>
                <option value="optimized">Optimized</option>
              </select>
            </label>
            <div className="mb-5 flex gap-5">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={draftWebEnabled}
                  onChange={(event) => setDraftWebEnabled(event.target.checked)}
                />
                Web
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={draftServerEnabled}
                  onChange={(event) => setDraftServerEnabled(event.target.checked)}
                />
                Server
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !draftName.trim() || !draftPixelId.trim()}
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Add pixel"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
