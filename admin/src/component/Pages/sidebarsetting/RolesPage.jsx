import {
  Users,
  ChevronRight,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  Plus,
  Trash2,
  Shield,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const CATEGORIES = ["Organization", "Store", "Point of Sale"];

export default function RolesPage() {
  const [roles, setRoles] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showAddRole, setShowAddRole] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [roleCategory, setRoleCategory] = useState("Store");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortAscending, setSortAscending] = useState(true);

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!Array.isArray(settings.roles?.entries)) {
          throw new Error("Role catalog is unavailable.");
        }
        if (active) setRoles(settings.roles.entries);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load roles.");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveRoles = async () => {
    setIsSaving(true);
    setSaveStatus("Saving...");
    try {
      const customRoles = roles
        .filter((role) => !role.builtIn)
        .map(({ id, name, category }) =>
          id ? { id, name, category } : { name, category },
        );
      const saved = await updateGeneralStoreSettingsRequest({
        roles: { customRoles },
      });
      if (!Array.isArray(saved.roles?.entries)) {
        throw new Error("The server did not return the saved role catalog.");
      }
      setRoles(saved.roles.entries);
      setSaveStatus("Saved");
    } catch (error) {
      setSaveStatus(error.message || "Could not save roles.");
    } finally {
      setIsSaving(false);
    }
  };

  const addRole = (event) => {
    event.preventDefault();
    const name = roleName.trim();
    if (!name || name.length > 80) {
      setFormError("Role names must be between 1 and 80 characters.");
      return;
    }
    if (roles.some((role) => role.name.toLowerCase() === name.toLowerCase())) {
      setFormError("A role with that name already exists.");
      return;
    }
    if (roles.filter((role) => !role.builtIn).length >= 50) {
      setFormError("You can create up to 50 custom roles.");
      return;
    }

    setRoles((current) => [
      ...current,
      { name, category: roleCategory, builtIn: false },
    ]);
    setRoleName("");
    setRoleCategory("Store");
    setFormError("");
    setSaveStatus("");
    setShowAddRole(false);
  };

  const exportRoles = () => {
    const escapeCsv = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const rows = [
      ["Name", "Category", "Type"],
      ...roles.map((role) => [
        role.name,
        role.category,
        role.builtIn ? "Built-in" : "Custom",
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const url = window.URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "roles.csv";
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const visibleRoles = useMemo(() => {
    if (!roles) return [];
    return roles
      .filter((role) => categoryFilter === "All" || role.category === categoryFilter)
      .filter((role) => role.name.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) =>
        sortAscending
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name),
      );
  }, [roles, categoryFilter, search, sortAscending]);

  const statusIsError =
    Boolean(saveStatus) && saveStatus !== "Saved" && saveStatus !== "Saving...";

  if (!roles) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 text-sm text-gray-700">
        {loadError || "Loading roles..."}
      </div>
    );
  }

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
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-1">
            <Users className="w-5 h-5 text-gray-900" strokeWidth={1.75} />
            <ChevronRight className="w-4 h-4 text-gray-400" strokeWidth={2} />
            <h1 className="text-base font-semibold text-gray-900">Roles</h1>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-live="polite"
              className={`text-xs ${statusIsError ? "text-red-600" : "text-gray-600"}`}
            >
              {saveStatus}
            </span>
            <button
              type="button"
              onClick={exportRoles}
              className="bg-gray-200/70 text-gray-900 text-sm font-medium px-4 py-1.5 rounded-md hover:bg-gray-300/60"
            >
              Export
            </button>
            <button
              type="button"
              onClick={() => {
                setFormError("");
                setShowAddRole(true);
              }}
              className="bg-gray-900 text-white text-sm font-medium px-4 py-1.5 rounded-md hover:bg-gray-800"
            >
              <span className="inline-flex items-center gap-1">
                <Plus className="h-4 w-4" />
              Add role
              </span>
            </button>
            <button
              type="button"
              onClick={saveRoles}
              disabled={isSaving}
              className="border border-gray-300 bg-white text-gray-900 text-sm font-medium px-4 py-1.5 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save roles"}
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          This is a role catalog only. Roles are not assigned to users and do not change permissions
          or API access. Existing account access remains unchanged.
        </div>

        <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-gray-200">
            <button
              type="button"
              onClick={() => setCategoryFilter("All")}
              className={`text-sm font-medium px-3 py-1 rounded-md ${
                categoryFilter === "All"
                  ? "bg-gray-200/70 text-gray-900"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              All ({roles.length})
            </button>
            <div className="flex items-center gap-2">
              <label className="flex h-8 items-center gap-2 rounded-md border border-gray-300 px-2">
                <Search className="w-4 h-4 text-gray-700" strokeWidth={1.75} />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search roles"
                  placeholder="Search roles"
                  className="w-32 bg-transparent text-sm outline-none"
                />
              </label>
              <label className="flex h-8 items-center gap-2 rounded-md border border-gray-300 px-2">
                <SlidersHorizontal className="w-4 h-4 text-gray-700" strokeWidth={1.75} />
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  aria-label="Filter by category"
                  className="max-w-36 bg-transparent text-sm outline-none"
                >
                  <option value="All">All categories</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                aria-label={`Sort by name ${sortAscending ? "descending" : "ascending"}`}
                onClick={() => setSortAscending((current) => !current)}
                className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md hover:bg-gray-50"
              >
                <ArrowUpDown className="w-4 h-4 text-gray-700" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_1fr_120px_48px] items-center px-4 py-2.5 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center gap-1">
              <p className="text-sm font-medium text-gray-500">Name</p>
            </div>
            <p className="text-sm font-medium text-gray-500">Category</p>
            <p className="text-sm font-medium text-gray-500 text-right">Assignments</p>
            <span />
          </div>

          {visibleRoles.map((role, index) => (
            <div
              key={role.id || `${role.name}-${index}`}
              className={`grid grid-cols-[1fr_1fr_120px_48px] items-center px-4 py-3 hover:bg-gray-50 ${
                index !== visibleRoles.length - 1 ? "border-b border-gray-100" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-900">{role.name}</p>
                {role.builtIn && (
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                    Built-in
                  </span>
                )}
              </div>
              <p className="text-sm text-blue-600 font-medium">{role.category}</p>
              <p className="text-sm text-gray-500 text-right" title="User assignments are not configured">
                Not managed
              </p>
              {role.builtIn ? (
                <span className="flex justify-center" title="Built-in role">
                  <Shield className="h-4 w-4 text-gray-400" />
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Remove ${role.name}`}
                  disabled={isSaving}
                  onClick={() => {
                    setRoles((current) => current.filter((entry) => entry !== role));
                    setSaveStatus("");
                  }}
                  className="flex justify-center rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          {visibleRoles.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-gray-500">
              No roles match your filters.
            </p>
          )}
        </div>

        <div className="text-center pt-2">
          <p className="text-sm text-gray-700">Role definitions are stored per store for reference.</p>
        </div>
      </div>

      {showAddRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setShowAddRole(false)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-role-title"
            onSubmit={addRole}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-role-title" className="text-lg font-semibold text-gray-900">Add role</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowAddRole(false)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mt-4 block text-sm font-medium text-gray-700">
              Role name
              <input
                autoFocus
                type="text"
                value={roleName}
                maxLength={80}
                onChange={(event) => setRoleName(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                required
              />
            </label>
            <label className="mt-4 block text-sm font-medium text-gray-700">
              Category
              <select
                value={roleCategory}
                onChange={(event) => setRoleCategory(event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
            {formError && <p role="alert" className="mt-3 text-sm text-red-600">{formError}</p>}
            <p className="mt-3 text-xs text-gray-500">
              This adds a catalog entry only; it does not grant or change access.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddRole(false)}
                className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black"
              >
                Add role
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
