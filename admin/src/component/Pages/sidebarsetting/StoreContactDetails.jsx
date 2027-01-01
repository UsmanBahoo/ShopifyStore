import { useState } from "react";
import { Store, ChevronRight, Sparkles, X } from "lucide-react";

function TextField({ label, value, onChange, hint, type = "text" }) {
  return (
    <div>
      <label className="block text-sm text-gray-900 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-400 rounded-lg px-3 py-2 text-sm text-gray-900 bg-[#fdfdfd] focus:outline-none focus:ring-2 focus:ring-gray-800/30 focus:border-gray-800"
      />
      {hint && <p className="text-xs text-gray-500 mt-1.5">{hint}</p>}
    </div>
  );
}

export default function StoreContactDetails({ settings, onSave, onBack }) {
  const [storeName, setStoreName] = useState(settings.storeName);
  const [email, setEmail] = useState(settings.contact.email);
  const [phone, setPhone] = useState(settings.contact.phone);
  const [showSidekick, setShowSidekick] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const saved = await onSave({
        storeName,
        contact: { email, phone },
      });
      if (!saved) setError("Could not save store contact details.");
      else if (storeName.trim() !== settings.storeName) window.location.reload();
    } catch (saveError) {
      setError(saveError.message || "Could not save store contact details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 w-full h-full min-h-220 bg-[#f0efed] text-gray-900 font-sans">
      <button
        type="button"
        aria-label="Close"
        onClick={onBack}
        className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center hover:bg-gray-300"
        style={{ position: "fixed", top: "80px", right: "24px", zIndex: 9999 }}
      >
        <X size={16} className="text-gray-700" />
      </button>

      <div className="max-w-190 px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <button
            type="button"
            aria-label="Back to General"
            onClick={onBack}
            className="text-gray-800 hover:text-black"
          >
            <Store size={18} strokeWidth={1.75} />
          </button>
          <ChevronRight size={13} className="text-gray-400" />
          <h1 className="text-xl font-semibold">Store contact details</h1>
        </div>

        {/* Store name + Sidekick banner */}
        <div className="mb-5">
          <section className="relative z-10 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">
              Store name
            </h2>
            <TextField
              label="Store name"
              value={storeName}
              onChange={setStoreName}
              hint="Appears on your online store"
            />
          </section>

          {showSidekick && (
            <div className="-mt-3 pt-6 pb-3 px-4 rounded-b-xl bg-violet-50 border border-violet-100 flex items-center justify-between">
              <button
                type="button"
                className="flex items-center gap-2 text-sm text-violet-800 hover:underline"
              >
                <Sparkles size={15} className="text-violet-500" strokeWidth={1.75} />
                Get name ideas from Sidekick
              </button>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setShowSidekick(false)}
                className="text-violet-500 hover:text-violet-700"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Contact details */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">
            Store contact details
          </h2>

          <div className="mb-4">
            <TextField
              label="Store email"
              type="email"
              value={email}
              onChange={(value) => {
                setEmail(value);
                setError("");
              }}
              hint="Defaults to your login email. Receives messages about your store."
            />
          </div>

          <TextField
            label="Store phone"
            type="tel"
            value={phone}
            onChange={(value) => {
              setPhone(value);
              setError("");
            }}
          />

          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
