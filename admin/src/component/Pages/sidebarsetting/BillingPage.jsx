import { useEffect, useState } from "react";
import {
  Wallet,
  Receipt,
  Pencil,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import billingApi from "../../../services/billingApi";

const PROFILE_FIELDS = [
  ["name", "Full name"],
  ["company", "Company"],
  ["email", "Billing email"],
  ["address", "Address"],
  ["city", "City"],
  ["country", "Country"],
  ["postal", "Postal code"],
];

const PROFILE_FIELD_LENGTHS = {
  name: 120,
  company: 120,
  email: 254,
  address: 200,
  city: 100,
  country: 80,
  postal: 20,
};

const formatAmount = (amount, currency) => {
  const value = Number(amount || 0).toFixed(2);
  if (currency === "USD") return `$${value}`;
  if (currency === "PKR") return `Rs ${value}`;
  return `${currency || "USD"} ${value}`;
};

export default function BillingPage() {
  const [tab, setTab] = useState("All");
  const [checkedAll, setCheckedAll] = useState(false);
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const loadBilling = () => {
      const currentRequestId = ++requestId;
      setLoading(true);
      setError("");
      billingApi
        .getBilling()
        .then((data) => {
          if (!active || currentRequestId !== requestId) return;
          setBilling(data);
          setProfile(data.profile || {});
        })
        .catch((requestError) => {
          if (active && currentRequestId === requestId) {
            setError(requestError.message || "Could not load billing data");
          }
        })
        .finally(() => {
          if (active && currentRequestId === requestId) setLoading(false);
        });
    };

    loadBilling();
    window.addEventListener("shopify-admin-store-changed", loadBilling);
    return () => {
      active = false;
      window.removeEventListener("shopify-admin-store-changed", loadBilling);
    };
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setError("");
    try {
      const result = await billingApi.updateProfile(profile);
      setBilling((current) => ({ ...current, profile: result.profile }));
      setProfile(result.profile);
      setProfileOpen(false);
    } catch (requestError) {
      setError(requestError.message || "Could not save billing profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const invoices = (billing?.invoices || []).filter(
    (invoice) => tab === "All" || invoice.status === tab,
  );
  const upcomingBill = billing?.upcomingBill || {};
  const paymentMethod = billing?.paymentMethod || {};
  const thresholdRemaining = Math.max(
    0,
    Number(upcomingBill.thresholdAmount || 0) - Number(upcomingBill.amount || 0),
  );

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
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">Billing</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setProfile(billing?.profile || {});
              setProfileOpen(true);
            }}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-900 bg-gray-200 rounded-full px-4 py-1.5 hover:bg-gray-300 transition-colors"
          >
            <Receipt className="w-4 h-4" />
            Billing profile
          </button>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Upcoming bill card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold text-gray-900">Upcoming bill</h2>
              {upcomingBill.dueAt && (
                <span className="text-sm font-medium text-gray-500">
                  Due {new Date(upcomingBill.dueAt).toLocaleDateString()}
                </span>
              )}
            </div>

            <p className="mb-2">
              <span className="text-2xl font-semibold text-gray-900">
                {loading ? "Loading..." : formatAmount(upcomingBill.amount, upcomingBill.currency)}
              </span>
              {!loading && (
                <span className="ml-2 text-sm text-gray-500">
                  {upcomingBill.currency || "USD"}
                </span>
              )}
            </p>

            <p className="text-sm text-gray-600 mb-4">
              {upcomingBill.dueAt
                ? `Next bill ${new Date(upcomingBill.dueAt).toLocaleDateString()}. `
                : "No bill is currently scheduled. "}
              {upcomingBill.thresholdAmount
                ? `A bill may also be issued at the ${formatAmount(upcomingBill.thresholdAmount, upcomingBill.currency)} threshold. ${formatAmount(thresholdRemaining, upcomingBill.currency)} remaining.`
                : ""}
            </p>

            <div className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-700">
                  {paymentMethod.brand && paymentMethod.last4
                    ? `${paymentMethod.brand} •••• ${paymentMethod.last4}`
                    : "No payment method on file"}
                </span>
              </div>
              <button
                type="button"
                disabled
                aria-label="Payment method changes require a payment provider"
                title="Payment provider integration is not configured"
                className="text-gray-300 cursor-not-allowed"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Plan billing will appear here when a billing provider is configured.
            </p>
          </div>
        </div>

        {/* Past bills card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Past bills</h2>
            <button className="text-gray-500 hover:text-gray-900 transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs + tools */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              {["All", "Paid", "Unpaid"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`text-sm font-medium px-3 py-1.5 rounded-md transition-colors ${
                    tab === t
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors">
                <Search className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors">
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors">
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="py-2 pr-2 font-medium w-8">
                    <input
                      type="checkbox"
                      checked={checkedAll}
                      onChange={(e) => setCheckedAll(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="py-2 pr-4 font-medium">Bill number</th>
                  <th className="py-2 pr-4 font-medium">Date issued</th>
                  <th className="py-2 pr-4 font-medium">Bill reason</th>
                  <th className="py-2 pr-4 font-medium text-right">Bill total</th>
                  <th className="py-2 pl-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-gray-500">
                      Loading bills...
                    </td>
                  </tr>
                ) : invoices.length ? invoices.map((bill) => (
                  <tr
                    key={bill._id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 pr-2">
                      <input
                        type="checkbox"
                        checked={checkedAll}
                        readOnly
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="py-3 pr-4 text-blue-600 font-medium">
                      {bill.billNumber}
                    </td>
                    <td className="py-3 pr-4 text-gray-700">
                      {new Date(bill.issuedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4 text-gray-700">{bill.reason}</td>
                    <td className="py-3 pr-4 text-blue-600 text-right">
                      {formatAmount(bill.total, bill.currency)}
                    </td>
                    <td className="py-3 pl-4">
                      <span
                        className={`inline-flex items-center text-xs font-medium rounded-full px-2.5 py-1 ${
                          bill.status === "Paid"
                            ? "text-green-800 bg-green-100"
                            : "text-yellow-800 bg-yellow-100"
                        }`}
                      >
                        {bill.status}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-gray-500">
                      {error ? "Bills could not be loaded." : "No bills found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center gap-2 pt-4">
            <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-md text-gray-300 cursor-not-allowed">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {profileOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={saveProfile}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Billing profile</h2>
              <button
                type="button"
                aria-label="Close billing profile"
                onClick={() => setProfileOpen(false)}
                className="text-gray-500 hover:text-gray-900"
              >
                <X size={18} />
              </button>
            </div>
            {error && (
              <p role="alert" className="mb-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {PROFILE_FIELDS.map(([field, label]) => (
                <label key={field} className={field === "address" ? "sm:col-span-2" : ""}>
                  <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
                  <input
                    type={field === "email" ? "email" : "text"}
                    value={profile[field] || ""}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, [field]: event.target.value }))
                    }
                    maxLength={PROFILE_FIELD_LENGTHS[field]}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </label>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
