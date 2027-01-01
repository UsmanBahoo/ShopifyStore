import { useEffect, useRef, useState } from "react";
import {
  LayoutTemplate,
  ChevronRight,
  GripVertical,
  PlusCircle,
  Check,
  Trash2,
  Pencil,
} from "lucide-react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const initialItems = [
  { id: "orders", label: "Orders", link: "", editing: false },
  { id: "profile", label: "Profile", link: "", editing: false },
];

export default function CustomerAccountMainMenuEditor() {
  const [name, setName] = useState("Customer account main menu");
  const [items, setItems] = useState(initialItems);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const nextId = useRef(0);

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!active) return;
        const menu = settings.customerAccountMenu;
        setName(menu?.name || "Customer account main menu");
        setItems(
          Array.isArray(menu?.items)
            ? menu.items.map((item) => ({ ...item, editing: false }))
            : initialItems,
        );
        setDirty(false);
        setLoaded(true);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load customer account menu.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNameChange = (e) => {
    setName(e.target.value);
    setDirty(true);
    setSaveMessage("");
  };

  const handleAddItem = () => {
    nextId.current += 1;
    setItems((prev) => [
      ...prev,
      {
        id: `menu-item-${Date.now()}-${nextId.current}`,
        label: "",
        link: "",
        editing: true,
      },
    ]);
    setError("");
    setSaveMessage("");
  };

  const updateItem = (id, field, value) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: value } : it))
    );
    setSaveMessage("");
  };

  const confirmItem = (id) => {
    const item = items.find((entry) => entry.id === id);
    if (!item?.label.trim()) {
      setError("Enter a label before confirming the menu item.");
      return;
    }
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, editing: false } : it))
    );
    setDirty(true);
    setError("");
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    setDirty(true);
    setError("");
    setSaveMessage("");
  };

  const editItem = (id) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, editing: true } : it))
    );
  };

  const saveMenu = async () => {
    if (!name.trim()) {
      setError("Menu name is required.");
      return;
    }
    if (items.some((item) => item.editing)) {
      setError("Confirm or remove each menu item before saving.");
      return;
    }

    setSaving(true);
    setError("");
    setSaveMessage("");
    try {
      const settings = await updateGeneralStoreSettingsRequest({
        customerAccountMenu: {
          name,
          items: items.map(({ id, label, link }) => ({ id, label, link })),
        },
      });
      const savedMenu = settings.customerAccountMenu;
      setName(savedMenu.name);
      setItems(savedMenu.items.map((item) => ({ ...item, editing: false })));
      setDirty(false);
      setSaveMessage("Saved");
    } catch (requestError) {
      setError(requestError.message || "Could not save customer account menu.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !loaded) {
    return (
      <div className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700">
        {error || "Loading customer account menu..."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-[13px] text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <div className="flex items-center gap-1.5 text-[16px]">
          <LayoutTemplate size={18} strokeWidth={2} className="text-gray-700" />
          <ChevronRight size={15} className="text-gray-400" />
          <span className="font-semibold text-gray-900">Customer account main menu</span>
        </div>
        <button className="rounded-md bg-gray-200 px-3 py-1.5 text-[13px] font-semibold text-gray-800 hover:bg-gray-300">
          Duplicate
        </button>
      </div>

      <div className="mx-5 flex flex-col gap-4">
        {/* Name card */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <label className="mb-1.5 block font-medium text-gray-900">Name</label>
          <input
            type="text"
            value={name}
            onChange={handleNameChange}
            maxLength={120}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-[13px] text-gray-900 outline-none focus:border-gray-500"
          />
          <p className="mt-2 text-gray-500">
            Handle: {name.trim().toLowerCase().replace(/\s+/g, "-")}
          </p>
        </div>

        {/* Menu items card */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="mb-3 font-semibold text-gray-900">Menu items</h3>

          <div className="flex flex-col gap-2.5">
            {items.map((item) =>
              item.editing ? (
                <div
                  key={item.id}
                  className="flex items-end gap-3 rounded-md border border-gray-200 p-3"
                >
                  <GripVertical
                    size={15}
                    className="mb-2.5 shrink-0 cursor-grab text-gray-400"
                  />

                  <div className="flex-1">
                    <label className="mb-1 block text-[12px] font-medium text-gray-900">
                      Label
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., About us"
                      value={item.label}
                      onChange={(e) => updateItem(item.id, "label", e.target.value)}
                      maxLength={80}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-[13px] text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-500"
                    />
                  </div>

                  <div className="flex-1">
                    <label className="mb-1 block text-[12px] font-medium text-gray-900">
                      Link
                    </label>
                    <input
                      type="text"
                      placeholder="Search or paste link"
                      value={item.link}
                      onChange={(e) => updateItem(item.id, "link", e.target.value)}
                      maxLength={500}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-[13px] text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => confirmItem(item.id)}
                    className="mb-2.5 shrink-0 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    aria-label="Confirm item"
                  >
                    <Check size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="mb-2.5 shrink-0 rounded p-1 text-gray-500 hover:bg-gray-100"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ) : (
                <div
                  key={item.id}
                  className="group flex items-center gap-2.5 rounded-md border border-gray-200 px-3 py-2.5 hover:bg-gray-50"
                >
                  <GripVertical size={15} className="cursor-grab text-gray-400" />
                  <span className="flex-1 text-gray-900">{item.label}</span>
                  <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => editItem(item.id)}
                      className="rounded p-1 text-gray-500 hover:bg-gray-200 hover:text-gray-900"
                      aria-label="Edit item"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded p-1 text-gray-500 hover:bg-gray-200 hover:text-gray-900"
                      aria-label="Delete item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )
            )}

            <button
              type="button"
              onClick={handleAddItem}
              className="flex items-center gap-2 rounded-md border border-gray-200 px-3 py-2.5 text-left text-blue-600 hover:bg-gray-50"
            >
              <PlusCircle size={16} />
              <span className="font-medium">Add menu item</span>
            </button>
          </div>
        </div>

        {/* Save button */}
        {error && (
          <p role="alert" className="mb-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mb-6 flex items-center justify-end gap-3">
          {saveMessage && (
            <p role="status" className="text-sm text-green-700">
              {saveMessage}
            </p>
          )}
          <button
            type="button"
            onClick={saveMenu}
            disabled={!dirty || saving || items.some((item) => item.editing)}
            className={`rounded-md px-4 py-2 text-[13px] font-semibold text-white ${
              dirty && !saving && !items.some((item) => item.editing)
                ? "bg-gray-900 hover:bg-gray-800"
                : "cursor-not-allowed bg-gray-300"
            }`}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
