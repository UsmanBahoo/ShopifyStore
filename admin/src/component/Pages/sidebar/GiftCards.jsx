import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  Gift,
  ChevronLeft,
  Search,
  Pencil,
  Calendar,
  Plus,
  Mic,
  PanelRight,
} from "lucide-react";

/* ---------- Empty state illustration (unchanged) ---------- */
function GiftCardIllustration() {
  return (
    <svg width="150" height="150" viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="75" cy="72" r="55" fill="#ECECEC" />
      <g filter="url(#giftShadow)">
        <rect x="38" y="35" width="74" height="74" rx="6" fill="#3F9B8F" />
      </g>
      <rect x="66" y="35" width="18" height="74" fill="#2C7C71" />
      <rect x="38" y="63" width="74" height="18" fill="#2C7C71" />
      <path d="M75 63 C75 63 62 58 62 48 C62 41 68 37 73 41 C77 44 75 55 75 63 Z" fill="#2C7C71" />
      <path d="M75 63 C75 63 88 58 88 48 C88 41 82 37 77 41 C73 44 75 55 75 63 Z" fill="#2C7C71" />
      <circle cx="75" cy="63" r="5" fill="#2C7C71" />
      <defs>
        <filter id="giftShadow" x="18" y="25" width="114" height="104" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.12" />
        </filter>
      </defs>
    </svg>
  );
}

/* ---------- Screen 1: Empty state ---------- */
function EmptyState({ onCreate, onExport, giftCardsCount }) {
  return (
    <div className="min-h-screen bg-gray-100 font-sans text-[13px] text-gray-900">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <Gift size={17} strokeWidth={2} />
          <span>Gift cards</span>
        </div>
        <button
          type="button"
          onClick={onExport}
          disabled={giftCardsCount === 0}
          className="rounded-md bg-gray-200 px-3 py-1.5 text-[13px] font-medium text-gray-900 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          Export
        </button>
      </div>

      <div className="mx-5 rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <GiftCardIllustration />
          <h2 className="mt-6 text-[16px] font-semibold text-gray-900">Start selling gift cards</h2>
          <p className="mt-1 max-w-md text-gray-600">
            Add gift card products to sell or create gift cards and send them directly to your customers.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <button
              onClick={onCreate}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-[13px] font-semibold text-gray-900 hover:bg-gray-50"
            >
              Create gift card
            </button>
            <button className="rounded-md bg-gray-900 px-4 py-2 text-[13px] font-semibold text-white hover:bg-gray-800">
              Add gift card product
            </button>
          </div>
          <p className="mt-6 text-gray-600">
            By using gift cards, you agree to our{" "}
            <a href="#" className="font-medium text-gray-900 underline">
              Terms of Service
            </a>
          </p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <a href="#" className="text-[13px] font-medium text-gray-900 hover:underline">
          Learn more about gift cards
        </a>
      </div>
    </div>
  );
}

/* ---------- Screen 2 helpers ---------- */
const fieldCls =
  "h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[12.5px] text-[#303030] shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none";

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

