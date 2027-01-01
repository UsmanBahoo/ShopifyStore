import { Share2, ArrowUpDown, MoreHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

function OnlineStoreIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
        <path d="M4 3h16l1.5 5H2.5L4 3zM3 9h18v11a1 1 0 01-1 1H4a1 1 0 01-1-1V9zm5 2v3h8v-3H8z" />
      </svg>
    </div>
  );
}

function GoogleIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-4 h-4">
        <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.44H12v4.62h6.47a5.53 5.53 0 01-2.4 3.63v3h3.89c2.27-2.09 3.57-5.17 3.57-8.81z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.89-3c-1.08.73-2.46 1.16-4.06 1.16-3.12 0-5.77-2.11-6.71-4.94H1.28v3.1A11.997 11.997 0 0012 24z" />
        <path fill="#FBBC05" d="M5.29 14.3a7.2 7.2 0 010-4.6v-3.1H1.28a12 12 0 000 10.8l4.01-3.1z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.28 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z" />
      </svg>
    </div>
  );
}

function MetaIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-blue-600">
        <path d="M6.5 4C3.5 4 1 8 1 12.5S3.5 21 6.5 21c1.8 0 3.2-1.3 4.5-3.2.6.9 1.2 1.7 1.9 2.3.5-.4 1-1 1.4-1.6-.9-.8-1.7-1.9-2.4-3-1.1-1.7-2-3.7-2.8-5.5-.6-1.3-1.5-2-2.6-2C4.6 8 3 10 3 12.5S4.6 17 6.5 17c1 0 1.9-.6 2.7-1.7-.5-.9-1-1.9-1.5-3-.3-.7-.6-1.5-1.2-1.5-.7 0-1 1-1 2.2s.3 2.2 1 2.2M17.5 4c-1.1 0-2 .7-2.6 2-.8 1.8-1.7 3.8-2.8 5.5-.7 1.1-1.5 2.2-2.4 3 .4.6.9 1.2 1.4 1.6.7-.6 1.3-1.4 1.9-2.3C14.3 19.7 15.7 21 17.5 21c3 0 5.5-4 5.5-8.5S20.5 4 17.5 4m0 4c-.6 0-.9.8-1.2 1.5-.5 1.1-1 2.1-1.5 3 .8 1.1 1.7 1.7 2.7 1.7 1.9 0 3.5-2 3.5-4.5S19.4 5.2 17.5 5.2c-.9 0-1.6.6-2.1 1.5" />
      </svg>
    </div>
  );
}

function POSIcon() {
  return (
    <div className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-blue-500">
        <path d="M6 2l1.5 3h9L18 2h2l-2 4v14a1 1 0 01-1 1H7a1 1 0 01-1-1V6L4 2h2zm3 6a3 3 0 006 0H9z" />
      </svg>
    </div>
  );
}

const CHANNEL_ICONS = {
  "online-store": OnlineStoreIcon,
  "google-youtube": GoogleIcon,
  "facebook-instagram": MetaIcon,
  "point-of-sale": POSIcon,
};

export default function SalesChannelsPage() {
  const [channels, setChannels] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [sortAscending, setSortAscending] = useState(true);

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!Array.isArray(settings.salesChannels?.entries)) {
          throw new Error("Sales channel catalog is unavailable.");
        }
        if (active) setChannels(settings.salesChannels.entries);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load sales channels.");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveChannels = async () => {
    setIsSaving(true);
    setSaveStatus("Saving...");
    try {
      const saved = await updateGeneralStoreSettingsRequest({
        salesChannels: {
          entries: channels.map(({ id, listed }) => ({ id, listed })),
        },
      });
      if (!Array.isArray(saved.salesChannels?.entries)) {
        throw new Error("The server did not return the saved sales channel catalog.");
      }
      setChannels(saved.salesChannels.entries);
      setSaveStatus("Saved");
    } catch (error) {
      setSaveStatus(error.message || "Could not save sales channel settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleListed = (channelId) => {
    setChannels((current) =>
      current.map((channel) =>
        channel.id === channelId ? { ...channel, listed: !channel.listed } : channel,
      ),
    );
    setSaveStatus("");
  };

  const sortedChannels = useMemo(
    () =>
      channels
        ? [...channels].sort((a, b) =>
            sortAscending
              ? a.name.localeCompare(b.name)
              : b.name.localeCompare(a.name),
          )
        : [],
    [channels, sortAscending],
  );

  const statusIsError =
    Boolean(saveStatus) && saveStatus !== "Saved" && saveStatus !== "Saving...";

  if (!channels) {
    return (
      <div className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700">
        {loadError || "Loading sales channels..."}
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
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">Sales channels</h1>
          </div>
          <div className="flex items-center gap-3">
            <span
              aria-live="polite"
              className={`text-xs ${statusIsError ? "text-red-600" : "text-gray-600"}`}
            >
              {saveStatus}
            </span>
            <button
              type="button"
              disabled
              title="External channel integrations are not enabled"
              className="text-sm font-medium text-gray-500 bg-gray-200 rounded-full px-4 py-1.5 cursor-not-allowed"
            >
              App Store unavailable
            </button>
            <button
              type="button"
              onClick={saveChannels}
              disabled={isSaving}
              className="text-sm font-medium text-white bg-gray-900 rounded-full px-4 py-1.5 hover:bg-gray-800 disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          This catalog is saved per store for reference only. Listing or hiding a channel does not
          connect a provider, publish products, or change checkout.
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
            <span className="text-sm font-medium px-3 py-1.5 rounded-md bg-white text-gray-900 shadow-sm">
              Catalog ({channels.length})
            </span>
            <button
              type="button"
              aria-label={`Sort by name ${sortAscending ? "descending" : "ascending"}`}
              onClick={() => setSortAscending((current) => !current)}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          {sortedChannels.map((channel, index) => {
            const Icon = CHANNEL_ICONS[channel.id];
            return (
              <div
                key={channel.id}
                className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                  index !== sortedChannels.length - 1 ? "border-b border-gray-200" : ""
                }`}
              >
                {Icon && <Icon />}
                <span className="text-sm font-medium text-gray-900 flex-1">{channel.name}</span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    channel.listed ? "bg-gray-100 text-gray-700" : "bg-gray-50 text-gray-500"
                  }`}
                >
                  {channel.listed ? "Listed" : "Hidden"}
                </span>
                <button
                  type="button"
                  aria-label={`${channel.listed ? "Hide" : "List"} ${channel.name}`}
                  title={`${channel.listed ? "Hide" : "List"} in catalog`}
                  disabled={isSaving}
                  onClick={() => toggleListed(channel.id)}
                  className="text-gray-400 hover:text-gray-700 transition-colors disabled:opacity-50"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">No external sales channel integrations are connected.</p>
        </div>
      </div>
    </div>
  );
}
