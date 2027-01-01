import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, MoreHorizontal, Pencil, PlusCircle } from "lucide-react";
import EditBusinessDetailsModal from "./EditBusinessDetailsModal";
import SwitchBusinessDetailsModal from "./SwitchBusinessDetailsModal";

const MENU_ITEMS = [
  { label: "Edit", Icon: Pencil },
  { label: "Switch", Icon: ArrowLeftRight },
  { label: "Add entity", Icon: PlusCircle },
];

export default function BusinessDetails({ details, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [switchError, setSwitchError] = useState("");
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <section className="bg-white rounded-xl border border-gray-200 mb-5">
      <div className="p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">
          Business details
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Business entity used for financial products, markets, apps, and taxes
          in this shop
        </p>

        <div className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-6 rounded-sm overflow-hidden flex items-center justify-center bg-green-800">
              <span className="text-white text-[10px]">&#9790;</span>
            </div>
            <div className="leading-tight">
              <div className="text-sm text-gray-900">{details.name}</div>
              <div className="text-sm text-gray-500">
                {details.type ? `${details.type} · ` : ""}
                {details.country}
              </div>
            </div>
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label="Entity actions"
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className={`w-8 h-7 rounded-md flex items-center justify-center text-gray-600 hover:bg-gray-200 ${
                open ? "bg-gray-200" : "bg-gray-100"
              }`}
            >
              <MoreHorizontal size={16} />
            </button>

            {open && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl border border-gray-200 shadow-lg py-1.5 z-20"
              >
                {MENU_ITEMS.map(({ label, Icon }) => (
                  <button
                    key={label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      if (label === "Edit" || label === "Add entity") {
                        setShowEditModal(true);
                      }
                      if (label === "Switch") {
                        setSwitchError("");
                        setShowSwitchModal(true);
                      }
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-900 hover:bg-gray-50 text-left"
                  >
                    <Icon size={16} className="text-gray-600" strokeWidth={1.75} />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gray-100 border-t border-gray-200 rounded-b-xl px-5 py-3.5 text-sm text-gray-600">
        Manage entities in{" "}
        <span className="underline cursor-pointer">Organization settings</span>
      </div>
      </section>
      <EditBusinessDetailsModal
        open={showEditModal}
        value={details.type}
        country={details.country}
        onSelect={(type) => onUpdate({ type })}
        onCountrySelect={(country) => onUpdate({ country })}
        onClose={() => setShowEditModal(false)}
      />
      <SwitchBusinessDetailsModal
        open={showSwitchModal}
        error={switchError}
        onClose={() => {
          setShowSwitchModal(false);
          setSwitchError("");
        }}
        onContinue={async (entity) => {
          setSwitchError("");
          try {
            const saved = await onUpdate({ name: entity.name, country: entity.country });
            if (saved === false) {
              setSwitchError("Could not save the selected business details.");
              return;
            }
            setShowSwitchModal(false);
          } catch (error) {
            setSwitchError(error.message || "Could not save the selected business details.");
          }
        }}
      />
    </>
  );
}
