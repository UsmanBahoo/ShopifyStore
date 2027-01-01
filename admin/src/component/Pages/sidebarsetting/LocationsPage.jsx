import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  Info,
  MapPin,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const DEFAULT_LOCATIONS = [
  {
    id: "main",
    name: "Gulberg III",
    address: "Gulberg III",
    city: "Lahore",
    country: "Pakistan",
    active: true,
  },
];

export default function LocationsPage() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [descending, setDescending] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftAddress, setDraftAddress] = useState("");
  const [draftCity, setDraftCity] = useState("");
  const [draftCountry, setDraftCountry] = useState("");

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!active) return;
        const savedLocations = settings.locations?.entries;
        setLocations(
          Array.isArray(savedLocations) ? savedLocations : DEFAULT_LOCATIONS,
        );
        setLoaded(true);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Could not load locations.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistLocations = async (nextLocations) => {
    const previousLocations = locations;
    setLocations(nextLocations);
    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        locations: { entries: nextLocations },
      });
      setLocations(settings.locations.entries);
      setSaveMessage("Saved");
      return true;
    } catch (requestError) {
      setLocations(previousLocations);
      setError(requestError.message || "Could not save locations.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addLocation = async (event) => {
    event.preventDefault();
    const location = {
      id: `location-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: draftName.trim(),
      address: draftAddress.trim(),
      city: draftCity.trim(),
      country: draftCountry.trim(),
      active: true,
    };
    if (await persistLocations([...locations, location])) {
      setDraftName("");
      setDraftAddress("");
      setDraftCity("");
      setDraftCountry("");
      setAddModalOpen(false);
    }
  };

  const updateLocation = (id, patch) =>
    persistLocations(
      locations.map((location) =>
        location.id === id ? { ...location, ...patch } : location,
      ),
    );

  const removeLocation = (id) =>
    persistLocations(locations.filter((location) => location.id !== id));

  const visibleLocations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...locations]
      .filter((location) => {
        const matchesTab =
          tab === "All" ||
          (tab === "Active" && location.active) ||
          (tab === "Inactive" && !location.active);
        const searchText = `${location.name} ${location.address} ${location.city} ${location.country}`.toLowerCase();
        return matchesTab && searchText.includes(query);
      })
      .sort((a, b) =>
        descending
          ? b.name.localeCompare(a.name)
          : a.name.localeCompare(b.name),
      );
  }, [locations, search, tab, descending]);

  if (loading || !loaded) {
    return (
      <div
        role={error ? "alert" : undefined}
        className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700"
      >
        {error || "Loading locations..."}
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
            <MapPin className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">Locations</h1>
          </div>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            disabled={saving}
            className="text-sm font-medium text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Add location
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

        <p className="mb-4 text-sm text-gray-600">
          Locations are saved as store settings only. They do not affect inventory, fulfillment, or POS operations.
        </p>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900 mb-1">
                All locations
              </h2>
              <p className="text-sm text-blue-600">
                {locations.filter((location) => location.active).length} active locations configured
              </p>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                {["All", "Active", "Inactive"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={tab === item}
                    onClick={() => setTab(item)}
                    className={`text-sm font-medium px-3 py-1.5 rounded-md transition-colors ${
                      tab === item
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 border border-gray-300 rounded-md px-2.5 py-1.5">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input
                    type="search"
                    aria-label="Search locations"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search"
                    className="w-28 bg-transparent text-sm outline-none"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Sort locations by name"
                  onClick={() => setDescending((value) => !value)}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-4 py-2 font-medium">Location</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleLocations.map((location) => (
                  <tr key={location.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{location.name}</p>
                      <p className="text-gray-500">
                        {[location.address, location.city, location.country]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className={`inline-flex items-center text-xs font-medium rounded-full px-2.5 py-1 ${
                        location.active
                          ? "text-green-800 bg-green-100"
                          : "text-gray-700 bg-gray-100"
                      }`}>
                        {location.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            updateLocation(location.id, { active: !location.active })
                          }
                          className="text-xs font-medium text-gray-700 hover:text-gray-900 disabled:opacity-50"
                        >
                          {location.active ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${location.name}`}
                          title={`Remove ${location.name}`}
                          disabled={saving}
                          onClick={() => removeLocation(location.id)}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-700 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visibleLocations.length === 0 && (
                  <tr>
                    <td colSpan="3" className="px-4 py-8 text-center text-sm text-gray-500">
                      {locations.length ? "No locations match this view." : "No locations configured."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <div className="flex items-center gap-1.5 mb-1">
            <h2 className="text-sm font-semibold text-gray-900">
              Point of Sale subscriptions
            </h2>
            <Info className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <p className="text-sm text-gray-500 mb-4">
            POS subscription management is not configured in this application.
          </p>

          <div className="flex items-center gap-3 border border-gray-200 rounded-lg px-4 py-3">
            <div className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Point of Sale</p>
              <p className="text-sm text-gray-500">Not configured</p>
            </div>
            <button
              type="button"
              disabled
              className="text-sm font-medium text-gray-900 border border-gray-300 rounded-full px-4 py-1.5 transition-colors shrink-0 opacity-50 cursor-not-allowed"
            >
              Open unavailable
            </button>
          </div>
        </div>

      </div>

      {addModalOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={addLocation}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Add location</h2>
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
              Save a location record. This does not assign inventory or change fulfillment.
            </p>
            {error && (
              <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>
            )}
            <label className="mb-3 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Location name</span>
              <input
                required
                maxLength={100}
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="mb-3 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">Address</span>
              <input
                required
                maxLength={200}
                value={draftAddress}
                onChange={(event) => setDraftAddress(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
            <div className="mb-5 grid grid-cols-2 gap-3">
              <label>
                <span className="mb-1 block text-sm font-medium text-gray-700">City</span>
                <input
                  required
                  maxLength={100}
                  value={draftCity}
                  onChange={(event) => setDraftCity(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </label>
              <label>
                <span className="mb-1 block text-sm font-medium text-gray-700">Country</span>
                <input
                  required
                  maxLength={80}
                  value={draftCountry}
                  onChange={(event) => setDraftCountry(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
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
                disabled={
                  saving ||
                  !draftName.trim() ||
                  !draftAddress.trim() ||
                  !draftCity.trim() ||
                  !draftCountry.trim()
                }
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save location"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
