import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Minus,
  Search,
  Trash2,
  User,
  Workflow,
  X,
} from "lucide-react";
import { apiRequest } from "../../../lib/api";

const EMPTY_CUSTOMER = { name: "", email: "", phone: "", location: "" };
const PAGE_SIZE = 50;

const formatMoney = (value) =>
  new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR" }).format(Number(value) || 0);

// Amount spent: use backend field if present, else sum populated orders
const amountSpent = (customer) => {
  if (customer.amountSpent !== undefined && customer.amountSpent !== null)
    return Number(customer.amountSpent) || 0;
  return (customer.orders || []).reduce(
    (t, o) => t + (typeof o === "object" ? Number(o.totalAmount) || 0 : 0),
    0,
  );
};

// Email subscription: accepts string or boolean fields, defaults to Subscribed like most stores
const subscription = (customer) => {
  const raw = customer.emailSubscription ?? customer.subscription ?? customer.subscribed;
  if (raw === false) return "Not subscribed";
  if (typeof raw === "string" && raw) {
    const v = raw.toLowerCase();
    if (v.startsWith("unsub")) return "Unsubscribed";
    if (v.startsWith("not")) return "Not subscribed";
  }
  return customer.email ? "Subscribed" : "Not subscribed";
};

const SUB_CLS = {
  Subscribed: "bg-[#affebf] text-[#014b40]",
  "Not subscribed": "bg-[#f1f1f1] text-[#616161]",
  Unsubscribed: "bg-[#ffd6a4] text-[#5e4200]",
};

const tagsOf = (customer) => (Array.isArray(customer.tags) ? customer.tags : []);
const idOf = (value) => (value && typeof value === "object" ? value._id : value);

/* ---------- small UI pieces (same look as the Orders page) ---------- */
const menuBox =
  "absolute left-0 top-full z-30 mt-1 min-w-44 rounded-xl border border-[#e3e3e3] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.16)]";
const menuItem =
  "flex w-full items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-left text-[13px] hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-50";
const pillBtn =
  "flex items-center gap-1 rounded-lg bg-[#ebebeb] px-2.5 py-1 text-[13px] font-medium text-[#303030] hover:bg-[#e3e3e3] disabled:opacity-50";

