import { useEffect, useState } from "react";
import {
  Lock,
  FileBadge2,
  Cookie,
  FileSpreadsheet,
  AlertTriangle,
  Shield,
  Mail,
  ShieldCheck,
  Info,
  X,
} from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const PRIVACY_ITEMS = [
  {
    label: "Privacy policy",
    description: "Policy status is shown for reference.",
    icon: FileBadge2,
  },
  {
    label: "Cookie banner",
    description: "Requirements depend on the regions you sell in.",
    icon: Cookie,
  },
  {
    label: "Data sharing opt out page",
    description: "An opt-out page may be required in some regions.",
    icon: FileSpreadsheet,
  },
];

const MARKETING_ITEMS = [
  {
    key: "checkoutMarketingEnabled",
    label: "E-mail and SMS marketing in checkout",
    description: "Ask your customers for their marketing preferences",
    icon: Mail,
  },
  {
    key: "marketingDoubleOptInEnabled",
    label: "Double opt-in for marketing",
    description: "Ask your customers to confirm their contact details",
    icon: ShieldCheck,
  },
];

const DEFAULT_PRIVACY_SETTINGS = {
  networkIntelligenceEnabled: true,
  checkoutMarketingEnabled: true,
  marketingDoubleOptInEnabled: false,
};

function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-gray-900" : "bg-gray-200"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function CustomerPrivacyPage() {
  const [privacySettings, setPrivacySettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (active) {
          setPrivacySettings({
            ...DEFAULT_PRIVACY_SETTINGS,
            ...settings.customerPrivacy,
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load customer privacy settings.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateSetting = async (field, value) => {
    const previousSettings = privacySettings;
    setPrivacySettings((current) => ({ ...current, [field]: value }));
    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        customerPrivacy: { [field]: value },
      });
      setPrivacySettings({
        ...DEFAULT_PRIVACY_SETTINGS,
        ...settings.customerPrivacy,
      });
      setSaveMessage("Saved");
    } catch (requestError) {
      setPrivacySettings(previousSettings);
      setError(requestError.message || "Could not save customer privacy settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !privacySettings) {
    return (
      <div
        role={error ? "alert" : undefined}
        className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700"
      >
        {error || "Loading customer privacy settings..."}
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
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-5 h-5 text-gray-900" />
          <h1 className="text-xl font-semibold text-gray-900">
            Customer privacy
          </h1>
          {(saving || saveMessage) && (
            <span role="status" className="ml-auto text-xs text-green-700">
              {saving ? "Saving..." : saveMessage}
            </span>
          )}
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <p className="mb-4 text-sm text-gray-500">
          Preferences are saved for this store. They do not currently control storefront tracking, cookie behavior, or marketing message delivery.
        </p>

        {/* Privacy settings card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">
            Privacy settings
          </h2>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {PRIVACY_ITEMS.map(({ label, description, icon: Icon }, i) => (
              <div
                key={label}
                className={`w-full flex items-start gap-3 px-4 py-3.5 text-sm ${
                  i !== PRIVACY_ITEMS.length - 1
                    ? "border-b border-gray-200"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                <div className="flex-1 text-left">
                  <p className="font-medium text-gray-900">{label}</p>
                  <p className="text-gray-500">{description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full px-2.5 py-1 shrink-0">
                  Informational
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-orange-50 border border-orange-100 rounded-lg px-4 py-3 mt-3">
            <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
            <p className="text-sm text-orange-800">
              Review whether your store needs a page for visitors to opt out
              of data sharing.
            </p>
          </div>
        </div>

        {/* Shopify Network Intelligence card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <div className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3 mb-4">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-gray-700 shrink-0" />
              <span className="text-sm font-medium text-gray-900">
                Shopify Network Intelligence
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full px-2.5 py-1">
                {privacySettings.networkIntelligenceEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>
            <Toggle
              checked={privacySettings.networkIntelligenceEnabled}
              onChange={(value) => updateSetting("networkIntelligenceEnabled", value)}
              disabled={saving}
              label="Shopify Network Intelligence"
            />
          </div>

          <p className="text-sm text-gray-500">
            Save your preference for reference. This setting does not enable or disable a data-sharing integration.
          </p>
        </div>

        {/* Marketing settings card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <div className="flex items-center gap-1.5 mb-4">
            <h2 className="text-sm font-semibold text-gray-900">
              Marketing settings
            </h2>
            <span className="w-3.5 h-3.5 rounded-full border border-gray-400 text-gray-400 flex items-center justify-center text-[10px]">
              i
            </span>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {MARKETING_ITEMS.map(({ key, label, description, icon: Icon }, i) => (
              <div
                key={label}
                className={`w-full flex items-start gap-3 px-4 py-3.5 text-sm ${
                  i !== MARKETING_ITEMS.length - 1
                    ? "border-b border-gray-200"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                <div className="flex-1 text-left">
                  <p className="font-medium text-gray-900">{label}</p>
                  <p className="text-gray-500">{description}</p>
                </div>
                <Toggle
                  checked={privacySettings[key]}
                  onChange={(value) => updateSetting(key, value)}
                  disabled={saving}
                  label={label}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Data storage hosting location card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <div className="flex items-center gap-1.5 mb-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Data storage hosting location
            </h2>
            <Info className="w-3.5 h-3.5 text-gray-400" />
          </div>

          <p className="rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-500">
            Hosting location is not configured in this application.
          </p>
        </div>

        {/* Footer note */}
        <p className="text-sm text-gray-500 mt-6">
          Recommended privacy settings are for your convenience. Compliance
          with laws and regulations is your responsibility.{" "}
          <a href="#" className="underline hover:text-gray-900">
            Learn more
          </a>
        </p>
      </div>
    </div>
  );
}
