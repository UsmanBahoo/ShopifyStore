import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  CircleHelp,
  Download,
  Search,
  Settings,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const initialSettings = {
  regions: [],
  includeTaxInPrice: false,
  chargeTaxOnShipping: false,
  chargeVatOnDigitalGoods: false,
  dutiesAtCheckout: false,
};

const regions = [
  { code: "pk", flag: "🇵🇰", name: "Pakistan" },
  { code: "au", flag: "🇦🇺", name: "Australia" },
  { code: "ca", flag: "🇨🇦", name: "Canada" },
  { code: "eu", flag: "🇪🇺", name: "European Union" },
  { code: "hk", flag: "🇭🇰", name: "Hong Kong SAR" },
  { code: "il", flag: "🇮🇱", name: "Israel" },
  { code: "jp", flag: "🇯🇵", name: "Japan" },
  { code: "my", flag: "🇲🇾", name: "Malaysia" },
  { code: "nz", flag: "🇳🇿", name: "New Zealand" },
  { code: "no", flag: "🇳🇴", name: "Norway" },
  { code: "sg", flag: "🇸🇬", name: "Singapore" },
  { code: "kr", flag: "🇰🇷", name: "South Korea" },
  { code: "ch", flag: "🇨🇭", name: "Switzerland" },
  { code: "ae", flag: "🇦🇪", name: "United Arab Emirates" },
  { code: "gb", flag: "🇬🇧", name: "United Kingdom" },
];

function TaxServiceCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
            <ShieldCheck className="text-slate-500" size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Tax service integration</h3>
            <p className="text-sm text-slate-500 mt-1">
              No tax calculation or collection service is connected.
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          Not connected
        </span>
      </div>
      <button
        type="button"
        disabled
        className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-400 cursor-not-allowed"
      >
        Manage service
      </button>
    </div>
  );
}

function TaxRegionsCard({
  settings,
  onToggleRegion,
  searchTerm,
  onSearchChange,
  sortAscending,
  onSortToggle,
}) {
  const visibleRegions = useMemo(() => {
    const filtered = regions.filter((region) =>
      region.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    return filtered.sort((first, second) =>
      sortAscending
        ? first.name.localeCompare(second.name)
        : second.name.localeCompare(first.name),
    );
  }, [searchTerm, sortAscending]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="p-5 border-b border-slate-100 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">Tax region preferences</h3>
          <p className="text-sm text-slate-500 mt-1">
            Saved regions are preferences only; they do not register or collect tax.
          </p>
        </div>
        <button
          type="button"
          disabled
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-400 cursor-not-allowed"
        >
          <Download size={15} /> Tax report unavailable
        </button>
      </div>

      <div className="p-4 border-b border-slate-100 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search regions..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-400"
          />
        </div>
        <button
          type="button"
          onClick={onSortToggle}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          {sortAscending ? <ArrowDown size={15} /> : <ArrowUp size={15} />}
          Sort by region
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-155 text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-3 text-left font-medium">Region</th>
              <th className="px-5 py-3 text-left font-medium">Preference</th>
              <th className="px-5 py-3 text-left font-medium">Tax service</th>
              <th className="px-5 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRegions.map((region) => {
              const isSelected = settings.regions.includes(region.code);
              return (
                <tr key={region.code} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <span className="mr-3 text-lg">{region.flag}</span>
                    <span className="font-medium text-slate-800">{region.name}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                        isSelected
                          ? "bg-blue-50 text-blue-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {isSelected && <Check size={12} />}
                      {isSelected ? "Saved" : "Not saved"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">Not connected</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleRegion(region.code)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {isSelected ? "Remove" : "Save preference"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {visibleRegions.length === 0 && (
              <tr>
                <td colSpan="4" className="px-5 py-8 text-center text-slate-500">
                  No matching regions.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-500">
        Saving a region records a store preference only. Tax registration, calculation,
        collection, remittance, and reporting are not provided.
      </div>
    </div>
  );
}

function PreferenceCheckbox({ checked, onChange, children }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
      />
      <span className="text-sm text-slate-700">{children}</span>
    </label>
  );
}

function DutiesCard({ settings, onSettingChange }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <Truck className="text-amber-600" size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Duties and import taxes</h3>
            <p className="text-sm text-slate-500 mt-1">
              Checkout duty calculation and collection are not available.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled
          className="shrink-0 rounded-lg bg-slate-200 px-4 py-2 text-sm text-slate-400 cursor-not-allowed"
        >
          Set up unavailable
        </button>
      </div>

      <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
        <div className="flex gap-2">
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-700" />
          <div>
            <p className="text-sm font-medium text-amber-900">Product customs details unavailable</p>
            <p className="mt-1 text-sm text-amber-800">
              Country of origin and HS-code fields are not currently supported for products.
              No duty amount is calculated or collected.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-5">
        <h4 className="mb-4 text-sm font-semibold text-slate-900">Preference settings</h4>
        <div className="space-y-4">
          <PreferenceCheckbox
            checked={settings.dutiesAtCheckout}
            onChange={(value) => onSettingChange("dutiesAtCheckout", value)}
          >
            Record a preference for duties at checkout (does not enable checkout collection)
          </PreferenceCheckbox>
        </div>
      </div>
    </div>
  );
}

function TaxSettingsCard({ settings, onSettingChange }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="mb-5">
        <h3 className="font-semibold text-slate-900">Tax preferences</h3>
        <p className="text-sm text-slate-500 mt-1">
          These saved preferences do not change product prices or checkout behavior.
        </p>
      </div>
      <div className="space-y-4">
        <PreferenceCheckbox
          checked={settings.includeTaxInPrice}
          onChange={(value) => onSettingChange("includeTaxInPrice", value)}
        >
          Include tax in product prices and shipping rates (preference only)
        </PreferenceCheckbox>
        <PreferenceCheckbox
          checked={settings.chargeTaxOnShipping}
          onChange={(value) => onSettingChange("chargeTaxOnShipping", value)}
        >
          Record a preference to charge tax on shipping
        </PreferenceCheckbox>
        <PreferenceCheckbox
          checked={settings.chargeVatOnDigitalGoods}
          onChange={(value) => onSettingChange("chargeVatOnDigitalGoods", value)}
        >
          Record a preference to charge VAT on digital goods
        </PreferenceCheckbox>
      </div>
    </div>
  );
}