function Checkbox({ checked, indeterminate, onChange, label }) {
  const on = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={onChange}
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
        on ? "border-[#303030] bg-[#303030] text-white" : "border-[#8a8a8a] bg-white hover:border-[#303030]"
      }`}
    >
      {indeterminate ? (
        <Minus size={11} strokeWidth={3.5} />
      ) : checked ? (
        <Check size={11} strokeWidth={3.5} />
      ) : null}
    </button>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(EMPTY_CUSTOMER);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkForm, setBulkForm] = useState({ location: "", tags: "" });
  const [selected, setSelected] = useState([]);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/customers")
      .then((result) => {
        if (!active) return;
        setError("");
        setCustomers(Array.isArray(result) ? result : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Customers load nahi ho sake.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // close an open menu when clicking elsewhere / pressing Escape
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "mousedown" && e.target.closest?.("[data-menu-root]")) return;
      setMenu(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menu]);

  const filteredCustomers = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return customers;
    return customers.filter((customer) =>
      [customer.name, customer.email, customer.phone, customer.location, ...tagsOf(customer)]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [customers, query]);

  useEffect(() => setPage(0), [query, showSelectedOnly]);

  const listed = showSelectedOnly
    ? filteredCustomers.filter((c) => selected.includes(c._id))
    : filteredCustomers;
  const pageCount = Math.max(1, Math.ceil(listed.length / PAGE_SIZE));
  const visible = listed.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const allChecked = visible.length > 0 && visible.every((c) => selected.includes(c._id));
  const selectedCustomers = customers.filter((c) => selected.includes(c._id));
  const hasSelection = selected.length > 0;

  const flash = (message) => {
    setNotice(message);
    window.clearTimeout(flash.timer);
    flash.timer = window.setTimeout(() => setNotice(""), 4500);
  };

  const toggle = (id) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const toggleAll = () =>
    setSelected(
      allChecked
        ? selected.filter((id) => !visible.some((c) => c._id === id))
        : Array.from(new Set([...selected, ...visible.map((c) => c._id)])),
    );

  const openCreate = () => {
    setEditingCustomer(null);
    setForm(EMPTY_CUSTOMER);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (customer) => {
    setEditingCustomer(customer);
    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      location: customer.location || "",
    });
    setError("");
    setModalOpen(true);
  };

  const replaceCustomer = (updated) =>
    setCustomers((current) => current.map((c) => (c._id === updated._id ? { ...c, ...updated, orders: updated.orders?.length && typeof updated.orders[0] === "object" ? updated.orders : c.orders } : c)));

  const saveCustomer = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingCustomer) {
        const updatedCustomer = await apiRequest(`/customers/${editingCustomer._id}`, {
          method: "PUT",
          body: form,
        });
        replaceCustomer(updatedCustomer);
      } else {
        const newCustomer = await apiRequest("/customers", { method: "POST", body: form });
        setCustomers((current) => [newCustomer, ...current]);
      }
      setModalOpen(false);
    } catch (saveError) {
      setError(saveError.message || "Customer save nahi ho saka.");
    } finally {
      setSaving(false);
    }
  };

  /* ----- bulk actions ----- */
  const bulkUpdate = async (changesFor, doneMessage, targets = selectedCustomers) => {
    setMenu(null);
    if (!targets.length) return;
    setError("");
    setSaving(true);
    let done = 0;
    for (const customer of targets) {
      try {
        const updated = await apiRequest(`/customers/${customer._id}`, {
          method: "PUT",
          body: changesFor(customer),
        });
        replaceCustomer(updated);
        done += 1;
      } catch (updateError) {
        setError(updateError.message || "Customer update nahi ho saka.");
        break;
      }
    }
    setSaving(false);
    if (done) flash(`${doneMessage} (${done} customer${done === 1 ? "" : "s"})`);
    return done;
  };

  const parseTags = (text) =>
    String(text || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

  const askTags = (mode) => {
    setMenu(null);
    const input = window.prompt(
      mode === "add" ? "Add tags (comma separated):" : "Remove tags (comma separated):",
    );
    const names = parseTags(input);
    if (!names.length) return;
    if (mode === "add")
      bulkUpdate((c) => ({ tags: Array.from(new Set([...tagsOf(c), ...names])) }), "Tags added");
    else
      bulkUpdate(
        (c) => ({ tags: tagsOf(c).filter((t) => !names.some((n) => n.toLowerCase() === t.toLowerCase())) }),
        "Tags removed",
      );
  };

  const openBulkEdit = () => {
    setMenu(null);
    if (selected.length === 1) return openEdit(selectedCustomers[0]);
    setBulkForm({ location: "", tags: "" });
    setError("");
    setBulkOpen(true);
  };

  const applyBulkEdit = async (event) => {
    event.preventDefault();
    const location = bulkForm.location.trim();
    const names = parseTags(bulkForm.tags);
    if (!location && !names.length) return setBulkOpen(false);
    const done = await bulkUpdate(
      (c) => ({
        ...(location ? { location } : {}),
        ...(names.length ? { tags: Array.from(new Set([...tagsOf(c), ...names])) } : {}),
      }),
      "Customers updated",
    );
    if (done) setBulkOpen(false);
  };

  // merge two customers: orders move to the first selected customer, then the second is removed
  const mergeCustomers = async () => {
    setMenu(null);
    if (selectedCustomers.length !== 2) return flash("Merge ke liye bilkul 2 customers select karein.");
    const [keep, drop] = selectedCustomers;
    if (
      !window.confirm(
        `"${drop.name || drop.email}" ko "${keep.name || keep.email}" mein merge karna hai?\nOrders "${keep.name || keep.email}" ke paas chale jayenge aur doosra customer delete ho jayega.`,
      )
    )
      return;
    setSaving(true);
    setError("");
    try {
      const dropOrderIds = (drop.orders || []).map(idOf).filter(Boolean);
      for (const orderId of dropOrderIds) {
        await apiRequest(`/order/${orderId}`, { method: "PUT", body: { customer: keep._id } });
      }
      const mergedOrders = Array.from(new Set([...(keep.orders || []).map(idOf), ...dropOrderIds].filter(Boolean)));
      const updated = await apiRequest(`/customers/${keep._id}`, {
        method: "PUT",
        body: {
          phone: keep.phone || drop.phone || "",
          location: keep.location || drop.location || "",
          tags: Array.from(new Set([...tagsOf(keep), ...tagsOf(drop)])),
          orders: mergedOrders,
        },
      });
      await apiRequest(`/customers/${drop._id}`, { method: "DELETE" });
      setCustomers((current) =>
        current
          .filter((c) => c._id !== drop._id)
          .map((c) =>
            c._id === keep._id
              ? { ...c, ...updated, orders: [...(keep.orders || []), ...(drop.orders || [])] }
              : c,
          ),
      );
      setSelected([]);
      flash("Customers merged.");
    } catch (mergeError) {
      setError(mergeError.message || "Merge nahi ho saka.");
    } finally {
      setSaving(false);
    }
  };

  const removeSelected = async () => {
    setMenu(null);
    if (!selected.length) return;
    if (!window.confirm(`${selected.length} customer(s) delete karne hain?`)) return;
    setDeleting(true);
    setError("");
    for (const id of selected) {
      try {
        await apiRequest(`/customers/${id}`, { method: "DELETE" });
        setCustomers((current) => current.filter((c) => c._id !== id));
        setSelected((current) => current.filter((x) => x !== id));
      } catch (deleteError) {
        setError(deleteError.message || "Customer delete nahi ho saka.");
        break;
      }
    }
    setDeleting(false);
  };

  const th = "px-3 py-2.5 text-[13px] font-medium text-[#616161] whitespace-nowrap";
  const td = "px-3 py-[7px] whitespace-nowrap";

  return (
    <div className="min-h-screen bg-[#f1f1f1] p-4 text-[13px] text-[#303030] sm:p-6">
      <div className="mx-auto max-w-400 rounded-xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.08)]">
        {/* header */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div className="flex items-center gap-2.5">
            <User size={18} strokeWidth={1.8} />
            <h1 className="text-[14px] font-semibold">Customers</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-neutral-50"
            >
              Export
            </button>
            <button
              type="button"
              className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-neutral-50"
            >
              Import
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="rounded-lg bg-[#303030] px-3.5 py-1.5 font-medium text-white shadow-sm hover:bg-black"
            >
              Add customer
            </button>
          </div>
        </header>

        {error && !modalOpen && !bulkOpen && (
          <div
            role="alert"
            className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700"
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mx-5 mb-3 rounded-lg border border-[#cfe9d6] bg-[#f0faf3] px-3 py-2 text-[#14532d]"
          >
            {notice}
          </div>
        )}

        {/* segment box */}
        <div className="mx-5 mb-3 flex items-center justify-between rounded-xl border border-[#e3e3e3] px-3.5 py-4">
          <span className="text-[14px] text-neutral-500">Describe your segment</span>
          <button
            type="button"
            aria-label="Expand segment options"
            className="rounded-lg bg-[#f1f1f1] p-1.5 hover:bg-[#e3e3e3]"
          >
            <ChevronDown size={16} />
          </button>
        </div>

        {/* search */}
        <div className="mx-5 mb-2 flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-1.5">
          <Search size={16} className="text-neutral-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers"
            aria-label="Search customers"
            className="min-w-0 flex-1 bg-transparent py-1 text-[14px] outline-none placeholder:text-neutral-600"
          />
          <Columns3 size={16} className="text-neutral-600" />
        </div>

        {/* bulk action bar (replaces the table header while rows are selected) */}
        {hasSelection && (
          <div className="mx-5 mb-1 flex flex-wrap items-center gap-1.5 rounded-lg bg-[#f7f7f7] px-3 py-1.5">
            <Checkbox
              indeterminate={!allChecked}
              checked={allChecked}
              label="Selection"
              onChange={() => setSelected([])}
            />
            <div className="relative" data-menu-root>
              <button
                type="button"
                onClick={() => setMenu(menu === "sel" ? null : "sel")}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-medium"
              >
                {selected.length} selected <ChevronDown size={14} />
              </button>
              {menu === "sel" && (
                <div className={menuBox}>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => {
                      setSelected(listed.map((c) => c._id));
                      setMenu(null);
                    }}
                  >
                    Select all {listed.length} customers
                  </button>
                  <button type="button" className={menuItem} onClick={() => { setSelected([]); setMenu(null); }}>
                    Deselect all
                  </button>
                </div>
              )}
            </div>

            <button type="button" className={pillBtn} disabled={saving} onClick={openBulkEdit}>
              Bulk edit
            </button>
            <button type="button" className={pillBtn} disabled={saving} onClick={mergeCustomers}>
              Merge customer
            </button>
            <button type="button" className={pillBtn} disabled={saving} onClick={() => askTags("add")}>
              Add tags
            </button>

            <div className="relative" data-menu-root>
              <button
                type="button"
                aria-label="More bulk actions"
                className={`${pillBtn} px-2 text-[15px] leading-none`}
                onClick={() => setMenu(menu === "dots" ? null : "dots")}
              >
                ···
              </button>
              {menu === "dots" && (
                <div className={`${menuBox} min-w-48`}>
                  <button type="button" className={menuItem} onClick={() => askTags("remove")}>
                    Remove tags
                  </button>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => { setMenu(null); flash("Companies are not set up in this store."); }}
                  >
                    Add to company
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    className={`${menuItem} text-[#8e1f0b]`}
                    onClick={removeSelected}
                  >
                    <Trash2 size={15} /> Delete customer
                  </button>
                  <div className="my-1.5 border-t border-[#ebebeb]" />
                  <div className="px-2.5 pb-1 pt-0.5 text-[12px] font-semibold text-[#616161]">Apps</div>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => { setMenu(null); flash("Flow automation is not connected yet."); }}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#3fae6a] text-white">
                      <Workflow size={12} />
                    </span>
                    Run Flow automation
                  </button>
                </div>
              )}
            </div>

            <label className="ml-auto flex cursor-pointer items-center gap-2 text-[13px]">
              <span
                className={`relative inline-block h-4 w-7 rounded-full transition-colors ${
                  showSelectedOnly ? "bg-[#303030]" : "bg-[#b5b5b5]"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                    showSelectedOnly ? "left-3.5" : "left-0.5"
                  }`}
                />
              </span>
              <input
                type="checkbox"
                className="sr-only"
                checked={showSelectedOnly}
                onChange={(e) => setShowSelectedOnly(e.target.checked)}
              />
              Show all selected
            </label>
          </div>
        )}

        {/* table */}
        {loading ? (
          <p className="px-4 py-16 text-center text-neutral-500">Loading customers…</p>
        ) : listed.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <h2 className="font-semibold">
              {customers.length ? "No customers match your search" : "No customers yet"}
            </h2>
            <p className="mt-1 text-neutral-500">
              {customers.length
                ? "Try another name, email, phone, or location."
                : "Add a customer to keep their contact details in one place."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto px-5 pb-2">
            <table className="w-full min-w-200 text-left">
              {!hasSelection && (
                <thead className="bg-[#f7f7f7]">
                  <tr>
                    <th className="w-10 rounded-l-lg px-3 py-2.5">
                      <Checkbox checked={allChecked} label="Select all customers" onChange={toggleAll} />
                    </th>
                    <th className={`${th} w-[34%]`}>Customer name</th>
                    <th className={`${th} w-[16%]`}>Email subscription</th>
                    <th className={`${th} w-[24%]`}>
                      <span className="border-b border-dashed border-neutral-500">Location</span>
                    </th>
                    <th className={`${th} text-right`}>Orders</th>
                    <th className={`${th} rounded-r-lg text-right`}>Amount spent</th>
                  </tr>
                </thead>
              )}
              <tbody>
                {visible.map((customer) => {
                  const sub = subscription(customer);
                  const isSel = selected.includes(customer._id);
                  return (
                    <tr
                      key={customer._id}
                      onDoubleClick={() => openEdit(customer)}
                      className={`border-b border-[#f1f1f1] ${isSel ? "bg-[#f1f1f1]" : "hover:bg-[#fafafa]"}`}
                    >
                      <td className="w-10 px-3 py-1.75">
                        <Checkbox
                          checked={isSel}
                          label={`Select ${customer.name || customer.email}`}
                          onChange={() => toggle(customer._id)}
                        />
                      </td>
                      <td className={`${td} font-medium`}>
                        {customer.name || customer.email}
                        {tagsOf(customer).map((tag) => (
                          <span
                            key={tag}
                            className="ml-2 rounded-md bg-[#e3e3e3] px-1.5 py-0.5 text-[11px] font-normal text-[#4a4a4a]"
                          >
                            {tag}
                          </span>
                        ))}
                      </td>
                      <td className={td}>
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[12px] font-medium ${SUB_CLS[sub]}`}
                        >
                          {sub}
                        </span>
                      </td>
                      <td className={td}>{customer.location}</td>
                      <td className={`${td} text-right`}>{customer.orders?.length || 0}</td>
                      <td className={`${td} text-right`}>{formatMoney(amountSpent(customer))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* pagination (floating pill, bottom-left like Shopify) */}
        {!loading && listed.length > 0 && (
          <div className="sticky bottom-4 z-10 flex pb-4 pl-4 pt-2">
            <div className="flex items-center gap-3 rounded-xl border border-[#e3e3e3] bg-white px-2 py-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-md p-1 hover:bg-neutral-100 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-[13px]">
                {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, listed.length)}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= pageCount - 1}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md p-1 hover:bg-neutral-100 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {bulkOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setBulkOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="bulk-edit-title"
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="bulk-edit-title" className="text-base font-semibold">
                Bulk edit {selected.length} customers
              </h2>
              <button
                type="button"
                aria-label="Close"
                disabled={saving}
                onClick={() => setBulkOpen(false)}
                className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X size={18} />
              </button>
            </div>
            {error && (
              <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                {error}
              </div>
            )}
            <form onSubmit={applyBulkEdit} className="space-y-3">
              <label className="block">
                <span className="mb-1 block font-medium">Location (leave empty to keep as is)</span>
                <input
                  value={bulkForm.location}
                  onChange={(e) => setBulkForm({ ...bulkForm, location: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-medium">Add tags (comma separated)</span>
                <input
                  value={bulkForm.tags}
                  onChange={(e) => setBulkForm({ ...bulkForm, tags: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setBulkOpen(false)}
                  className="rounded-lg border border-neutral-300 px-3.5 py-2 font-medium hover:bg-neutral-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-neutral-900 px-3.5 py-2 font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Apply"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-form-title"
            className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="customer-form-title" className="text-base font-semibold">
                {editingCustomer ? "Edit customer" : "Add customer"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X size={18} />
              </button>
            </div>
            {error && (
              <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                {error}
              </div>
            )}
            <form onSubmit={saveCustomer} className="space-y-3">
              <label className="block">
                <span className="mb-1 block font-medium">Name</span>
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-medium">Email</span>
                <input
                  required
                  type="email"
                  maxLength={254}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block font-medium">Phone</span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block font-medium">Location</span>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-neutral-300 px-3.5 py-2 font-medium hover:bg-neutral-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-neutral-900 px-3.5 py-2 font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
                >
                  {saving ? "Saving…" : editingCustomer ? "Save changes" : "Add customer"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}