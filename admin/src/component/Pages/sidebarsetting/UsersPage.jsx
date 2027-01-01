import { useEffect, useState } from "react";
import {
  ChevronRight,
  Download,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  getActiveStoreId,
  listStoresRequest,
  meRequest,
} from "../../../lib/api";

export default function UsersPage() {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const loadUsers = async () => {
      const currentRequestId = ++requestId;
      setIsLoading(true);
      setLoadError("");
      try {
        const [storeResult, userResult] = await Promise.all([
          listStoresRequest(),
          meRequest(),
        ]);
        if (!active || currentRequestId !== requestId) return;

        const selectedStoreId = getActiveStoreId() || storeResult.activeStoreId;
        const activeStore =
          storeResult.stores.find((item) => item._id === selectedStoreId) ||
          storeResult.stores.find((item) => item._id === storeResult.activeStoreId);
        if (!activeStore) {
          throw new Error("The active store could not be found.");
        }
        if (String(activeStore.owner) !== String(userResult._id)) {
          throw new Error("Could not verify the active store owner.");
        }
        setStore(activeStore);
        setUser(userResult);
      } catch (error) {
        if (active && currentRequestId === requestId) {
          setUser(null);
          setStore(null);
          setLoadError(error.message || "Could not load store users.");
        }
      } finally {
        if (active && currentRequestId === requestId) setIsLoading(false);
      }
    };

    loadUsers();
    window.addEventListener("shopify-admin-store-changed", loadUsers);
    return () => {
      active = false;
      window.removeEventListener("shopify-admin-store-changed", loadUsers);
    };
  }, []);

  const exportUsers = () => {
    if (!user || !store) return;
    const escapeCsv = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const rows = [
      ["Name", "Email", "Status", "Role", "Store"],
      [user.name, user.email, "Active", "Store owner", store.name],
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const url = window.URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `users-${store.handle || "store"}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen bg-gray-50 py-8 px-4">
      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="fixed top-20 right-6 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 px-1">
            <Users className="w-5 h-5 text-gray-900" strokeWidth={1.75} />
            <ChevronRight className="w-4 h-4 text-gray-400" strokeWidth={2} />
            <h1 className="text-base font-semibold text-gray-900">Users</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportUsers}
              disabled={!user || !store}
              className="inline-flex items-center gap-1.5 bg-gray-200/70 text-gray-900 text-sm font-medium px-4 py-1.5 rounded-md hover:bg-gray-300/60 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={15} />
              Export
            </button>
            <button
              type="button"
              disabled
              title="User import is unavailable because store membership is not configured."
              className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-400 text-sm font-medium px-4 py-1.5 rounded-md cursor-not-allowed"
            >
              <Upload size={15} />
              Import unavailable
            </button>
            <button
              type="button"
              disabled
              title="Collaborator invitations are not configured."
              className="inline-flex items-center gap-1.5 bg-gray-300 text-gray-500 text-sm font-medium px-4 py-1.5 rounded-md cursor-not-allowed"
            >
              <UserPlus size={15} />
              Add users unavailable
            </button>
          </div>
        </div>

        {loadError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Store membership and collaborator invitations are not configured. This page shows the
          signed-in owner of the selected store; it does not change account access or permissions.
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(90px,1fr)_minmax(120px,1fr)] items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
            <p className="text-sm font-medium text-gray-500">User</p>
            <p className="text-sm font-medium text-gray-500">Status</p>
            <p className="text-sm font-medium text-gray-500">Role</p>
          </div>

          {isLoading ? (
            <p className="px-4 py-8 text-center text-sm text-gray-500">Loading store owner...</p>
          ) : user && store ? (
            <div className="grid grid-cols-[minmax(0,2fr)_minmax(90px,1fr)_minmax(120px,1fr)] items-center gap-3 px-4 py-4 hover:bg-gray-50">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="truncate text-xs text-gray-500">{user.email}</p>
                <p className="mt-1 truncate text-xs text-gray-400">{store.name}</p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                Active
              </span>
              <p className="flex items-center gap-1.5 text-sm font-medium text-blue-600">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                Store owner
              </p>
            </div>
          ) : (
            <p className="px-4 py-8 text-center text-sm text-gray-500">
              Store owner details are unavailable.
            </p>
          )}
        </div>

        <div className="text-center pt-2">
          <p className="text-sm text-gray-600">
            Adding users, importing users, and assigning store-specific roles are not supported yet.
          </p>
        </div>
      </div>
    </div>
  );
}