export default function TaxesAndDuties() {
  const [settings, setSettings] = useState(initialSettings);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((response) => {
        if (active) {
          setSettings({ ...initialSettings, ...response.taxesAndDuties });
          setLoaded(true);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load tax preferences. Please refresh and try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateSetting = (field, value) => {
    setSettings((current) => ({ ...current, [field]: value }));
    setNotice("");
  };

  const toggleRegion = (code) => {
    setSettings((current) => ({
      ...current,
      regions: current.regions.includes(code)
        ? current.regions.filter((region) => region !== code)
        : [...current.regions, code],
    }));
    setNotice("");
  };

  const saveSettings = async () => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await updateGeneralStoreSettingsRequest({
        taxesAndDuties: {
          regions: settings.regions,
          includeTaxInPrice: settings.includeTaxInPrice,
          chargeTaxOnShipping: settings.chargeTaxOnShipping,
          chargeVatOnDigitalGoods: settings.chargeVatOnDigitalGoods,
          dutiesAtCheckout: settings.dutiesAtCheckout,
        },
      });
      setSettings({ ...initialSettings, ...response.taxesAndDuties });
      setNotice("Tax and duty preferences saved.");
    } catch (requestError) {
      setError(requestError.message || "Unable to save tax preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <span>Settings</span>
          <ChevronRight size={15} />
          <span className="font-medium text-slate-800">Taxes and duties</span>
        </div>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Taxes and duties</h1>
            <p className="mt-1 text-sm text-slate-500">
              Store-scoped preferences only. This page does not calculate, collect, remit, or report taxes or duties.
            </p>
          </div>
          <button
            type="button"
            onClick={saveSettings}
            disabled={loading || !loaded || saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Settings size={16} />
            {saving ? "Saving..." : "Save preferences"}
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {notice}
          </div>
        )}
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading tax preferences...
          </div>
        ) : (
          <div className="space-y-5">
            <TaxServiceCard />
            <TaxRegionsCard
              settings={settings}
              onToggleRegion={toggleRegion}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              sortAscending={sortAscending}
              onSortToggle={() => setSortAscending((current) => !current)}
            />
            <TaxSettingsCard settings={settings} onSettingChange={updateSetting} />
            <DutiesCard settings={settings} onSettingChange={updateSetting} />

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
              <div className="flex gap-2">
                <CircleHelp size={17} className="mt-0.5 shrink-0" />
                <p>
                  These settings are saved as store preferences only. Verify tax obligations
                  with a qualified tax professional; no tax service is currently connected.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveSettings}
                disabled={!loaded || saving}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save preferences"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
