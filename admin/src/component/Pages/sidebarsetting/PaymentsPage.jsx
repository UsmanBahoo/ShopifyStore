import {
  CreditCard,
  Plus,
  HandCoins,
  Wallet,
  Paintbrush,
  Gift,
  Smartphone,
  X,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const EMPTY_PAYMENTS = {
  captureMethod: "automatic",
  manualMethods: [],
  giftCardExpirationDays: 0,
  appleWalletPassesEnabled: false,
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [newManualMethod, setNewManualMethod] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!settings.payments) {
          throw new Error("Payment settings are unavailable.");
        }
        if (active) setPayments({ ...EMPTY_PAYMENTS, ...settings.payments });
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load payment settings.");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveSettings = async () => {
    setIsSaving(true);
    setSaveStatus("Saving...");
    try {
      const saved = await updateGeneralStoreSettingsRequest({
        payments: {
          captureMethod: payments.captureMethod,
          manualMethods: payments.manualMethods,
          giftCardExpirationDays: payments.giftCardExpirationDays,
          appleWalletPassesEnabled: payments.appleWalletPassesEnabled,
        },
      });
      if (!saved.payments) {
        throw new Error("The server did not return the saved payment settings.");
      }
      setPayments({ ...EMPTY_PAYMENTS, ...saved.payments });
      setSaveStatus("Saved");
    } catch (error) {
      setSaveStatus(error.message || "Could not save payment settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const addManualMethod = () => {
    const name = newManualMethod.trim();
    if (!name) return;
    if (payments.manualMethods.some((method) => method.toLowerCase() === name.toLowerCase())) {
      setSaveStatus("That manual payment method is already listed.");
      return;
    }
    if (payments.manualMethods.length >= 10) {
      setSaveStatus("You can add up to 10 manual payment methods.");
      return;
    }
    setPayments((current) => ({
      ...current,
      manualMethods: [...current.manualMethods, name],
    }));
    setNewManualMethod("");
    setSaveStatus("");
  };

  const updatePayment = (field, value) => {
    setPayments((current) => ({ ...current, [field]: value }));
    setSaveStatus("");
  };

  if (!payments) {
    return (
      <div className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700">
        {loadError || "Loading payment settings..."}
      </div>
    );
  }

  const statusIsError =
    Boolean(saveStatus) && saveStatus !== "Saved" && saveStatus !== "Saving...";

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
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-5 h-5 text-gray-900" />
          <h1 className="text-xl font-semibold text-gray-900">Payments</h1>
          <span
            aria-live="polite"
            className={`ml-auto text-xs ${statusIsError ? "text-red-600" : "text-gray-500"}`}
          >
            {saveStatus}
          </span>
        </div>

        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          These preferences are saved as store configuration only. They do not connect a payment
          provider, charge customers, change checkout payment choices, issue gift cards, or create
          Apple Wallet passes.
        </div>

        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">Payment providers</h2>
          <p className="text-sm text-gray-500 mb-4">
            No payment provider integration is available in this store yet.
          </p>
          <button
            type="button"
            disabled
            className="text-sm font-medium text-gray-500 border border-gray-300 rounded-full px-4 py-1.5 cursor-not-allowed"
          >
            Choose a provider — unavailable
          </button>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">
            Additional payment providers
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Provider connections and offsite checkout integrations are not enabled.
          </p>
          <button
            type="button"
            disabled
            className="w-full flex items-center gap-2 border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium text-gray-500 cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            Add provider — unavailable
          </button>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Payment configuration</h2>
          <div className="divide-y divide-gray-200 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3 px-4 py-3">
              <HandCoins className="w-4 h-4 text-gray-700 shrink-0" />
              <label htmlFor="payment-capture-method" className="font-medium flex-1 text-sm">
                Payment capture method
              </label>
              <select
                id="payment-capture-method"
                value={payments.captureMethod}
                disabled={isSaving}
                onChange={(event) => updatePayment("captureMethod", event.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
              >
                <option value="automatic">Automatic</option>
                <option value="manual">Manual</option>
              </select>
            </div>

            <div className="px-4 py-4">
              <div className="flex items-center gap-3">
                <Wallet className="w-4 h-4 text-gray-700 shrink-0" />
                <div className="flex-1">
                  <h3 className="font-medium text-sm">Manual payment methods</h3>
                  <p className="text-xs text-gray-500">
                    {payments.manualMethods.length} configured; saved for reference only.
                  </p>
                </div>
              </div>
              <ul className="mt-3 space-y-2">
                {payments.manualMethods.map((method, index) => (
                  <li key={`${method}-${index}`} className="flex items-center gap-2 text-sm">
                    <span className="flex-1 rounded-lg border border-gray-200 px-3 py-2">
                      {method}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${method}`}
                      disabled={isSaving}
                      onClick={() =>
                        updatePayment(
                          "manualMethods",
                          payments.manualMethods.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
                {payments.manualMethods.length === 0 && (
                  <li className="text-sm text-gray-500">No manual methods configured.</li>
                )}
              </ul>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newManualMethod}
                  maxLength={80}
                  disabled={isSaving || payments.manualMethods.length >= 10}
                  onChange={(event) => setNewManualMethod(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addManualMethod();
                    }
                  }}
                  aria-label="New manual payment method"
                  placeholder="Add a method name"
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={addManualMethod}
                  disabled={isSaving || payments.manualMethods.length >= 10 || !newManualMethod.trim()}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3">
              <Paintbrush className="w-4 h-4 text-gray-700 shrink-0" />
              <div className="flex-1">
                <h3 className="font-medium text-sm">Payment method customizations</h3>
                <p className="text-xs text-gray-500">
                  Unavailable until a payment provider is connected.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3">
              <Gift className="w-4 h-4 text-gray-700 shrink-0" />
              <label htmlFor="gift-card-expiration" className="font-medium flex-1 text-sm">
                Gift card expiration
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="gift-card-expiration"
                  type="number"
                  min="0"
                  max="3650"
                  step="1"
                  value={payments.giftCardExpirationDays}
                  disabled={isSaving}
                  onChange={(event) =>
                    updatePayment(
                      "giftCardExpirationDays",
                      event.target.value === "" ? "" : Number(event.target.value),
                    )
                  }
                  className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <span className="text-sm text-gray-500">
                  {payments.giftCardExpirationDays === 0 ? "Never" : "days"}
                </span>
              </div>
            </div>

            <label className="flex items-center gap-3 px-4 py-3 cursor-pointer">
              <Smartphone className="w-4 h-4 text-gray-700 shrink-0" />
              <span className="flex-1">
                <span className="block font-medium text-sm">Apple Wallet passes</span>
                <span className="block text-xs text-gray-500">
                  Preference only; pass generation is not enabled.
                </span>
              </span>
              <input
                type="checkbox"
                checked={payments.appleWalletPassesEnabled}
                disabled={isSaving}
                onChange={(event) =>
                  updatePayment("appleWalletPassesEnabled", event.target.checked)
                }
                className="h-4 w-4 accent-gray-900"
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={saveSettings}
              disabled={isSaving}
              className="rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-black disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save settings"}
            </button>
          </div>
        </section>

        <div className="text-center mt-6">
          <span className="text-sm text-gray-500">
            Payment processing is not configured for this store.
          </span>
        </div>
      </div>
    </div>
  );
}