/* ---------- Screen 2: Create gift card ---------- */
function CreateGiftCard({ onBack }) {
  const [code, setCode] = useState("");
  const [value, setValue] = useState("");
  const [expiry, setExpiry] = useState(""); // "" = doesn't expire
  const [showDate, setShowDate] = useState(false);
  const [customer, setCustomer] = useState("");
  const [notes, setNotes] = useState("");
  const [editingNotes, setEditingNotes] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/customers")
      .then((result) => {
        if (active) setCustomers(Array.isArray(result) ? result : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Customers could not be loaded");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    const amount = Number(value);
    if (!code.trim()) {
      setError("Gift card code is required");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Initial value must be greater than 0");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await apiRequest("/gift-cards", {
        method: "POST",
        body: {
          code: code.trim(),
          initialValue: amount,
          expiresAt: expiry || undefined,
          customer: customerId || undefined,
          notes,
        },
      });
      onBack();
    } catch (saveError) {
      setError(saveError.message || "Could not create gift card");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white pb-28 font-sans text-[#303030] antialiased">
      {/* top bar */}
      <header className="flex items-center gap-3 px-3 pt-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to gift cards"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <div className="flex items-center gap-2 text-gray-700">
          <Gift className="h-3.75 w-3.75" strokeWidth={1.7} />
          <span className="text-[12.5px] font-medium">Gift cards</span>
        </div>
      </header>

      {/* unsaved changes bar */}
      <div className="fixed left-1/2 top-15 z-60 -translate-x-1/2">
        <div
          role="status"
          className="flex h-9 items-center rounded-full bg-[#141414] pl-3 pr-1 text-white shadow-[0_10px_32px_rgba(0,0,0,0.28)] ring-2 ring-black"
        >
          <span className="whitespace-nowrap pr-5 text-[13px] font-medium">Unsaved changes</span>
          <button
            type="button"
            onClick={onBack}
            className="h-7 rounded-full bg-[#303030] px-3 text-[13px] font-semibold underline transition hover:bg-[#3d3d3d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="ml-px h-7 rounded-full bg-white px-3.5 text-[13px] font-semibold text-gray-900 transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="mx-auto mt-5 flex w-full max-w-256.75 flex-col gap-10 px-4 lg:flex-row lg:gap-11 lg:px-0">
        {/* ---------- main ---------- */}
        <main className="min-w-0 flex-1">
          <h1 className="text-[24px] font-medium tracking-[-0.01em]">Create gift card</h1>

          <h2 className="mb-3 mt-8 text-[14px] font-medium">Gift card details</h2>
          <div className="rounded-[18px] border border-gray-200 bg-white p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <label htmlFor="gc-code" className="mb-1.5 block text-[12px] font-medium">
              Gift card code
            </label>
            <input
              id="gc-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={fieldCls}
            />

            <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="gc-value" className="mb-1.5 block text-[12px] font-medium">
                  Initial value
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-gray-600">
                    Rs
                  </span>
                  <input
                    id="gc-value"
                    inputMode="decimal"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className={`${fieldCls} pl-9`}
                  />
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[12px] font-medium">Expiry date</p>
                {showDate ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      aria-label="Expiry date"
                      className={fieldCls}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setExpiry("");
                        setShowDate(false);
                      }}
                      className="h-7 shrink-0 rounded-full bg-gray-100 px-3 text-[12px] font-medium hover:bg-gray-200"
                    >
                      Doesn't expire
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowDate(true)}
                    className="flex h-7 items-center gap-2 rounded-lg bg-gray-100 px-2.5 text-[12px] font-medium hover:bg-gray-200"
                  >
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Doesn't expire
                  </button>
                )}
                <p className="mt-2 text-[11.5px] text-gray-600">
                  Gift card expiration laws can vary by country
                </p>
              </div>
            </div>
          </div>
        </main>

        {/* ---------- sidebar ---------- */}
        <aside className="w-full shrink-0 lg:w-66.25">
          <div className="border-b border-gray-200 pb-4 pt-0.5">
            <p className="mb-2.5 text-[12.5px] font-semibold">Customer</p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
              <input
                value={customer}
                list="gift-card-customers"
                onChange={(e) => {
                  const value = e.target.value;
                  setCustomer(value);
                  const match = customers.find(
                    (item) => item.name === value || item.email === value,
                  );
                  setCustomerId(match?._id || "");
                }}
                placeholder="Search or create customer"
                aria-label="Search or create customer"
                className={`${fieldCls} pl-9 placeholder:text-gray-600`}
              />
              <datalist id="gift-card-customers">
                {customers.map((item) => (
                  <option key={item._id} value={item.name}>{item.email}</option>
                ))}
              </datalist>
            </div>
          </div>

          <div className="pt-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[12.5px] font-semibold">Notes</p>
              <button
                type="button"
                aria-label="Edit notes"
                onClick={() => setEditingNotes((v) => !v)}
                className="mr-1 text-gray-700 hover:text-gray-900"
              >
                <Pencil className="h-3.75 w-3.75" strokeWidth={1.7} />
              </button>
            </div>
            {editingNotes ? (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                aria-label="Notes"
                className="w-full rounded-lg border border-gray-300 p-2 text-[12.5px] focus:border-gray-900 focus:outline-none"
              />
            ) : (
              <p className="text-[12.5px] text-gray-600">{notes || "No notes"}</p>
            )}
          </div>
        </aside>
      </div>

      {error && (
        <p className="mx-auto mt-4 max-w-256.75 px-4 text-[12.5px] text-red-600">{error}</p>
      )}

      <SidekickBar />
    </div>
  );
}

/* ---------- Root ---------- */
export default function GiftCards() {
  const [view, setView] = useState("empty"); // "empty" | "create"
  const [giftCards, setGiftCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadGiftCards = async () => {
    setLoading(true);
    setError("");
    try {
      const query = search.trim()
        ? `?search=${encodeURIComponent(search.trim())}`
        : "";
      const result = await apiRequest(`/gift-cards${query}`);
      setGiftCards(Array.isArray(result.giftCards) ? result.giftCards : []);
    } catch (loadError) {
      setError(loadError.message || "Could not load gift cards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view !== "empty") return;
    let active = true;
    apiRequest("/gift-cards")
      .then((result) => {
        if (active) setGiftCards(Array.isArray(result.giftCards) ? result.giftCards : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load gift cards");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [view]);

  const exportGiftCards = () => {
    const header = ["code", "initialValue", "balance", "currency", "status", "expiresAt", "customer"];
    const lines = giftCards.map((card) =>
      [
        card.code,
        card.initialValue,
        card.balance,
        card.currency,
        card.status,
        card.expiresAt ? new Date(card.expiresAt).toISOString() : "",
        card.customer?.email || "",
      ]
        .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "gift-cards.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (view === "create") {
    return (
      <CreateGiftCard
        onBack={() => {
          setView("empty");
          loadGiftCards();
        }}
      />
    );
  }

  if (loading) {
    return <div className="p-8 text-[13px] text-gray-600">Loading gift cards...</div>;
  }

  if (error) {
    return <div className="p-8 text-[13px] text-red-600">{error}</div>;
  }

  if (giftCards.length === 0) {
    return (
      <EmptyState
        onCreate={() => setView("create")}
        onExport={exportGiftCards}
        giftCardsCount={0}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 text-gray-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[15px] font-semibold">
            <Gift size={17} />
            <span>Gift cards</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportGiftCards}
              className="rounded-md bg-gray-200 px-3 py-1.5 text-[13px] font-medium"
            >
              Export
            </button>
            <button
              type="button"
              onClick={() => setView("create")}
              className="rounded-md bg-gray-900 px-3 py-1.5 text-[13px] font-semibold text-white"
            >
              Create gift card
            </button>
          </div>
        </div>
        <div className="mb-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") loadGiftCards();
            }}
            placeholder="Search gift card code"
            className="h-9 w-72 rounded-lg border border-gray-200 bg-white px-3 text-[13px]"
          />
        </div>
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          {giftCards.map((card) => (
            <div
              key={card._id}
              className="flex items-center justify-between border-b border-gray-200 px-4 py-3 last:border-b-0"
            >
              <div>
                <p className="font-mono text-[13px] font-semibold">{card.code}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {card.customer?.name || card.customer?.email || "No customer"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-semibold">
                  Rs {Number(card.balance || 0).toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-gray-500">{card.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}