import {
  Home,
  Store,
  ChevronRight,
  X,
  Archive,
  Tag,
  GitBranch,
  HelpCircle,
  Code,
  Keyboard,
  History,
} from "lucide-react";
import { useEffect, useState } from "react";
import BusinessDetails from "./BusinessDetails";
import StoreContactDetails from "./StoreContactDetails";
import StoreAddressRow from "./StoreAddressRow";
import { DEFAULT_ADDRESS } from "./storeAddressDefaults";
import StoreDefaults from "./StoreDefaults";
import OrderProcessing from "./OrderProcessing";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

function mergeSettings(current, patch) {
  const merged = { ...current };
  for (const [key, value] of Object.entries(patch)) {
    merged[key] =
      value && typeof value === "object" && !Array.isArray(value)
        ? { ...current[key], ...value }
        : value;
  }
  return merged;
}

export default function ShopifyGeneralSettings() {
  const [showStoreContactDetails, setShowStoreContactDetails] = useState(false);
  const [showStoreAddress, setShowStoreAddress] = useState(false);
  const [settings, setSettings] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load store settings.");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveSettings = async (patch) => {
    setSettings((current) => mergeSettings(current, patch));
    setSaveStatus("Saving...");
    try {
      await updateGeneralStoreSettingsRequest(patch);
      setSaveStatus("Saved");
      return true;
    } catch (error) {
      setSaveStatus(error.message || "Could not save settings.");
      return false;
    }
  };

  if (!settings) {
    return (
      <div className="flex-1 min-w-0 min-h-220 bg-[#f0efed] p-10 text-sm text-gray-700">
        {loadError || "Loading store settings..."}
      </div>
    );
  }

  if (showStoreContactDetails) {
    return (
      <StoreContactDetails
        settings={settings}
        onSave={saveSettings}
        onBack={() => setShowStoreContactDetails(false)}
      />
    );
  }

  const addressSummary = [
    [settings.address.address, settings.address.apartment].filter(Boolean).join(", "),
    [settings.address.city, settings.address.postal].filter(Boolean).join(" "),
    settings.address.country,
  ]
    .filter(Boolean)
    .join(", ");
  const createdAt = new Date(settings.createdAt);
  const createdAtLabel = Number.isNaN(createdAt.valueOf())
    ? "Unknown"
    : createdAt.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  return (
    <div className="flex-1 min-w-0 w-full h-full justify-center items-center min-h-220 bg-[#f0efed] text-gray-900 font-sans">
      {showStoreAddress && (
        <StoreAddressRow
          address={settings.address || DEFAULT_ADDRESS}
          onSave={(address) => saveSettings({ address })}
          onBack={() => setShowStoreAddress(false)}
        />
      )}

      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
        style={{ position: "fixed", top: "80px", right: "24px", zIndex: 9999 }}
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="w-full relative overflow-y-auto">
        <div className="max-w-180 ml-auto mr-10 px-10 py-8">
          <div className="flex items-center gap-2.5 mb-6">
            <Home size={20} strokeWidth={1.75} />
            <h1 className="text-xl font-semibold">General</h1>
            <span
              aria-live="polite"
              className={`ml-auto text-xs ${
                saveStatus.includes("Could not") || saveStatus.includes("Invalid")
                  ? "text-red-600"
                  : "text-gray-500"
              }`}
            >
              {saveStatus}
            </span>
          </div>

          <BusinessDetails
            details={settings.businessDetails}
            onUpdate={(businessDetails) =>
              saveSettings({ businessDetails })
            }
          />

          {/* Store contact details */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 mb-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">
              Store contact details
            </h2>

            <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setShowStoreContactDetails(true)}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <Store size={17} className="text-gray-500" strokeWidth={1.75} />
                  <div className="leading-tight">
                    <div className="text-sm text-gray-900">{settings.storeName}</div>
                    <div className="text-sm text-gray-500">
                      {settings.contact.email} &middot; {settings.contact.phone || "Add a phone number"}
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>

              <button
                type="button"
                onClick={() => setShowStoreAddress(true)}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div
                    role="img"
                    aria-label="Pakistan flag"
                    className="w-8 h-6 rounded-sm overflow-hidden flex items-center justify-center bg-green-800"
                  >
                    <span className="text-white text-[10px]">☾</span>
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm text-gray-900">Store address</div>
                    <div className="text-sm text-gray-500">{addressSummary}</div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>

              <div className="flex items-center justify-between px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <Code size={17} className="text-gray-500" strokeWidth={1.75} />
                  <div className="leading-tight">
                    <div className="text-sm text-gray-900">Development store</div>
                    <div className="text-sm text-gray-500">
                      Created at {createdAtLabel} &bull; Physical inventory
                      preview
                    </div>
                  </div>
                </div>
                <a
                  href="https://shopify.dev/changelog/physical-inventory-feature-preview"
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-sm font-medium text-gray-900 border border-gray-300 rounded-lg px-3 py-1 shadow-sm hover:bg-gray-50"
                >
                  View release notes
                </a>
              </div>
            </div>
          </section>

          <StoreDefaults
            defaults={settings.defaults}
            onChangeCurrency={(currency) =>
              saveSettings({ defaults: { currency } })
            }
            onChangeFormatting={(currencyFormat) =>
              saveSettings({ defaults: { currencyFormat } })
            }
            onChangeDefault={(field, value) =>
              saveSettings({ defaults: { [field]: value } })
            }
          />

          {/* Order ID format */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 mt-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">
              Order ID format
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Shown on the order page, customer pages, and customer order
              notifications to identify order
            </p>

            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <label className="block text-sm text-gray-900 mb-1.5">
                  Prefix
                </label>
                <input
                  value={settings.orderIdFormat.prefix}
                  onChange={(event) =>
                    setSettings((current) =>
                      mergeSettings(current, {
                        orderIdFormat: {
                          ...current.orderIdFormat,
                          prefix: event.target.value,
                        },
                      }),
                    )
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800/20"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-900 mb-1.5">
                  Suffix
                </label>
                <input
                  value={settings.orderIdFormat.suffix}
                  onChange={(event) =>
                    setSettings((current) =>
                      mergeSettings(current, {
                        orderIdFormat: {
                          ...current.orderIdFormat,
                          suffix: event.target.value,
                        },
                      }),
                    )
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800/20"
                />
              </div>
            </div>

            <p className="text-sm text-gray-500">
              Your order ID will appear as {settings.orderIdFormat.prefix}1001{settings.orderIdFormat.suffix},{" "}
              {settings.orderIdFormat.prefix}1002{settings.orderIdFormat.suffix}, ...
            </p>
            <button
              type="button"
              onClick={() => saveSettings({ orderIdFormat: settings.orderIdFormat })}
              className="mt-3 rounded-lg bg-gray-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-black"
            >
              Save order ID format
            </button>
          </section>

          <OrderProcessing
            defaultValue={settings.orderProcessing}
            onChange={(orderProcessing) => saveSettings({ orderProcessing })}
          />

          {/* Store assets */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 mt-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">
              Store assets
            </h2>

            <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <Archive size={17} className="text-gray-500" strokeWidth={1.75} />
                  <div className="leading-tight">
                    <div className="text-sm text-gray-900">Metafields</div>
                    <div className="text-sm text-gray-500">
                      Available in themes and configurable for Storefront API
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </div>

              <div className="flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <Tag size={17} className="text-gray-500" strokeWidth={1.75} />
                  <div className="leading-tight">
                    <div className="text-sm text-gray-900">Brand</div>
                    <div className="text-sm text-gray-500">
                      Integrate brand assets across sales channels, themes and
                      apps
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            </div>
          </section>

          {/* Resources */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 mt-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">
              Resources
            </h2>

            <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden mb-3">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <GitBranch size={17} className="text-gray-500" strokeWidth={1.75} />
                  <span className="text-sm text-gray-900">Change log</span>
                </div>
                <button className="text-sm border border-gray-300 rounded-full px-3.5 py-1.5 hover:bg-gray-50">
                  View change log
                </button>
              </div>

              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <HelpCircle size={17} className="text-gray-500" strokeWidth={1.75} />
                  <span className="text-sm text-gray-900">
                    Shopify Help Center
                  </span>
                </div>
                <button className="text-sm border border-gray-300 rounded-full px-3.5 py-1.5 hover:bg-gray-50">
                  Get help
                </button>
              </div>

              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <Code size={17} className="text-gray-500" strokeWidth={1.75} />
                  <span className="text-sm text-gray-900">
                    Hire a Shopify Partner
                  </span>
                </div>
                <button className="text-sm border border-gray-300 rounded-full px-3.5 py-1.5 hover:bg-gray-50">
                  Hire a Partner
                </button>
              </div>
            </div>

            <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <Keyboard size={17} className="text-gray-500" strokeWidth={1.75} />
                  <span className="text-sm text-gray-900">
                    Keyboard shortcuts
                  </span>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </div>

              <div className="flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center gap-3">
                  <History size={17} className="text-gray-500" strokeWidth={1.75} />
                  <span className="text-sm text-gray-900">
                    Store activity log
                  </span>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            </div>
          </section>

          {/* Transfer store */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 mt-5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-gray-900">
                Transfer store
              </h2>
              <span className="text-sm text-gray-900 underline cursor-pointer">
                Manage
              </span>
            </div>
            <p className="text-sm text-gray-500">
              Move this store into an organization or transfer to an external
              owner.{" "}
              <span className="underline cursor-pointer">Learn more</span>
            </p>
          </section>

          <p className="text-sm text-gray-500 mt-6 mb-6">
            To change your user level time zone and language visit your{" "}
            <span className="underline cursor-pointer">account settings</span>
          </p>
        </div>
      </div>
    </div>
  );
}