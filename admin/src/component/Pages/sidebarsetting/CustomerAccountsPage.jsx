import { useEffect, useState } from "react";
import {
  User,
  LogIn,
  Info,
  ImageIcon,
  Lock,
  Undo2,
  CreditCard,
  Globe,
  X,
} from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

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

export default function CustomerAccountsPage() {
  const [customerAccounts, setCustomerAccounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (active) {
          setCustomerAccounts(settings.customerAccounts);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load customer account settings.");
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
    const previous = customerAccounts;
    setCustomerAccounts((current) => ({ ...current, [field]: value }));
    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        customerAccounts: { [field]: value },
      });
      setCustomerAccounts(settings.customerAccounts);
      setSaveMessage("Saved");
    } catch (requestError) {
      setCustomerAccounts(previous);
      setError(requestError.message || "Could not save customer account settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !customerAccounts) {
    return (
      <div className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700">
        {error || "Loading customer account settings..."}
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
          <User className="w-5 h-5 text-gray-900" />
          <h1 className="text-xl font-semibold text-gray-900">
            Customer accounts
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

        {/* Sign-in links card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">
            Sign-in links
          </h2>
          <div className="flex items-center gap-3 border border-gray-200 rounded-lg px-4 py-3">
            <LogIn className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                Show sign-in links
              </p>
              <p className="text-sm text-gray-500">
                Show sign-in links in the header of online store and at
                checkout
              </p>
            </div>
            <Toggle
              checked={customerAccounts.signInLinks}
              onChange={(value) => updateSetting("signInLinks", value)}
              disabled={saving}
              label="Show sign-in links"
            />
          </div>
        </div>

        {/* Customer accounts card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <div className="flex items-center gap-1.5 mb-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Customer accounts
            </h2>
            <Info className="w-3.5 h-3.5 text-gray-400" />
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Configurations */}
            <div className="flex items-start gap-3 px-4 py-3.5 border-b border-gray-200">
              <ImageIcon className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Configurations
                </p>
                <p className="text-sm text-gray-500">
                  Configure apps, branding, and features for checkout and
                  customer accounts
                </p>
              </div>
              <button className="text-sm font-medium text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 hover:bg-gray-50 transition-colors shrink-0">
                Customize
              </button>
            </div>

            {/* Authentication */}
            <div className="flex items-start gap-3 px-4 py-3.5 border-b border-gray-200">
              <Lock className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Authentication
                </p>
                <p className="text-sm text-gray-500">
                  Manage sign-in methods and account access
                </p>
              </div>
              <button className="text-sm font-medium text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 hover:bg-gray-50 transition-colors shrink-0">
                Manage
              </button>
            </div>

            {/* Self-serve returns */}
            <div className="flex items-start gap-3 px-4 py-3.5 border-b border-gray-200">
              <Undo2 className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Self-serve returns and cancellations
                </p>
                <p className="text-sm text-gray-500">
                  Set conditions and fees with{" "}
                  <a href="#" className="underline hover:text-gray-900">
                    return and cancellation rules
                  </a>
                </p>
              </div>
              <Toggle
                checked={customerAccounts.selfServeReturns}
                onChange={(value) => updateSetting("selfServeReturns", value)}
                disabled={saving}
                label="Self-serve returns and cancellations"
              />
            </div>

            {/* Store credit */}
            <div className="flex items-start gap-3 px-4 py-3.5 border-b border-gray-200">
              <CreditCard className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Store credit
                </p>
                <p className="text-sm text-gray-500">
                  Allow customers to see and spend store credit
                </p>
              </div>
              <Toggle
                checked={customerAccounts.storeCredit}
                onChange={(value) => updateSetting("storeCredit", value)}
                disabled={saving}
                label="Store credit"
              />
            </div>

            {/* URL */}
            <div className="flex items-start gap-3 px-4 py-3.5">
              <Globe className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">URL</p>
                <p className="text-sm text-gray-500">
                  Use this URL anywhere you'd like customers to access
                  customer accounts
                </p>
              </div>
              <button className="text-sm font-medium text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 hover:bg-gray-50 transition-colors shrink-0 whitespace-nowrap">
                Change domain
              </button>
            </div>
          </div>

          <div className="bg-gray-100 rounded-lg px-4 py-3 mt-4">
            <p className="text-sm text-gray-600">
              https://shopify.com/66985066589/account
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
