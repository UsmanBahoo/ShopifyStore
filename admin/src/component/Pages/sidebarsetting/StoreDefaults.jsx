import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown, MoreHorizontal } from "lucide-react";

function SelectField({ label, hint, options, value, onChange }) {
  return (
    <div>
      <label className="block text-sm text-gray-900 mb-1.5">{label}</label>
      <div className="relative">
        <select
          value={value || options[0]}
          onChange={(event) => onChange?.(event.target.value)}
          className="w-full appearance-none border border-gray-400 rounded-lg px-3 py-2 pr-9 text-sm text-gray-900 bg-[#fdfdfd] focus:outline-none focus:ring-2 focus:ring-gray-800/30"
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronsUpDown
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-700"
        />
      </div>
      {hint && <p className="text-xs text-gray-600 mt-1.5">{hint}</p>}
    </div>
  );
}

export default function StoreDefaults({
  defaults,
  onChangeCurrency,
  onChangeFormatting,
  onChangeDefault,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const onDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const menuItems = [
    {
      label: "Pakistani Rupee (PKR Rs)",
      onClick: () => onChangeCurrency?.("Pakistani Rupee (PKR Rs)"),
    },
    {
      label: "United States Dollar (USD $)",
      onClick: () => onChangeCurrency?.("United States Dollar (USD $)"),
    },
    {
      label: "Format: Rs 1,000.00",
      onClick: () => onChangeFormatting?.("symbol_before"),
    },
    {
      label: "Format: 1,000.00 Rs",
      onClick: () => onChangeFormatting?.("symbol_after"),
    },
  ];

  return (
    <section className="bg-white rounded-xl border border-gray-200">
      <div className="p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Store defaults
        </h2>

        <div className="flex items-center justify-between gap-3 border border-gray-200 bg-gray-50 rounded-lg px-3 py-3 mb-4">
          <div className="min-w-0">
            <div className="text-sm text-gray-900 mb-0.5">Currency display</div>
            <p className="text-sm text-gray-600">
              To manage the currencies customers see, go to{" "}
              <span className="underline cursor-pointer">Markets</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-gray-700 bg-gray-200 rounded-full px-3 py-1.5 whitespace-nowrap">
              {defaults.currency}
            </span>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-label="Currency actions"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((value) => !value)}
                className={`w-8 h-7 rounded-md flex items-center justify-center text-gray-700 hover:bg-gray-300 ${
                  menuOpen ? "bg-gray-300" : "bg-gray-200"
                }`}
              >
                <MoreHorizontal size={16} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg p-1.5 z-20"
                >
                  {menuItems.map(({ label, onClick }) => (
                    <button
                      key={label}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onClick?.();
                      }}
                      className="w-full text-left text-sm text-gray-900 rounded-lg px-3 py-2 hover:bg-gray-100"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mb-5">
          <SelectField
            label="Backup Region"
            options={["Pakistan"]}
            value={defaults.backupRegion}
            onChange={(value) => onChangeDefault("backupRegion", value)}
            hint="Determines settings for customers outside of your markets"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5">
          <SelectField
            label="Unit system"
            options={["Metric system", "Imperial system"]}
            value={defaults.unitSystem}
            onChange={(value) => onChangeDefault("unitSystem", value)}
          />
          <SelectField
            label="Default weight unit"
            options={["Kilogram (kg)", "Gram (g)", "Pound (lb)", "Ounce (oz)"]}
            value={defaults.weightUnit}
            onChange={(value) => onChangeDefault("weightUnit", value)}
          />
        </div>

        <SelectField
          label="Time zone"
          options={["(GMT+05:00) Islamabad, Karachi"]}
          value={defaults.timeZone}
          onChange={(value) => onChangeDefault("timeZone", value)}
          hint="Sets the time for when orders and analytics are recorded"
        />
      </div>

      <div className="bg-gray-100 border-t border-gray-200 rounded-b-xl px-5 py-4 text-sm text-gray-600">
        To change your user level time zone and language visit your{" "}
        <span className="underline cursor-pointer">account settings</span>
      </div>
    </section>
  );
}