import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Inbox,
  Mic,
  PanelRight,
  Plus,
  PlusCircle,
  Search,
  Tag,
  Truck,
  X,
} from "lucide-react";

const discountTypes = [
  {
    id: "amount-off-products",
    icon: Tag,
    title: "Amount off products",
    description: "Discount specific products or collections of products",
  },
  {
    id: "buy-x-get-y",
    icon: Tag,
    title: "Buy X get Y",
    description: "Discount specific products or collections of products",
  },
  {
    id: "amount-off-order",
    icon: Inbox,
    title: "Amount off order",
    description: "Discount the total order amount",
  },
  {
    id: "free-shipping",
    icon: Truck,
    title: "Free shipping",
    description: "Offer free shipping on an order",
  },
];

/* ---------- Select discount type modal ---------- */
function SelectDiscountTypeModal({ open, onClose, onSelect }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="discount-type-title"
        className="w-full max-w-156.5 overflow-hidden rounded-[20px] bg-white shadow-2xl"
      >
        {/* header */}
        <div className="flex h-14 items-center justify-between px-5 pt-1">
          <h2 id="discount-type-title" className="text-[15px] font-semibold text-[#303030]">
            Select discount type
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* options */}
        <ul>
          {discountTypes.map(({ id, icon: Icon, title, description }) => (
            <li key={id} className="border-t border-gray-200 first:border-t-0">
              <button
                type="button"
                onClick={() => onSelect(id)}
                className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 text-[#303030]" strokeWidth={1.7} />
                    <span className="text-[13.5px] font-medium text-[#303030]">{title}</span>
                  </div>
                  <p className="mt-2 pl-7 text-[13px] text-[#616161]">{description}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#303030]" strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>

        {/* footer */}
        <div className="flex justify-end px-4 pb-4 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Create discount
   ============================================================ */
const fieldCls =
  "h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[13px] text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none";

const FormCard = ({ children, className = "" }) => (
  <div className={`rounded-[18px] border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${className}`}>
    {children}
  </div>
);

const Section = ({ title, action, children, className = "" }) => (
  <section className={className}>
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[14.5px] font-medium">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const FieldLabel = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-[12.5px] font-medium">
    {children}
  </label>
);

const SelectBox = ({ id, value, onChange, options }) => (
  <div className="relative">
    <select
      id={id}
      value={value}
      onChange={onChange}
      className="h-8 w-full appearance-none rounded-lg border border-gray-300 bg-white pl-3 pr-9 text-[13px] shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
    <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-700" />
  </div>
);

const CheckRow = ({ id, checked, onChange, children }) => (
  <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-[12.5px]">
    <input id={id} type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
    <span
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
        checked ? "border-gray-900 bg-gray-900" : "border-gray-300 bg-white"
      }`}
    >
      {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
    </span>
    <span>{children}</span>
  </label>
);

const RadioRow = ({ id, name, checked, onChange, children }) => (
  <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-[12.5px]">
    <input id={id} name={name} type="radio" checked={checked} onChange={onChange} className="peer sr-only" />
    <span
      className={`h-4 w-4 shrink-0 rounded-full border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
        checked ? "border-[5px] border-gray-900 bg-white" : "border-gray-300 bg-white"
      }`}
    />
    <span>{children}</span>
  </label>
);

const fmtDate = (d) => {
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${date} at ${time}`;
};
const tzShort =
  new Intl.DateTimeFormat("en-US", { timeZoneName: "short" })
    .formatToParts(new Date())
    .find((p) => p.type === "timeZoneName")?.value ?? "";

const randomCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

const NumberField = ({ value, onChange, suffix, prefix, className = "", ariaLabel, step = 1 }) => {
  const bump = (d) => onChange(String(Math.max(0, (parseFloat(value) || 0) + d * step)));
  return (
    <div className={`relative ${className}`}>
      {prefix && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12.5px] text-gray-600">
          {prefix}
        </span>
      )}
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className={`${fieldCls} ${prefix ? "pl-6" : ""} ${suffix ? "pr-12 text-right" : "pr-6"} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-7 top-1/2 -translate-y-1/2 text-[12.5px] text-gray-600">
          {suffix}
        </span>
      )}
      <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 flex-col">
        <button type="button" aria-label="Increase" onClick={() => bump(1)} className="text-gray-500 hover:text-gray-900">
          <ChevronUp className="h-3 w-3" strokeWidth={2.5} />
        </button>
        <button type="button" aria-label="Decrease" onClick={() => bump(-1)} className="text-gray-500 hover:text-gray-900">
          <ChevronDown className="h-3 w-3" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

const SearchRow = ({ value, onChange, placeholder }) => (
  <div className="mt-2.5 flex gap-1.5">
    <div className="relative flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`${fieldCls} pl-9 placeholder:text-[#303030]`}
      />
    </div>
    <button type="button" className="h-8 rounded-lg bg-gray-200 px-3 text-[12.5px] font-medium hover:bg-gray-300">
      Browse
    </button>
  </div>
);

const TYPE_LABELS = {
  "amount-off-products": "Amount off products",
  "buy-x-get-y": "Buy X get Y",
  "amount-off-order": "Amount off order",
  "free-shipping": "Free shipping",
};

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

function CreateDiscount({ onBack, type = "amount-off-products" }) {
  const isBxgy = type === "buy-x-get-y";
  const isOrder = type === "amount-off-order";
  const isShip = type === "free-shipping";
  const TypeIcon = isShip ? Truck : isOrder ? Inbox : Tag;
  const typeLabel = TYPE_LABELS[type] ?? "Amount off products";

  // Buy X get Y state
  const [buyBasis, setBuyBasis] = useState("quantity"); // quantity | amount
  const [buyQty, setBuyQty] = useState("");
  const [buyFrom, setBuyFrom] = useState("Specific products");
  const [buyPurchaseType, setBuyPurchaseType] = useState("One-time purchase");
  const [buySearch, setBuySearch] = useState("");
  const [getQty, setGetQty] = useState("");
  const [getFrom, setGetFrom] = useState("Specific products");
  const [getSearch, setGetSearch] = useState("");
  const [getMode, setGetMode] = useState("percentage"); // percentage | amountOff | free
  const [getValue, setGetValue] = useState("");
  const [maxPerOrder, setMaxPerOrder] = useState(false);

  // Free shipping state
  const [countries, setCountries] = useState("all"); // all | selected
  const [excludeRates, setExcludeRates] = useState(false);

  const [method, setMethod] = useState("code"); // "code" | "automatic"
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");

  const [valueType, setValueType] = useState("Percentage");
  const [value, setValue] = useState("");
  const [appliesTo, setAppliesTo] = useState("Specific collections");
  const [purchaseType, setPurchaseType] = useState("One-time purchase");
  const [search, setSearch] = useState("");

  const [eligibility, setEligibility] = useState("All customers");

  const [minReq, setMinReq] = useState("none"); // none | amount | quantity
  const [minValue, setMinValue] = useState("");

  const [limitTotal, setLimitTotal] = useState(false);
  const [limitCustomer, setLimitCustomer] = useState(false);

  const [startDate] = useState(() => new Date());
  const [endDate, setEndDate] = useState(null);

  const [channels, setChannels] = useState(false);
  const [tags, setTags] = useState([]);

  const isCode = method === "code";
  const unit = valueType === "Percentage" ? "%" : "$";

  const bumpValue = (delta) => {
    const next = Math.max(0, (parseFloat(value) || 0) + delta);
    setValue(String(next));
  };

  const addTag = () => {
    const t = window.prompt("Add tag");
    if (t && t.trim()) setTags((prev) => [...prev, t.trim()]);
  };

  const purchaseText =
    purchaseType === "One-time purchase"
      ? "Applies to one-time purchases"
      : purchaseType === "Subscription"
      ? "Applies to subscription purchases"
      : "Applies to one-time and subscription purchases";

  const minText =
    minReq === "none"
      ? "No minimum purchase requirement"
      : minReq === "amount"
      ? minValue
        ? `Minimum purchase of $${minValue}`
        : "Minimum purchase amount"
      : minValue
      ? `Minimum purchase of ${minValue} items`
      : "Minimum quantity of items";

  const usageText =
    limitTotal || limitCustomer
      ? [limitTotal && "Limited number of uses", limitCustomer && "One use per customer"]
          .filter(Boolean)
          .join(" · ")
      : "No usage limits";

  const details = [
    eligibility,
    "For Online Store",
    ...(isBxgy
      ? []
      : isShip
      ? [purchaseText, countries === "all" ? "For all countries" : "For selected countries", minText]
      : [purchaseText, minText]),
    usageText,
    "Can't combine with other discounts",
    `Active from ${startDate.toDateString() === new Date().toDateString() ? "today" : fmtDate(startDate)}`,
  ];

  return (
    <div className="relative min-h-screen bg-white pb-28 font-sans text-[#303030] antialiased">
      {/* top bar */}
      <header className="flex items-center gap-3 px-3 pt-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to discounts"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <div className="flex items-center gap-2 text-gray-700">
          <TypeIcon className="h-3.75 w-3.75" strokeWidth={1.7} />
          <span className="text-[13px] font-medium">Discounts</span>
        </div>
      </header>

      <div className="mx-auto mt-5.5 flex w-full max-w-272 flex-col gap-10 px-4 lg:flex-row lg:gap-12">
        {/* ---------- main column ---------- */}
        <main className="min-w-0 flex-1">
          <h1 className="text-[24px] font-medium tracking-[-0.01em]">Create discount</h1>

          <h2 className="mb-3 mt-6.5 text-[14.5px] font-medium">{typeLabel}</h2>

          {/* method */}
          <FormCard>
            <p className="mb-1.5 text-[12.5px]">Method</p>
            <div className="inline-flex overflow-hidden rounded-lg">
              {[
                ["code", "Discount code"],
                ["automatic", "Automatic discount"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMethod(id)}
                  aria-pressed={method === id}
                  className={`h-6.5 px-3 text-[12px] font-medium transition ${
                    method === id ? "bg-gray-300 text-[#303030]" : "bg-gray-100 text-[#303030] hover:bg-gray-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {isCode ? (
              <div className="mt-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="discount-code" className="text-[12.5px] font-medium">
                    Discount code
                  </label>
                  <button
                    type="button"
                    onClick={() => setCode(randomCode())}
                    className="text-[12.5px] text-blue-700 hover:underline"
                  >
                    Generate random code
                  </button>
                </div>
                <input
                  id="discount-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className={fieldCls}
                />
                <p className="mt-1.5 text-[11.5px] text-gray-600">Customers must enter this code at checkout.</p>
              </div>
            ) : (
              <div className="mt-3.5">
                <FieldLabel htmlFor="discount-title">Title</FieldLabel>
                <input
                  id="discount-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={fieldCls}
                />
                <p className="mt-1.5 text-[11.5px] text-gray-600">
                  Customers will see this in their cart and at checkout.
                </p>
              </div>
            )}
          </FormCard>

          {isShip ? (
            <>
              {/* countries — Free shipping */}
              <Section title="Countries" className="mt-9.5">
                <FormCard>
                  <div className="space-y-2.5">
                    <RadioRow id="country-all" name="countries" checked={countries === "all"} onChange={() => setCountries("all")}>
                      All countries
                    </RadioRow>
                    <RadioRow id="country-selected" name="countries" checked={countries === "selected"} onChange={() => setCountries("selected")}>
                      Selected countries
                    </RadioRow>
                  </div>

                  <p className="mb-3 mt-5 text-[12.5px] font-medium">Purchase type</p>
                  <div className="space-y-2.5">
                    {[
                      ["ship-pt-one", "One-time purchase"],
                      ["ship-pt-sub", "Subscription"],
                      ["ship-pt-both", "Both"],
                    ].map(([id, label]) => (
                      <RadioRow key={id} id={id} name="ship-purchase-type" checked={purchaseType === label} onChange={() => setPurchaseType(label)}>
                        {label}
                      </RadioRow>
                    ))}
                  </div>

                  <p className="mb-3 mt-5 text-[12.5px] font-medium">Shipping rates</p>
                  <CheckRow id="exclude-rates" checked={excludeRates} onChange={(e) => setExcludeRates(e.target.checked)}>
                    Exclude shipping rates over a certain amount
                  </CheckRow>
                </FormCard>
              </Section>
            </>
          ) : isBxgy ? (
            <>
              {/* discount value — Buy X get Y */}
              <Section title="Discount value" className="mt-9.5">
                <FormCard>
                  <p className="text-[12.5px] font-medium">Customer buys</p>
                  <div className="mt-3 space-y-2.5">
                    <RadioRow id="buy-qty" name="buy-basis" checked={buyBasis === "quantity"} onChange={() => setBuyBasis("quantity")}>
                      Minimum quantity of items
                    </RadioRow>
                    <RadioRow id="buy-amt" name="buy-basis" checked={buyBasis === "amount"} onChange={() => setBuyBasis("amount")}>
                      Minimum purchase amount
                    </RadioRow>
                  </div>

                  <div
                    className={`mt-4 grid items-end gap-2.5 ${
                      buyBasis === "quantity" ? "grid-cols-[64px_1fr_1fr]" : "grid-cols-[110px_1fr_1fr]"
                    }`}
                  >
                    <div>
                      <FieldLabel htmlFor="buy-qty-input">{buyBasis === "quantity" ? "Quantity" : "Amount"}</FieldLabel>
                      <NumberField
                        value={buyQty}
                        onChange={setBuyQty}
                        prefix={buyBasis === "amount" ? "$" : undefined}
                        ariaLabel={buyBasis === "quantity" ? "Quantity" : "Amount"}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="buy-from">Any items from</FieldLabel>
                      <SelectBox id="buy-from" value={buyFrom} onChange={(e) => setBuyFrom(e.target.value)} options={["Specific products", "Specific collections"]} />
                    </div>
                    <div>
                      <FieldLabel htmlFor="buy-purchase-type">Purchase type</FieldLabel>
                      <SelectBox
                        id="buy-purchase-type"
                        value={buyPurchaseType}
                        onChange={(e) => setBuyPurchaseType(e.target.value)}
                        options={["One-time purchase", "Subscription", "Both"]}
                      />
                    </div>
                  </div>
                  <SearchRow
                    value={buySearch}
                    onChange={setBuySearch}
                    placeholder={buyFrom === "Specific products" ? "Search products" : "Search collections"}
                  />

                  <hr className="my-4 border-gray-200" />

                  <p className="text-[12.5px] font-medium">Customer gets</p>
                  <p className="mt-3 text-[12.5px] text-blue-900">
                    Customers must add the quantity of items specified below to their cart.
                  </p>
                  <div className="mt-4 grid grid-cols-[115px_1fr] items-end gap-2.5">
                    <div>
                      <FieldLabel htmlFor="get-qty-input">Quantity</FieldLabel>
                      <NumberField value={getQty} onChange={setGetQty} ariaLabel="Quantity" />
                    </div>
                    <div>
                      <FieldLabel htmlFor="get-from">Any items from</FieldLabel>
                      <SelectBox id="get-from" value={getFrom} onChange={(e) => setGetFrom(e.target.value)} options={["Specific products", "Specific collections"]} />
                    </div>
                  </div>
                  <SearchRow
                    value={getSearch}
                    onChange={setGetSearch}
                    placeholder={getFrom === "Specific products" ? "Search products" : "Search collections"}
                  />

                  <p className="mt-5 text-[12.5px] font-medium">At a discounted value</p>
                  <div className="mt-3 space-y-2.5">
                    <RadioRow id="get-pct" name="get-mode" checked={getMode === "percentage"} onChange={() => setGetMode("percentage")}>
                      Percentage
                    </RadioRow>
                    {getMode === "percentage" && (
                      <NumberField className="ml-6 w-28.75" value={getValue} onChange={setGetValue} suffix="%" ariaLabel="Percentage" />
                    )}
                    <RadioRow id="get-off" name="get-mode" checked={getMode === "amountOff"} onChange={() => setGetMode("amountOff")}>
                      Amount off each
                    </RadioRow>
                    {getMode === "amountOff" && (
                      <NumberField className="ml-6 w-28.75" value={getValue} onChange={setGetValue} prefix="$" ariaLabel="Amount off each" />
                    )}
                    <RadioRow id="get-free" name="get-mode" checked={getMode === "free"} onChange={() => setGetMode("free")}>
                      Free
                    </RadioRow>
                  </div>

                  <hr className="my-4 border-gray-200" />

                  <CheckRow id="max-per-order" checked={maxPerOrder} onChange={(e) => setMaxPerOrder(e.target.checked)}>
                    Set a maximum number of uses per order
                  </CheckRow>
                </FormCard>
              </Section>
            </>
          ) : (
            <>
              {/* discount value */}
              <Section title="Discount value" className="mt-9.5">
                <FormCard>
                  <div className="grid grid-cols-[2fr_1fr] gap-2.5">
                    <SelectBox
                      id="value-type"
                      value={valueType}
                      onChange={(e) => setValueType(e.target.value)}
                      options={["Percentage", "Fixed amount"]}
                    />
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        aria-label="Discount value"
                        className={`${fieldCls} pr-14 text-right [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                      />
                      <span className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 text-[12.5px] text-gray-600">
                        {unit}
                      </span>
                      <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 flex-col">
                        <button type="button" aria-label="Increase" onClick={() => bumpValue(1)} className="text-gray-500 hover:text-gray-900">
                          <ChevronUp className="h-3 w-3" strokeWidth={2.5} />
                        </button>
                        <button type="button" aria-label="Decrease" onClick={() => bumpValue(-1)} className="text-gray-500 hover:text-gray-900">
                          <ChevronDown className="h-3 w-3" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className={`mt-4 grid grid-cols-1 gap-2.5 ${isOrder ? "" : "sm:grid-cols-2"}`}>
                    {!isOrder && (
                      <div>
                        <FieldLabel htmlFor="applies-to">Applies to</FieldLabel>
                        <SelectBox
                          id="applies-to"
                          value={appliesTo}
                          onChange={(e) => setAppliesTo(e.target.value)}
                          options={["Specific collections", "Specific products"]}
                        />
                      </div>
                    )}
                    <div>
                      <FieldLabel htmlFor="purchase-type">Purchase type</FieldLabel>
                      <SelectBox
                        id="purchase-type"
                        value={purchaseType}
                        onChange={(e) => setPurchaseType(e.target.value)}
                        options={["One-time purchase", "Subscription", "Both"]}
                      />
                    </div>
                  </div>

                  {!isOrder && (
                    <div className="mt-2.5 flex gap-1.5">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder={appliesTo === "Specific collections" ? "Search collections" : "Search products"}
                          aria-label="Search"
                          className={`${fieldCls} pl-9 placeholder:text-[#303030]`}
                        />
                      </div>
                      <button
                        type="button"
                        className="h-8 rounded-lg bg-gray-200 px-3 text-[12.5px] font-medium hover:bg-gray-300"
                      >
                        Browse
                      </button>
                    </div>
                  )}
                </FormCard>
              </Section>
            </>
          )}

          {/* eligibility */}
          <Section title="Eligibility" className="mt-9.5">
            <FormCard>
              <SelectBox
                id="eligibility"
                value={eligibility}
                onChange={(e) => setEligibility(e.target.value)}
                options={["All customers", "Specific customer segments", "Specific customers"]}
              />
            </FormCard>
          </Section>

          {!isBxgy && (
            <>
              {/* minimum purchase */}
              <Section title="Minimum purchase requirements" className="mt-9.5">
                <FormCard>
                  <div className="space-y-2.5">
                    <RadioRow id="min-none" name="min" checked={minReq === "none"} onChange={() => setMinReq("none")}>
                      No minimum requirements
                    </RadioRow>
                    <RadioRow id="min-amount" name="min" checked={minReq === "amount"} onChange={() => setMinReq("amount")}>
                      Minimum purchase amount ($)
                    </RadioRow>
                    <RadioRow id="min-qty" name="min" checked={minReq === "quantity"} onChange={() => setMinReq("quantity")}>
                      Minimum quantity of items
                    </RadioRow>
                  </div>
                  {minReq !== "none" && (
                    <div className="mt-3 max-w-50">
                      <input
                        type="number"
                        min="0"
                        value={minValue}
                        onChange={(e) => setMinValue(e.target.value)}
                        aria-label={minReq === "amount" ? "Minimum purchase amount" : "Minimum quantity"}
                        placeholder={minReq === "amount" ? "$0.00" : "0"}
                        className={fieldCls}
                      />
                    </div>
                  )}
                </FormCard>
              </Section>
            </>
          )}

          {/* maximum uses */}
          <Section title="Maximum discount uses" className="mt-9.5">
            <FormCard>
              <div className="space-y-2.5">
                <CheckRow id="limit-total" checked={limitTotal} onChange={(e) => setLimitTotal(e.target.checked)}>
                  Limit number of times this discount can be used in total
                </CheckRow>
                <CheckRow id="limit-customer" checked={limitCustomer} onChange={(e) => setLimitCustomer(e.target.checked)}>
                  Limit to one use per customer
                </CheckRow>
              </div>
            </FormCard>
          </Section>

          {/* combinations */}
          <Section
            title="Combinations"
            className="mt-9.5"
            action={
              <button type="button" aria-label="Edit combinations" className="text-gray-700 hover:text-gray-900">
                <PlusCircle className="h-4 w-4" strokeWidth={1.7} />
              </button>
            }
          >
            <FormCard className="py-4.5">
              <p className="text-[12.5px]">
                This discount won't combine with other product, order, or shipping discounts in the customer's cart.
              </p>
            </FormCard>
          </Section>

          {/* schedule */}
          <Section title="Schedule" className="mt-9.5">
            <FormCard>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-75.5 max-w-full">
                  <input
                    readOnly
                    value={fmtDate(startDate)}
                    aria-label="Start date"
                    className={`${fieldCls} pr-14`}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-gray-600">
                    {tzShort}
                  </span>
                </div>

                {endDate ? (
                  <>
                    <div className="relative w-75.5 max-w-full">
                      <input readOnly value={fmtDate(endDate)} aria-label="End date" className={`${fieldCls} pr-14`} />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-gray-600">
                        {tzShort}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEndDate(null)}
                      className="flex h-7 items-center gap-1 rounded-full bg-gray-200 px-3 text-[12px] font-medium hover:bg-gray-300"
                    >
                      <X className="h-3 w-3" strokeWidth={2.5} /> Remove end date
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEndDate(new Date(startDate.getTime() + 24 * 60 * 60 * 1000))}
                    className="flex h-7 items-center gap-1 rounded-full bg-gray-200 px-3 text-[12px] font-medium hover:bg-gray-300"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2.5} /> Set end date
                  </button>
                )}
              </div>
            </FormCard>
          </Section>
        </main>

        {/* ---------- summary sidebar ---------- */}
        <aside className="w-full shrink-0 text-[13px] lg:w-70.25">
          <div className="pb-3 pt-1.5">
            <p className="font-semibold leading-5">
              {isCode ? code || "No discount code yet" : title || "No title yet"}
            </p>
            <p className="text-[12px] text-gray-600">{isCode ? "Code" : "Automatic discount"}</p>
          </div>

          <div className="border-t border-gray-200 py-4">
            <p className="mb-3 font-semibold">Type</p>
            <p>{typeLabel}</p>
            <p className="mt-1.5 flex items-center gap-2">
              <TypeIcon className="h-3.5 w-3.5" strokeWidth={1.7} />
              {isShip ? "Shipping discount" : isOrder ? "Order discount" : "Product discount"}
            </p>
          </div>

          <div className="border-t border-gray-200 py-4">
            <p className="mb-3 font-semibold">Details</p>
            <ul className="list-disc space-y-1.75 pl-5 marker:text-gray-900">
              {details.map((d) => (
                <li key={d} className="pl-0.5 leading-4.25">
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-gray-200 py-4">
            <p className="mb-3 font-semibold">Sales channel access</p>
            <label htmlFor="channels" className="flex cursor-pointer items-start gap-2 leading-5">
              <input
                id="channels"
                type="checkbox"
                checked={channels}
                onChange={(e) => setChannels(e.target.checked)}
                className="peer sr-only"
              />
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
                  channels ? "border-gray-900 bg-gray-900" : "border-gray-300 bg-white"
                }`}
              >
                {channels && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
              </span>
              Allow discount to be featured on selected channels
            </label>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <p className="mb-2.5 font-semibold">Tags</p>
            <div className="flex min-h-9.5 flex-wrap items-center gap-1.5 rounded-[10px] border border-gray-300 bg-white px-2 py-1.5 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
              {tags.map((t) => (
                <span key={t} className="rounded-md bg-gray-100 px-2 py-0.5 text-[12px]">
                  {t}
                </span>
              ))}
              <button
                type="button"
                onClick={addTag}
                className="flex items-center gap-1.5 rounded-md bg-gray-100 px-2 py-0.5 text-[12px] hover:bg-gray-200"
              >
                <PlusCircle className="h-3.5 w-3.5 text-gray-600" strokeWidth={1.8} />
                Add tags
              </button>
            </div>
          </div>
        </aside>
      </div>

      <SidekickBar />
    </div>
  );
}

/* ---------- Page ---------- */
export default function DiscountsEmptyState() {
  const [view, setView] = useState("list"); // "list" | "create"
  const [createType, setCreateType] = useState("amount-off-products");
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const openModal = () => setTypeModalOpen(true);
  const closeModal = () => setTypeModalOpen(false);

  const handleSelect = (typeId) => {
    closeModal();
    if (
      typeId === "amount-off-products" ||
      typeId === "buy-x-get-y" ||
      typeId === "amount-off-order" ||
      typeId === "free-shipping"
    ) {
      setCreateType(typeId);
      setView("create");
      return;
    }
    console.log("Selected discount type:", typeId);
  };

  if (view === "create") return <CreateDiscount type={createType} onBack={() => setView("list")} />;

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <svg
            className="h-5 w-5 text-[#303030]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path
              d="M12 3l2.2 1.3 2.5-.5 1 2.4 2.4 1-.5 2.5L21 12l-1.4 2.2.5 2.5-2.4 1-1 2.4-2.5-.5L12 21l-2.2-1.4-2.5.5-1-2.4-2.4-1 .5-2.5L3 12l1.4-2.2-.5-2.5 2.4-1 1-2.4 2.5.5z"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="2.6" />
          </svg>
          <h1 className="text-lg font-semibold">Discounts</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled
            className="cursor-not-allowed rounded-md bg-[#e3e3e3]/60 px-3 py-1.5 text-sm font-medium text-[#b3b3b3]"
          >
            <span className="inline-flex items-center gap-1">
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M10 13V5M6.5 8.5L10 5l3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 15v1a2 2 0 002 2h8a2 2 0 002-2v-1" strokeLinecap="round" />
              </svg>
              Export
            </span>
          </button>
          <button
            type="button"
            onClick={openModal}
            className="rounded-md bg-[#1a1a1a] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#303030]"
          >
            Create discount
          </button>
        </div>
      </div>

      {/* Main card */}
      <div className="px-6">
        <div className="rounded-lg bg-white py-16 shadow-sm ring-1 ring-black/5">
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            {/* Illustration */}
            <div className="relative mb-6 flex h-28 w-28 items-center justify-center rounded-full bg-[#eef0ef]">
              <img
                src="https://shopify-assets.shopifycdn.com/shopifycloud/web/assets/v1/vite/client/en/assets/empty-state-discount-08a97f868909.svg"
                alt=""
                role="presentation"
                className="h-28 w-40"
              />
            </div>

            <h2 className="text-base font-semibold text-[#303030]">
              Manage discounts and promotions
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#616161]">
              Add discount codes and automatic discounts that apply at
              checkout. You can also use discounts with{" "}
              <span className="underline underline-offset-2">
                compare at prices
              </span>
              .
            </p>

            <button
              type="button"
              onClick={openModal}
              className="mt-5 rounded-md bg-[#1a1a1a] px-4 py-2 text-sm font-medium text-white hover:bg-[#303030]"
            >
              Create discount
            </button>
          </div>
        </div>

        <p className="py-6 text-center text-sm font-medium text-[#303030] underline underline-offset-2">
          Learn more about discounts
        </p>
      </div>

      <SelectDiscountTypeModal open={typeModalOpen} onClose={closeModal} onSelect={handleSelect} />
    </div>
  );
}