import { useState } from "react";
import { Info } from "lucide-react";

const FULFILL_OPTIONS = [
  { id: "all", label: "Automatically fulfill the order's line items" },
  { id: "gift", label: "Automatically fulfill only the gift cards of the order" },
  { id: "none", label: "Don't fulfill any of the order's line items automatically" },
];

function Checkbox({ checked, onChange, label, hint }) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="w-4 h-4 mt-0.5 rounded accent-gray-900 shrink-0"
      />
      <span>
        <span className="text-sm text-gray-900 block">{label}</span>
        {hint && <span className="text-sm text-gray-500 block mt-0.5">{hint}</span>}
      </span>
    </label>
  );
}

export default function OrderProcessing({
  defaultValue = { fulfill: "all", notify: false, fraud: false, archive: true },
  onChange,
}) {
  const [settings, setSettings] = useState(defaultValue);

  const update = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    onChange?.(next);
  };

  return (
    <section className="bg-white rounded-xl border border-gray-200 p-5 mt-5">
      <div className="flex items-center gap-1.5 mb-3">
        <h2 className="text-sm font-semibold text-gray-900">Order processing</h2>
        <span title="Choose how orders are handled after payment">
          <Info size={15} className="text-gray-500" strokeWidth={1.75} />
        </span>
      </div>

      <p className="text-sm text-gray-900 mb-3">After an order has been paid</p>

      <div role="radiogroup" className="flex flex-col gap-3 mb-6">
        {FULFILL_OPTIONS.map((option) => (
          <div key={option.id}>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="order-fulfill"
                checked={settings.fulfill === option.id}
                onChange={() => update({ fulfill: option.id })}
                className="w-4 h-4 accent-gray-900"
              />
              <span className="text-sm text-gray-900">{option.label}</span>
            </label>

            {option.id === "all" && settings.fulfill === "all" && (
              <div className="flex flex-col gap-3 mt-3 ml-6.5">
                <Checkbox
                  checked={settings.notify}
                  onChange={(value) => update({ notify: value })}
                  label="Notify customers of their shipment"
                />
                <Checkbox
                  checked={settings.fraud}
                  onChange={(value) => update({ fraud: value })}
                  label="Automatically fulfill all orders, even those with a high risk of fraud"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="text-sm text-gray-900 mb-3">
        After an order has been fulfilled and paid, or when all items have been
        refunded
      </p>

      <Checkbox
        checked={settings.archive}
        onChange={(value) => update({ archive: value })}
        label="Automatically archive the order"
        hint="The order will be removed from your list of open orders."
      />
    </section>
  );
}
