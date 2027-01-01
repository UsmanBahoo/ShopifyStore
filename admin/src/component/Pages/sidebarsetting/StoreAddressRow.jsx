import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronsUpDown, Search, X } from "lucide-react";
import { DEFAULT_ADDRESS } from "./storeAddressDefaults";

const PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu and Kashmir",
];

const inputCls =
  "w-full border border-gray-400 rounded-lg px-3 py-2 text-sm text-gray-900 bg-[#fdfdfd] focus:outline-none focus:ring-2 focus:ring-gray-800/30 focus:border-gray-800";

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm text-gray-900 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function EditAddressModal({ saved, onSave, onClose }) {
  const [form, setForm] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const savedSuccessfully = await onSave(form);
      if (savedSuccessfully === false) {
        setError("Could not save store address.");
        return;
      }
      onClose();
    } catch (saveError) {
      setError(saveError.message || "Could not save store address.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
      style={{ zIndex: 10000 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-address-title"
        className="w-full max-w-155 max-h-full overflow-y-auto bg-white rounded-2xl shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-gray-100 border-b border-gray-200 rounded-t-2xl">
          <h2 id="edit-address-title" className="text-sm font-semibold text-gray-900">
            Edit store address
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-4 flex flex-col gap-4">
          <p className="text-sm text-gray-500">
            Your customers can see this information
          </p>

          <Field label="Company name">
            <input
              autoFocus
              value={form.company}
              onChange={set("company")}
              className={inputCls}
            />
          </Field>

          <div>
            <label className="block text-sm text-gray-400 mb-1.5">
              Country/region
            </label>
            <div className="relative">
              <div className="w-full flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-gray-100 text-sm text-gray-400 cursor-not-allowed">
                <span className="w-5 h-4 rounded-sm bg-green-800 flex items-center justify-center text-white text-[9px] opacity-60">
                  ☾
                </span>
                {form.country}
              </div>
              <ChevronsUpDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-300"
              />
            </div>
            <p className="text-xs text-gray-600 mt-1.5">
              Change country in{" "}
              <span className="underline cursor-pointer">business details</span>
            </p>
          </div>

          <Field label="Address">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                value={form.address}
                onChange={set("address")}
                className={`${inputCls} pl-9`}
              />
            </div>
          </Field>

          <Field label="Apartment, suite, etc">
            <input
              value={form.apartment}
              onChange={set("apartment")}
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="City">
              <input value={form.city} onChange={set("city")} className={inputCls} />
            </Field>

            <Field label="Province">
              <div className="relative">
                <select
                  value={form.province}
                  onChange={set("province")}
                  className={`${inputCls} appearance-none pr-8 ${
                    form.province ? "" : "text-gray-700"
                  }`}
                >
                  <option value="" disabled>
                    Select a province
                  </option>
                  {PROVINCES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
                <ChevronsUpDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
              </div>
            </Field>

            <Field label="Postal code">
              <input
                value={form.postal}
                onChange={set("postal")}
                className={inputCls}
              />
            </Field>
          </div>
        </div>

        {/* Footer */}
        {error && <p role="alert" className="px-4 text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2 px-4 py-3.5 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-gray-900 border border-gray-300 rounded-lg px-3.5 py-1.5 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={save}
            className={`text-sm font-medium rounded-lg px-3.5 py-1.5 ${
              dirty && !saving
                ? "bg-gray-900 text-white hover:bg-black"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function StoreAddressRow({ address: initialAddress = DEFAULT_ADDRESS, onBack, onSave: onAddressSave }) {
  const [open, setOpen] = useState(true);
  const [address, setAddress] = useState(initialAddress);
  const handleClose = () => {
    setOpen(false);
    onBack?.();
  };

  return (
    <>
      {open && (
        <EditAddressModal
          saved={address}
          onSave={async (next) => {
            const result = await onAddressSave?.(next);
            if (result === false) return false;
            setAddress(next);
            return true;
          }}
          onClose={handleClose}
        />
      )}
    </>
  );
}
