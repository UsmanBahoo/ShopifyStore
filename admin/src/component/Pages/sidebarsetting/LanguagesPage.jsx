import { useEffect, useMemo, useState } from "react";
import { Download, Languages as LanguagesIcon, Plus, Star, Trash2, X } from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const LANGUAGE_CODES = [
  "ar",
  "bn",
  "de",
  "en",
  "es",
  "fa",
  "fr",
  "hi",
  "id",
  "it",
  "ja",
  "ko",
  "ms",
  "nl",
  "pa",
  "pt",
  "ru",
  "sw",
  "th",
  "tr",
  "ur",
  "vi",
  "zh",
];
const LANGUAGE_NAMES = new Intl.DisplayNames(["en"], { type: "language" });
const DEFAULT_LOCALES = [{ code: "en" }];

function languageName(code) {
  return LANGUAGE_NAMES.of(code) || code.toUpperCase();
}

export default function LanguagesPage() {
  const [locales, setLocales] = useState([]);
  const [storeDomain, setStoreDomain] = useState("");
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!active) return;
        const savedLocales = settings.languages?.locales;
        setLocales(Array.isArray(savedLocales) ? savedLocales : DEFAULT_LOCALES);
        setStoreDomain(settings.storeDomain || "");
        setLoaded(true);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load language settings.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableLanguages = useMemo(() => {
    const configuredCodes = new Set(locales.map(({ code }) => code));
    return LANGUAGE_CODES
      .filter((code) => !configuredCodes.has(code))
      .map((code) => ({ code, name: languageName(code) }));
  }, [locales]);

  const persistLocales = async (nextLocales) => {
    const previousLocales = locales;
    setLocales(nextLocales);
    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        languages: { locales: nextLocales },
      });
      setLocales(settings.languages.locales);
      setSaveMessage("Saved");
      return true;
    } catch (requestError) {
      setLocales(previousLocales);
      setError(requestError.message || "Could not save language settings.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addLanguage = async (event) => {
    event.preventDefault();
    if (!selectedCode) return;
    if (await persistLocales([...locales, { code: selectedCode }])) {
      setSelectedCode("");
      setAddModalOpen(false);
    }
  };

  const removeLanguage = (code) => {
    if (code === "en") return;
    return persistLocales(locales.filter((locale) => locale.code !== code));
  };

  if (loading || !loaded) {
    return (
      <div
        role={error ? "alert" : undefined}
        className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700"
      >
        {error || "Loading language settings..."}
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
            <LanguagesIcon className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">Languages</h1>
          </div>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            disabled={saving || availableLanguages.length === 0}
            className="flex items-center gap-1.5 text-sm font-medium text-white bg-gray-900 rounded-full px-4 py-1.5 hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Add language
          </button>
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

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">Languages</h2>
          <p className="text-sm text-gray-500 mb-4">
            Added languages are saved as configuration only. Translations, publishing, and language-specific domains are not configured here.
          </p>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="grid grid-cols-[1.5fr_1.5fr_1.5fr_auto] px-4 py-2 bg-gray-50 text-sm text-gray-500 font-medium">
              <div>Language</div>
              <div>Status</div>
              <div>Domain</div>
              <div />
            </div>

            {locales.map(({ code }, index) => {
              const isDefault = code === "en";
              return (
                <div
                  key={code}
                  className={`grid grid-cols-[1.5fr_1.5fr_1.5fr_auto] items-center px-4 py-3 text-sm ${
                    index !== locales.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  <div>
                    <p className="text-gray-900">{languageName(code)}</p>
                    <p className="text-gray-500">{code}</p>
                  </div>
                  <div>
                    <span className={`inline-flex items-center text-xs font-medium rounded-full px-2.5 py-1 ${
                      isDefault
                        ? "text-green-800 bg-green-100"
                        : "text-amber-800 bg-amber-100"
                    }`}>
                      {isDefault ? "Default" : "Not published"}
                    </span>
                  </div>
                  <div className="text-sm text-gray-700">
                    {isDefault ? storeDomain || "Store domain" : "Not assigned"}
                  </div>
                  <div>
                    {!isDefault && (
                      <button
                        type="button"
                        aria-label={`Remove ${languageName(code)}`}
                        title={`Remove ${languageName(code)}`}
                        disabled={saving}
                        onClick={() => removeLanguage(code)}
                        className="w-8 h-8 flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-50 hover:text-red-700 disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mt-6 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-white" strokeWidth={2}>
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M7 8h10M7 12h6" />
              <path d="M15 16l2 2 4-4" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-600">
              Shopify Translate &amp; Adapt
            </p>
            <div className="flex items-center gap-1 text-sm text-gray-700">
              4.5 <Star className="w-3.5 h-3.5 fill-gray-400 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500">
              Translate your store and cater to global audiences
            </p>
          </div>
          <button
            type="button"
            disabled
            title="App installation is not supported"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 transition-colors shrink-0 bg-white opacity-50 cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            Install unavailable
          </button>
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          To change your account language,{" "}
          <a href="#" className="underline hover:text-gray-900">manage account</a>.
        </p>
      </div>

      {addModalOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={addLanguage}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Add language</h2>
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
              This adds a locale to your store settings. It does not create translations or publish the language.
            </p>
            <label className="mb-5 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Language</span>
              <select
                required
                value={selectedCode}
                onChange={(event) => setSelectedCode(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="" disabled>Select a language</option>
                {availableLanguages.map(({ code, name }) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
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
                disabled={saving || !selectedCode}
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Add language"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
