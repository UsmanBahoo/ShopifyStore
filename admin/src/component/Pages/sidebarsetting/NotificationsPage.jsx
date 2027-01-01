import { useEffect, useState } from "react";
import {
  Bell,
  Code2,
  Copy,
  Package,
  Shield,
  User,
  Users,
  X,
} from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const DEFAULT_NOTIFICATIONS = {
  senderEmail: "",
  customerNotificationsEnabled: true,
  staffNotificationsEnabled: true,
  fulfillmentNotificationsEnabled: false,
};

const NOTIFICATION_TYPES = [
  {
    key: "customerNotificationsEnabled",
    label: "Customer notifications",
    description: "Notify customers about order and account events",
    Icon: User,
  },
  {
    key: "staffNotificationsEnabled",
    label: "Staff notifications",
    description: "Notify staff members about new order events",
    Icon: Users,
  },
  {
    key: "fulfillmentNotificationsEnabled",
    label: "Fulfillment request notification",
    description: "Notify your fulfillment service provider when an order is fulfilled",
    Icon: Package,
  },
];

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

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(null);
  const [senderEmailDraft, setSenderEmailDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!active) return;
        const savedNotifications = {
          ...DEFAULT_NOTIFICATIONS,
          ...settings.notifications,
          senderEmail:
            settings.notifications?.senderEmail || settings.contact?.email || "",
        };
        setNotifications(savedNotifications);
        setSenderEmailDraft(savedNotifications.senderEmail);
        setLoaded(true);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load notification settings.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistNotification = async (field, value) => {
    const previousNotifications = notifications;
    setNotifications((current) => ({ ...current, [field]: value }));
    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        notifications: { [field]: value },
      });
      setNotifications(settings.notifications);
      setSenderEmailDraft(settings.notifications.senderEmail);
      setSaveMessage("Saved");
      return true;
    } catch (requestError) {
      setNotifications(previousNotifications);
      setError(requestError.message || "Could not save notification settings.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveSenderEmail = async (event) => {
    event.preventDefault();
    await persistNotification("senderEmail", senderEmailDraft.trim());
  };

  if (loading || !loaded) {
    return (
      <div
        role={error ? "alert" : undefined}
        className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700"
      >
        {error || "Loading notification settings..."}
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
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-gray-900" />
          <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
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

        <p className="mb-4 text-sm text-gray-600">
          These values are saved as store preferences. They do not change email delivery, DNS authentication, or webhook behavior.
        </p>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <form onSubmit={saveSenderEmail} className="p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">
              Sender email
            </h2>
            <p className="text-sm text-gray-500 mb-3">
              The sender address configured for your store
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                required
                maxLength={254}
                value={senderEmailDraft}
                onChange={(event) => setSenderEmailDraft(event.target.value)}
                className="min-w-0 flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-300"
              />
              <button
                type="submit"
                disabled={saving || !senderEmailDraft.trim()}
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </form>

          <div className="mx-6 mb-4 border border-gray-200 rounded-lg overflow-hidden">
            <div className="flex items-start gap-3 px-4 py-3.5 border-b border-gray-200">
              <Copy className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Email domain authentication
                </p>
                <p className="text-sm text-gray-500">
                  DNS authentication is not checked or configured by this application.
                </p>
              </div>
              <span className="inline-flex items-center text-xs font-medium text-gray-700 bg-gray-100 rounded-full px-2.5 py-1 shrink-0">
                Not checked
              </span>
            </div>

            <div className="flex items-start gap-3 px-4 py-3.5">
              <Shield className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  DMARC record setup
                </p>
                <p className="text-sm text-gray-500">
                  DNS instructions and verification are not available here.
                </p>
              </div>
              <span className="text-xs font-medium text-gray-700 bg-gray-100 rounded-full px-2.5 py-1 shrink-0">
                Not configured
              </span>
            </div>
          </div>

          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Sender email preferences saved here are not connected to the server's current email provider configuration.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mt-6">
          {NOTIFICATION_TYPES.map(({ key, label, description, Icon }, index) => (
            <div
              key={key}
              className={`flex items-start gap-3 px-6 py-4 ${
                index !== NOTIFICATION_TYPES.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              <Icon className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{label}</p>
                <p className="text-sm text-gray-500">{description}</p>
              </div>
              <Toggle
                checked={notifications[key]}
                onChange={(value) => persistNotification(key, value)}
                disabled={saving}
                label={label}
              />
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mt-6">
          <div className="flex items-start gap-3 px-6 py-4">
            <Code2 className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Webhooks</p>
              <p className="text-sm text-gray-500">
                Webhook endpoints and event delivery are not configured in this application.
              </p>
            </div>
            <span className="text-xs font-medium text-gray-700 bg-gray-100 rounded-full px-2.5 py-1 shrink-0">
              Unavailable
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
