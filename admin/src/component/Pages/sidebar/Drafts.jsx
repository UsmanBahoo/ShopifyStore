import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  SquarePen,
  X,
  ChevronLeft,
  ChevronsUpDown,
  Globe,
  Info,
  Mic,
  Network,
  PanelRight,
  Pencil,
  Plus,
  Search,
} from "lucide-react";

/* ---------- Empty state illustration ---------- */
function DraftIllustration() {
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <clipPath id="draftCircle">
          <circle cx="80" cy="80" r="74" />
        </clipPath>
      </defs>

      {/* backdrop */}
      <circle cx="80" cy="80" r="74" fill="#EDEEEE" />

      {/* document */}
      <path d="M24 4 H110 L137 28 V118 H24 Z" fill="#FFFFFF" />
      <path d="M110 4 L137 28 H118 Q110 28 110 20 Z" fill="#DADCDC" />

      {/* shirt tile */}
      <rect x="34" y="16" width="52" height="47" fill="#EAEAEA" />
      <rect x="34" y="48" width="52" height="15" fill="#D4D4D4" />
      <path d="M48 24 L58 29 Q60 33 66 29 L76 24 L83 33 L75 38 L75 52 H51 V38 L43 33 Z" fill="#D9644F" />

      {/* right info */}
      <rect x="96" y="40" width="29" height="3" rx="1.5" fill="#CFCFCF" />
      <circle cx="99" cy="58" r="2.4" fill="#D9644F" />
      <circle cx="111" cy="58" r="2.4" fill="#CFCFCF" />
      <circle cx="123" cy="58" r="2.4" fill="#CFCFCF" />

      {/* rows */}
      <rect x="34" y="73" width="22" height="5" rx="1" fill="#E2E2E2" />
      <rect x="64" y="73" width="12" height="4" rx="1" fill="#E2E2E2" />
      <rect x="90" y="73" width="28" height="4" rx="1" fill="#E2E2E2" />
      <rect x="34" y="84" width="22" height="5" rx="1" fill="#E2E2E2" />
      <rect x="64" y="84" width="18" height="5" rx="1" fill="#E2E2E2" />
      <rect x="90" y="84" width="36" height="5" rx="1" fill="#E2E2E2" />
      <rect x="34" y="100" width="48" height="20" fill="#E9E9E9" />
      <rect x="90" y="99" width="36" height="4" rx="1" fill="#E2E2E2" />
      <rect x="90" y="110" width="28" height="4" rx="1" fill="#E2E2E2" />

      {/* teal tray */}
      <g clipPath="url(#draftCircle)">
        <path d="M0 118 H160 V160 H0 Z" fill="#3AA79B" />
        <path d="M54 118 L58 128 H102 L106 118 Z" fill="#2E8C82" />
        <path d="M58 128 H102 V131 H58 Z" fill="#5CBDB2" />
      </g>
    </svg>
  );
}

