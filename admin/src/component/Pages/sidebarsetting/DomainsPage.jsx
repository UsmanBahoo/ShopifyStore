import { useEffect, useState } from "react";
import { Copy, Globe, Plus, Trash2, X } from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

export default function DomainsPage() {
  const [storeDomain, setStoreDomain] = useState("");
  const [customDomains, setCustomDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [draftDomain, setDraftDomain] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!active) return;
        setStoreDomain(settings.storeDomain || "");
        setCustomDomains(
          Array.isArray(settings.domains?.customDomains)
            ? settings.domains.customDomains
            : [],
        );
        setLoaded(true);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load domain settings.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveDomains = async (nextDomains) => {
    const previousDomains = customDomains;
    setCustomDomains(nextDomains);
    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        domains: { customDomains: nextDomains },
      });
      setCustomDomains(settings.domains.customDomains);
      setSaveMessage("Saved");
      return true;
    } catch (requestError) {
      setCustomDomains(previousDomains);
      setError(requestError.message || "Could not save domain settings.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addDomain = async (event) => {
    event.preventDefault();
    const hostname = draftDomain.trim().toLowerCase().replace(/\.$/, "");
    if (await saveDomains([...customDomains, { hostname }])) {
      setDraftDomain("");
      setAddModalOpen(false);
    }
  };

  const removeDomain = (hostname) =>
    saveDomains(customDomains.filter((domain) => domain.hostname !== hostname));

  if (loading || !loaded) {
    return (
      <div
        role={error ? "alert" : undefined}
        className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700"
      >
        {error || "Loading domain settings..."}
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
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Copy className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">Domains</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              disabled={saving}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded-full px-4 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Connect existing
            </button>
            <button
              type="button"
              disabled
              title="Domain purchases are not supported"
              className="text-sm font-medium text-white bg-gray-900 rounded-full px-4 py-1.5 opacity-50 cursor-not-allowed"
            >
              Buy new domain unavailable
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

        <p className="mb-4 text-sm text-gray-600">
          Custom domains are saved as pending verification. This app does not check DNS, configure routing, or register domains.
        </p>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-[2fr_1fr_auto] px-4 py-2 bg-gray-50 text-sm text-gray-500 font-medium">
            <div>Domain</div>
            <div>Status</div>
            <div />
          </div>

          <div className="grid grid-cols-[2fr_1fr_auto] items-center px-4 py-3 text-sm border-b border-dashed border-gray-200">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-gray-500 shrink-0" />
              <span className="text-gray-900">{storeDomain}</span>
              <span className="text-xs font-medium text-gray-600 border border-gray-300 rounded-full px-2.5 py-0.5">
                Store domain
              </span>
            </div>
            <span className="inline-flex w-fit items-center text-xs font-medium rounded-full px-2.5 py-1 text-green-800 bg-green-100">
              Connected
            </span>
            <span />
          </div>

          {customDomains.map(({ hostname }) => (
            <div
              key={hostname}
              className="grid grid-cols-[2fr_1fr_auto] items-center px-4 py-3 text-sm border-b border-dashed border-gray-200 last:border-b-0"
            >
              <div className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="text-gray-900">{hostname}</span>
              </div>
              <span className="inline-flex w-fit items-center text-xs font-medium rounded-full px-2.5 py-1 text-amber-800 bg-amber-100">
                Pending verification
              </span>
              <button
                type="button"
                aria-label={`Remove ${hostname}`}
                title={`Remove ${hostname}`}
                disabled={saving}
                onClick={() => removeDomain(hostname)}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-700 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="text-center mt-6">
          <span className="text-sm text-gray-500">
            Domain registration and DNS verification are not available here.
          </span>
        </div>
      </div>

      {addModalOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={addDomain}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Connect existing domain</h2>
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
              Enter a domain you own. It will be saved as pending verification; DNS and traffic routing are not checked or changed.
            </p>
            <label className="mb-5 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Domain name</span>
              <input
                type="text"
                required
                maxLength={253}
                value={draftDomain}
                onChange={(event) => setDraftDomain(event.target.value)}
                placeholder="www.example.com"
                autoComplete="url"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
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
                disabled={saving || !draftDomain.trim()}
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save domain"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