/* ---------- Shared: Sidekick bar ---------- */
function SidekickBar() {
  return (
    <div className="fixed bottom-2 left-1/2 w-94 max-w-[calc(100%-24px)] -translate-x-1/2">
      <div className="flex h-12.5 items-center gap-2.5 rounded-full border border-gray-200 bg-white pl-4 pr-3 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 ring-2 ring-indigo-200">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5">
            <circle cx="6.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <circle cx="13.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <line x1="9.5" y1="10" x2="10.5" y2="10" stroke="#fff" strokeWidth="1.2" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Work with Sidekick"
          className="min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-gray-400 focus:outline-none"
        />
        <button type="button" aria-label="Add" className="text-gray-600 hover:text-gray-900">
          <Plus className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Voice" className="text-gray-600 hover:text-gray-900">
          <Mic className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <span className="h-4 w-px bg-gray-200" />
        <button type="button" aria-label="Toggle panel" className="text-gray-600 hover:text-gray-900">
          <PanelRight className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}

/* ---------- Screen 1: Drafts empty state ---------- */
function DraftsEmpty({ onCreate }) {
  return (
    <div className="relative min-h-screen bg-white font-sans text-[#303030] antialiased">
      <header className="flex items-center gap-2 px-4 pt-4 text-gray-800">
        <SquarePen className="h-4 w-4" strokeWidth={1.8} />
        <span className="text-[13px] font-medium">Drafts</span>
      </header>

      <div className="mx-4 mt-6 rounded-[22px] border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col items-center px-6 pb-24 pt-16 text-center">
          <DraftIllustration />
          <h2 className="mt-9 text-[15px] font-medium text-gray-950">Manually create orders and invoices</h2>
          <p className="mt-2 max-w-sm text-[12.5px] leading-4.5 text-gray-900">
            Use draft orders to take orders over the phone, email invoices to customers, and collect payments.
          </p>
          <button
            type="button"
            onClick={onCreate}
            className="mt-4 rounded-full bg-[#1a1a1a] px-3 py-1.5 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-[#303030]"
          >
            Create draft order
          </button>
        </div>
      </div>

      <p className="mt-7 text-center text-[12.5px] font-medium text-gray-950">
        <a href="#" className="hover:underline">
          Learn more about creating draft orders
        </a>
      </p>

      <SidekickBar />
    </div>
  );
}

/* ---------- Screen 2 helpers ---------- */
const fieldCls =
  "h-8 w-full rounded-lg border border-gray-300 bg-white text-[12.5px] text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none";

const PillButton = ({ children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-7 items-center gap-1.5 rounded-full bg-gray-200 px-3 text-[12px] font-medium text-gray-900 hover:bg-gray-300"
  >
    <Plus className="h-3 w-3" strokeWidth={2.5} />
    {children}
  </button>
);

const SideTitle = ({ children, action }) => (
  <div className="flex items-center justify-between">
    <p className="text-[12.5px] font-semibold">{children}</p>
    {action}
  </div>
);

const CURRENCIES = ["US Dollar (USD $)", "Pakistani Rupee (PKR ₨)", "Euro (EUR €)", "British Pound (GBP £)"];

/* ---------- Modal shell ---------- */
function Modal({ title, onClose, widthCls, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex w-full flex-col rounded-[22px] bg-white shadow-2xl ${widthCls}`}
      >
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="text-[14.5px] font-semibold text-gray-950">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const CancelBtn = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-gray-950 shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-gray-50"
  >
    Cancel
  </button>
);

const PrimaryBtn = ({ disabled, onClick, children }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
      disabled ? "cursor-not-allowed bg-gray-200 text-gray-400" : "bg-[#1a1a1a] text-white hover:bg-[#303030]"
    }`}
  >
    {children}
  </button>
);

/* ---------- Select products modal ---------- */
function SelectProductsModal({ onClose, products, onAdd }) {
  const [selected, setSelected] = useState([]);
  const selectedCount = selected.length;

  const toggle = (product) => {
    setSelected((current) =>
      current.some((item) => item.product === product._id)
        ? current.filter((item) => item.product !== product._id)
        : [
            ...current,
            {
              product: product._id,
              name: product.title,
              price: Number(product.price || 0),
              qty: 1,
              taxable: product.chargeTax !== false,
              physical: product.physicalProduct !== false,
              weight: product.weight
                ? { value: Number(product.weight), unit: product.weightUnit || "kg" }
                : null,
            },
          ],
    );
  };

  return (
    <Modal title="Select products" onClose={onClose} widthCls="h-[590px] max-h-[92vh] max-w-[623px]">
      {products.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 pb-6">
          <Ban className="h-4 w-4 text-gray-950" strokeWidth={1.8} />
          <p className="text-[13.5px] font-medium text-gray-950">No products found</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {products.map((product) => {
            const checked = selected.some((item) => item.product === product._id);
            return (
              <button
                type="button"
                key={product._id}
                onClick={() => toggle(product)}
                className="mb-2 flex w-full items-center gap-3 rounded-lg border border-gray-200 px-3 py-2 text-left hover:bg-gray-50"
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-sm border ${checked ? "border-gray-950 bg-gray-950" : "border-gray-300"}`}>
                  {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{product.title}</span>
                <span className="text-[12.5px] text-gray-600">PKR {Number(product.price || 0).toFixed(2)}</span>
              </button>
            );
          })}
        </div>
      )}
      <div className="flex items-center justify-between px-4 pb-4">
        <span className="rounded-full bg-gray-100 px-3 py-2 text-[12px] font-medium text-gray-400">
          {selectedCount}/500 variants selected
        </span>
        <div className="flex items-center gap-2">
          <CancelBtn onClick={onClose} />
          <PrimaryBtn disabled={selectedCount === 0} onClick={() => onAdd(selected)}>
            Add
          </PrimaryBtn>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- Add custom item modal ---------- */
const modalField =
  "h-9 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-[13px] text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none";

const DarkCheck = ({ id, checked, onChange, children }) => (
  <label htmlFor={id} className="flex cursor-pointer items-center gap-2.5 text-[13px]">
    <input id={id} type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
    <span
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
        checked ? "border-gray-950 bg-gray-950" : "border-gray-300 bg-white"
      }`}
    >
      {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
    </span>
    <span>{children}</span>
  </label>
);

function CustomItemModal({ currencySymbol, onClose, onAdd }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("1");
  const [taxable, setTaxable] = useState(true);
  const [physical, setPhysical] = useState(true);
  const [weight, setWeight] = useState("0");
  const [unit, setUnit] = useState("kg");

  const bumpQty = (d) => setQty(String(Math.max(1, (parseInt(qty, 10) || 0) + d)));
  const canAdd = name.trim().length > 0;

  const submit = () => {
    if (!canAdd) return;
    onAdd({
      id: Date.now(),
      name: name.trim(),
      price: parseFloat(price) || 0,
      qty: Math.max(1, parseInt(qty, 10) || 1),
      taxable,
      physical,
      weight: physical ? { value: parseFloat(weight) || 0, unit } : null,
    });
  };

  return (
    <Modal title="Add custom item" onClose={onClose} widthCls="max-w-[610px]">
      <div className="px-5 pb-2 pt-5">
        <div className="grid grid-cols-[1fr_140px_140px] gap-3">
          <div>
            <label htmlFor="ci-name" className="mb-1.5 block text-[13px] font-medium">
              Item name
            </label>
            <input id="ci-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus className={modalField} />
          </div>
          <div>
            <label htmlFor="ci-price" className="mb-1.5 block text-[13px] font-medium">
              Price
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-600">
                {currencySymbol}
              </span>
              <input
                id="ci-price"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ""))}
                placeholder="0.00"
                className={`${modalField} pl-7 placeholder:text-gray-500`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="ci-qty" className="mb-1.5 block text-[13px] font-medium">
              Quantity
            </label>
            <div className="relative">
              <input
                id="ci-qty"
                type="number"
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className={`${modalField} pr-9 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
              />
              <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 flex-col rounded-md bg-gray-100 px-1 py-0.5">
                <button type="button" aria-label="Increase" onClick={() => bumpQty(1)} className="text-gray-600 hover:text-gray-950">
                  <ChevronUp className="h-3 w-3" strokeWidth={2.5} />
                </button>
                <button type="button" aria-label="Decrease" onClick={() => bumpQty(-1)} className="text-gray-600 hover:text-gray-950">
                  <ChevronDown className="h-3 w-3" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <DarkCheck id="ci-tax" checked={taxable} onChange={(e) => setTaxable(e.target.checked)}>
            Item is taxable
          </DarkCheck>
          <DarkCheck id="ci-phys" checked={physical} onChange={(e) => setPhysical(e.target.checked)}>
            Item is a physical product
          </DarkCheck>
        </div>

        {physical && (
          <div className="mt-5">
            <label htmlFor="ci-weight" className="mb-1.5 block text-[13px] font-medium">
              Item weight (optional)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="ci-weight"
                inputMode="decimal"
                value={weight}
                onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ""))}
                className={`${modalField} max-w-58`}
              />
              <div className="relative">
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  aria-label="Weight unit"
                  className="h-9 appearance-none rounded-[10px] border border-gray-300 bg-white pl-3 pr-8 text-[13px] focus:border-gray-900 focus:outline-none"
                >
                  {["kg", "g", "lb", "oz"].map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-700" />
              </div>
            </div>
            <p className="mt-2 text-[12px] text-gray-600">Used to calculate shipping rates accurately</p>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 px-5 pb-5 pt-4">
        <CancelBtn onClick={onClose} />
        <PrimaryBtn disabled={!canAdd} onClick={submit}>
          Add item
        </PrimaryBtn>
      </div>
    </Modal>
  );
}

/* ---------- Screen 2: Create order ---------- */
function CreateOrder({ onBack }) {
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState("");
  const [customer, setCustomer] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [tags, setTags] = useState("");
  const [modal, setModal] = useState(null); // null | "product" | "custom"
  const [items, setItems] = useState([]);
  const [discount] = useState(0);
  const [shipping] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/customers"),
      apiRequest("/products?status=Active&limit=500"),
    ])
      .then(([customerResult, productResult]) => {
        if (!active) return;
        setCustomers(Array.isArray(customerResult) ? customerResult : []);
        setProducts(Array.isArray(productResult?.products) ? productResult.products : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Customers and products could not be loaded");
      });
    return () => {
      active = false;
    };
  }, []);

  const code = currency.match(/\(([A-Z]{3})/)?.[1] ?? "USD";
  const sym = currency.match(/\(\w{3} (.)\)/)?.[1] ?? "$";
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const money = `${sym}${subtotal.toFixed(2)}`;
  const zero = `${sym}0.00`;

  const saveDraft = async () => {
    setSaving(true);
    setError("");
    try {
      await apiRequest("/drafts", {
        method: "POST",
        body: {
          name: customer || "Draft order",
          customer: customerId || undefined,
          notes,
          tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          currency: code,
          market: "United States",
          discountAmount: discount,
          shippingAmount: shipping,
          items: items.map((item) => ({
            product: item.product || undefined,
            name: item.name,
            price: item.price,
            quantity: item.qty,
            taxable: item.taxable !== false,
            physical: item.physical !== false,
            weight: item.weight || undefined,
          })),
        },
      });
      onBack();
    } catch (saveError) {
      setError(saveError.message || "Draft order could not be saved");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white pb-28 font-sans text-[#303030] antialiased">
      <header className="flex items-center gap-3 px-4 pt-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to drafts"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <div className="flex items-center gap-2 text-gray-700">
          <SquarePen className="h-3.75 w-3.75" strokeWidth={1.7} />
          <span className="text-[12.5px] font-medium">Drafts</span>
        </div>
      </header>

      <div className="mx-auto mt-6 flex w-full max-w-272 flex-col gap-10 px-4 lg:flex-row lg:gap-12 lg:px-0">
        {/* ---------- main ---------- */}
        <main className="min-w-0 flex-1">
          <h1 className="text-[24px] font-medium tracking-[-0.01em]">Create order</h1>

          <h2 className="mb-3 mt-8 text-[14px] font-medium">Products</h2>
          {items.length > 0 && (
            <ul className="mb-3 divide-y divide-gray-200 overflow-hidden rounded-[18px] border border-gray-200 bg-white text-[12.5px]">
              {items.map((it) => (
                <li key={it.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{it.name}</p>
                    <p className="text-gray-600">
                      {sym}
                      {it.price.toFixed(2)} × {it.qty}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span>
                      {sym}
                      {(it.price * it.qty).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${it.name}`}
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                      className="text-gray-600 hover:text-gray-950"
                    >
                      <X className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center justify-center gap-2 rounded-[18px] border border-dashed border-gray-300 py-4.5">
            <PillButton onClick={() => setModal("product")}>Product</PillButton>
            <PillButton onClick={() => setModal("custom")}>Custom item</PillButton>
          </div>

          <h2 className="mb-3 mt-9 text-[14px] font-medium">Payment</h2>
          <div className="overflow-hidden rounded-[18px] border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="space-y-1.75 p-4 text-[12.5px]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-gray-600">{money}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <button type="button" className="text-left hover:text-gray-900">
                  Add discount
                </button>
                <span>{zero}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <button type="button" className="text-left hover:text-gray-900">
                  Add shipping or delivery
                </button>
                <span>{zero}</span>
              </div>
              <div className="flex items-center text-gray-500">
                <span className="flex w-57.5 items-center gap-1.5">
                  Estimated tax <Info className="h-3.5 w-3.5 text-gray-700" strokeWidth={1.8} />
                </span>
                <span className="text-gray-700">Not calculated</span>
              </div>
              <div className="flex justify-between pt-0.5 font-semibold text-gray-950">
                <span>Total</span>
                <span>
                  {money} {code}
                </span>
              </div>
            </div>
            {items.length === 0 && (
              <div className="border-t border-gray-200 bg-[#f7f7f7] px-4 py-4 text-[12.5px]">
                Add a product to calculate total and view payment options
              </div>
            )}
          </div>
        </main>

        {/* ---------- sidebar ---------- */}
        <aside className="w-full shrink-0 lg:w-70">
          <div className="border-b border-gray-200 pb-4 pt-1.5">
            <SideTitle
              action={
                <button
                  type="button"
                  aria-label="Add notes"
                  onClick={() => setShowNotes((v) => !v)}
                  className="mr-1 text-gray-700 hover:text-gray-950"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.8} />
                </button>
              }
            >
              Notes
            </SideTitle>
            {showNotes && (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                aria-label="Notes"
                className="mt-3 w-full rounded-lg border border-gray-300 p-2 text-[12.5px] focus:border-gray-900 focus:outline-none"
              />
            )}
          </div>

          <div className="border-b border-gray-200 py-4">
            <p className="mb-2.5 text-[12.5px] font-semibold">Customer</p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
              <input
                value={customer}
                list="draft-customers"
                onChange={(e) => {
                  const value = e.target.value;
                  setCustomer(value);
                  const match = customers.find(
                    (item) => item.name === value || item.email === value,
                  );
                  setCustomerId(match?._id || "");
                }}
                aria-label="Search customer"
                className={`${fieldCls} pl-9 pr-3`}
              />
              <datalist id="draft-customers">
                {customers.map((item) => (
                  <option key={item._id} value={item.name}>
                    {item.email}
                  </option>
                ))}
              </datalist>
            </div>
          </div>

          <div className="border-b border-gray-200 py-4">
            <SideTitle
              action={
                <button type="button" aria-label="Edit markets" className="mr-1 text-gray-700 hover:text-gray-950">
                  <Network className="h-4 w-4" strokeWidth={1.7} />
                </button>
              }
            >
              Markets
            </SideTitle>
            <span className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gray-200 px-2 py-1 text-[12.5px] font-medium">
              <Globe className="h-3.5 w-3.5" strokeWidth={1.9} />
              United States
            </span>

            <p className="mb-1.5 mt-3.5 text-[12.5px] font-medium">Currency</p>
            <div className="relative">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Currency"
                className={`${fieldCls} appearance-none pl-3 pr-9`}
              >
                {CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-700" />
            </div>
          </div>

          <div className="py-4">
            <SideTitle
              action={
                <button type="button" aria-label="Edit tags" className="mr-1 text-gray-700 hover:text-gray-950">
                  <Pencil className="h-3.75 w-3.75" strokeWidth={1.7} />
                </button>
              }
            >
              Tags
            </SideTitle>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              aria-label="Tags"
              className={`${fieldCls} mt-3 px-3`}
            />
          </div>
        </aside>
      </div>

      <SidekickBar />

      {error && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 rounded-lg bg-red-50 px-4 py-2 text-[12.5px] text-red-700">
          {error}
        </div>
      )}

      <div className="fixed bottom-4 right-4 z-40 flex gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-gray-300 bg-white px-4 py-2 text-[12.5px] font-medium"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={saveDraft}
          disabled={saving}
          className="rounded-full bg-[#1a1a1a] px-4 py-2 text-[12.5px] font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {saving ? "Saving..." : "Save draft"}
        </button>
      </div>

      {modal === "product" && (
        <SelectProductsModal
          onClose={() => setModal(null)}
          products={products}
          onAdd={(selected) => {
            setItems((prev) => [...prev, ...selected]);
            setModal(null);
          }}
        />
      )}
      {modal === "custom" && (
        <CustomItemModal
          currencySymbol={sym}
          onClose={() => setModal(null)}
          onAdd={(item) => {
            setItems((prev) => [...prev, item]);
            setModal(null);
          }}
        />
      )}
    </div>
  );
}

/* ---------- Root ---------- */
export default function Drafts() {
  const [view, setView] = useState("empty"); // "empty" | "create"
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDrafts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/drafts");
      setDrafts(Array.isArray(result?.drafts) ? result.drafts : []);
    } catch (loadError) {
      setError(loadError.message || "Draft orders could not be loaded");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/drafts")
      .then((result) => {
        if (!active) return;
        setDrafts(Array.isArray(result?.drafts) ? result.drafts : []);
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError.message || "Draft orders could not be loaded");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (view === "create") {
    return <CreateOrder onBack={() => { setView("empty"); loadDrafts(); }} />;
  }

  if (loading) {
    return <div className="p-8 text-[13px] text-gray-600">Loading drafts...</div>;
  }

  if (drafts.length === 0) {
    return (
      <div>
        {error && <div className="px-4 pt-3 text-[12.5px] text-red-600">{error}</div>}
        <DraftsEmpty onCreate={() => setView("create")} />
      </div>
    );
  }

  const deleteDraft = async (draftId) => {
    if (!window.confirm("Delete this draft order?")) return;
    try {
      await apiRequest(`/drafts/${draftId}`, { method: "DELETE" });
      await loadDrafts();
    } catch (deleteError) {
      setError(deleteError.message || "Draft order could not be deleted");
    }
  };

  return (
    <div className="min-h-screen bg-white p-4 font-sans text-[#303030]">
      <header className="mx-auto flex max-w-5xl items-center justify-between py-2">
        <div className="flex items-center gap-2">
          <SquarePen className="h-4 w-4" />
          <span className="text-[13px] font-medium">Drafts</span>
        </div>
        <button
          type="button"
          onClick={() => setView("create")}
          className="rounded-full bg-[#1a1a1a] px-3 py-1.5 text-[12.5px] font-semibold text-white"
        >
          Create draft order
        </button>
      </header>

      {error && <div className="mx-auto max-w-5xl py-2 text-[12.5px] text-red-600">{error}</div>}

      <div className="mx-auto mt-4 max-w-5xl overflow-hidden rounded-[18px] border border-gray-200">
        {drafts.map((draft) => (
          <div key={draft._id} className="flex items-center justify-between border-b border-gray-200 px-4 py-3 last:border-b-0">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium">
                {draft.name || draft.customer?.name || "Draft order"}
              </p>
              <p className="text-[12px] text-gray-500">
                {draft.items?.length || 0} items · {draft.currency} {Number(draft.totalAmount || 0).toFixed(2)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => deleteDraft(draft._id)}
              className="rounded-full px-3 py-1.5 text-[12px] text-red-600 hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}