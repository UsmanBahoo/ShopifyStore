import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  ArrowLeftRight,
  ArrowRightToLine,
  ChevronLeft,
  ArrowRight,
  Truck,
  Search,
  Download,
  ScanBarcode,
  Calendar,
  FilePen,
  StickyNote,
  Hash,
  ClipboardList,
  Plus,
  Mic,
  PanelRight,
} from "lucide-react";

/* ---------- Empty state illustration (unchanged) ---------- */
function TransferIllustration() {
  return (
    <svg width="150" height="150" viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="75" cy="72" r="55" fill="#E8E8E8" />
      <g filter="url(#cardShadow)">
        <rect x="35" y="42" width="42" height="66" rx="6" fill="#FFFFFF" />
      </g>
      <rect x="43" y="52" width="16" height="3" rx="1.5" fill="#D9D9D9" />
      <path d="M67 49 C64 49 62 51.3 62 54 C62 57.5 67 62 67 62 C67 62 72 57.5 72 54 C72 51.3 70 49 67 49 Z" fill="#3FBFB0" />
      <circle cx="67" cy="54" r="1.6" fill="#FFFFFF" />
      <rect x="43" y="62" width="26" height="26" rx="3" fill="#EDEDED" />
      <path d="M52 68 L55 71 L58 68 L61 71 L59 74 V84 H50 V74 L48 71 Z" fill="#A9AFB3" />
      <rect x="43" y="94" width="26" height="10" rx="3" fill="#F1F1F1" />
      <text x="56" y="101.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#5F6368" fontFamily="sans-serif">6</text>
      <g filter="url(#cardShadow)">
        <rect x="93" y="42" width="42" height="66" rx="6" fill="#FFFFFF" />
      </g>
      <rect x="101" y="52" width="16" height="3" rx="1.5" fill="#D9D9D9" />
      <path d="M125 49 C122 49 120 51.3 120 54 C120 57.5 125 62 125 62 C125 62 130 57.5 130 54 C130 51.3 128 49 125 49 Z" fill="#2F8F6C" />
      <circle cx="125" cy="54" r="1.6" fill="#FFFFFF" />
      <rect x="101" y="62" width="26" height="26" rx="3" fill="#EAF4F3" />
      <path d="M110 68 L113 71 L116 68 L119 71 L117 74 V84 H108 V74 L106 71 Z" fill="#4FA6A0" />
      <rect x="101" y="94" width="26" height="10" rx="3" fill="#F1F1F1" />
      <text x="114" y="101.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#5F6368" fontFamily="sans-serif">4</text>
      <circle cx="75" cy="72" r="17" fill="#0F7A5F" />
      <path d="M67 72 H83 M78 66 L84 72 L78 78" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <defs>
        <filter id="cardShadow" x="20" y="30" width="130" height="96" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#000000" floodOpacity="0.1" />
        </filter>
      </defs>
    </svg>
  );
}

/* ---------- Screen 1: Empty state ---------- */
function EmptyState({ onCreate }) {
  return (
    <div className="min-h-screen bg-gray-100 font-sans text-[13px] text-gray-900">
      <div className="flex items-center gap-2 px-5 pt-5 pb-3 text-[15px] font-semibold">
        <ArrowLeftRight size={16} strokeWidth={2} />
        <span>Transfers</span>
      </div>

      <div className="mx-5 rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
          <TransferIllustration />
          <h2 className="mt-6 text-[16px] font-semibold text-gray-900">Move inventory between locations</h2>
          <p className="mt-1 text-gray-600">Move and track inventory between your business locations.</p>
          <button
            onClick={onCreate}
            className="mt-5 rounded-md bg-gray-900 px-4 py-2 text-[13px] font-semibold text-white hover:bg-gray-800"
          >
            Create transfer
          </button>
        </div>
      </div>

      <div className="mt-6 text-center">
        <a href="#" className="text-[13px] font-medium text-gray-900 hover:underline">
          Learn more about transfers
        </a>
      </div>
    </div>
  );
}

/* ---------- Screen 2 helpers ---------- */
const DetailRow = ({ icon: Icon, children, onClick }) => (
  <button
    onClick={onClick}
    className="flex w-full items-center gap-3 rounded-md py-1.75 text-left text-[12.5px] font-medium text-gray-900 hover:bg-gray-50"
  >
    <Icon size={15} strokeWidth={1.8} className="shrink-0 text-gray-800" />
    <span>{children}</span>
  </button>
);

const formatToday = () =>
  new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/* ---------- Screen 2: Create transfer ---------- */
function CreateTransfer({ onBack }) {
  const [locations, setLocations] = useState([]);
  const [products, setProducts] = useState([]);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [referenceName, setReferenceName] = useState("");
  const [note, setNote] = useState("");
  const [tags, setTags] = useState("");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/transfers"),
      apiRequest("/products?status=Active&limit=500"),
    ])
      .then(([transferResult, productResult]) => {
        if (!active) return;
        const availableLocations = transferResult.locations || [];
        setLocations(availableLocations);
        setOrigin(availableLocations[0]?.id || "");
        setDestination(availableLocations[1]?.id || "");
        setProducts(Array.isArray(productResult.products) ? productResult.products : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load transfer data");
      });
    return () => {
      active = false;
    };
  }, []);

  const originLocation = locations.find((location) => location.id === origin);
  const destinationLocation = locations.find((location) => location.id === destination);

  const addProduct = (product) => {
    if (items.some((item) => item.product === product._id && !item.variantId)) return;
    setItems((current) => [
      ...current,
      { product: product._id, variantId: null, title: product.title, quantity: 1 },
    ]);
  };

  const saveTransfer = async (status = "Draft") => {
    if (!originLocation || !destinationLocation) {
      setError("Select an origin and destination");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await apiRequest("/transfers", {
        method: "POST",
        body: {
          origin: originLocation,
          destination: destinationLocation,
          referenceName,
          note,
          tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          status,
          items,
        },
      });
      onBack();
    } catch (saveError) {
      setError(saveError.message || "Could not create transfer");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white font-sans text-[13px] text-gray-900">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 pt-4">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex items-center gap-2 text-[13px] text-gray-800">
          <ArrowRightToLine size={15} className="text-gray-600" />
          <span>Transfers</span>
        </div>
      </div>

      <div className="mx-auto mt-6 w-full max-w-241.5 px-6 pb-32 md:px-0">
        <h1 className="text-[26px] font-semibold tracking-tight text-gray-950">Create transfer</h1>

        {/* Origin / destination card */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3 border-b border-gray-200 px-2 py-2">
            <select
              value={origin}
              onChange={(event) => setOrigin(event.target.value)}
              className="rounded-lg bg-gray-100 px-3 py-2 text-[13px] font-medium outline-none"
            >
              <option value="">Select origin</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>{location.name}</option>
              ))}
            </select>
            <ArrowRight size={14} className="text-gray-600" />
            <div className="flex items-center gap-2 text-[13px] text-gray-700">
              <Truck size={15} />
              <span>In transit</span>
            </div>
            <ArrowRight size={14} className="text-gray-600" />
            <select
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              className="rounded-lg px-3 py-2 text-[13px] font-medium outline-none"
            >
              <option value="">Select destination</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>{location.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5 text-gray-500">
            <Search size={15} className="text-gray-700" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products to add"
              className="min-w-0 flex-1 text-[13px] outline-none"
            />
            <button className="text-gray-700 hover:text-black" aria-label="Import">
              <Download size={15} />
            </button>
            <button className="ml-3 text-gray-700 hover:text-black" aria-label="Scan barcode">
              <ScanBarcode size={16} />
            </button>
          </div>
          {search.trim() && (
            <div className="border-t border-gray-200 px-4 py-2">
              {products
                .filter((product) => product.title?.toLowerCase().includes(search.toLowerCase()))
                .slice(0, 8)
                .map((product) => (
                  <button
                    type="button"
                    key={product._id}
                    onClick={() => {
                      addProduct(product);
                      setSearch("");
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left hover:bg-gray-50"
                  >
                    <span>{product.title}</span>
                    <Plus size={14} />
                  </button>
                ))}
            </div>
          )}
          {items.length > 0 && (
            <div className="border-t border-gray-200 px-4 py-2">
              {items.map((item, index) => (
                <div key={`${item.product}-${index}`} className="flex items-center gap-3 py-2">
                  <span className="flex-1">{item.title}</span>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) => setItems((current) =>
                      current.map((currentItem, itemIndex) =>
                        itemIndex === index
                          ? { ...currentItem, quantity: Math.max(1, Number(event.target.value) || 1) }
                          : currentItem,
                      ),
                    )}
                    className="h-8 w-20 rounded-md border border-gray-300 px-2"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transfer details */}
        <h3 className="mb-3 mt-10 text-[15px] font-medium text-gray-900">Transfer details</h3>
        <div className="rounded-2xl border border-gray-200 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3 pb-1.5">
            <Calendar size={15} strokeWidth={1.8} className="text-gray-800" />
            <button className="rounded-md bg-gray-100 px-2 py-1 text-[12.5px] font-medium hover:bg-gray-200">
              {formatToday()}
            </button>
          </div>
          <div className="flex items-center gap-3 py-2">
            <FilePen size={15} />
            <input
              value={referenceName}
              onChange={(event) => setReferenceName(event.target.value)}
              placeholder="Reference name"
              className="h-8 flex-1 rounded-md border border-gray-200 px-3"
            />
          </div>
          <div className="flex items-center gap-3 py-2">
            <StickyNote size={15} />
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add note"
              className="h-8 flex-1 rounded-md border border-gray-200 px-3"
            />
          </div>
          <div className="flex items-center gap-3 py-2">
            <Hash size={15} />
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="Tags, separated by commas"
              className="h-8 flex-1 rounded-md border border-gray-200 px-3"
            />
          </div>
          <DetailRow icon={ClipboardList}>Link purchase order</DetailRow>
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => saveTransfer("Draft")}
            disabled={saving}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => saveTransfer("In Transit")}
            disabled={saving}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Create transfer"}
          </button>
        </div>
      </div>

      {/* Sidekick bar */}
      <div className="fixed bottom-0 left-1/2 mb-1.5 -translate-x-1/2">
        <div className="flex w-94 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-3.5 py-3 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-700 text-[9px] text-white">☺</div>
          <span className="flex-1 text-gray-500">Work with Sidekick</span>
          <Plus size={15} className="text-gray-700" />
          <Mic size={15} className="text-gray-700" />
          <span className="h-4 w-px bg-gray-300" />
          <PanelRight size={15} className="text-gray-700" />
        </div>
      </div>
    </div>
  );
}

/* ---------- Root ---------- */
export default function Transfers() {
  const [view, setView] = useState("empty"); // "empty" | "create"
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTransfers = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/transfers");
      setTransfers(Array.isArray(result.transfers) ? result.transfers : []);
    } catch (loadError) {
      setError(loadError.message || "Could not load transfers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view !== "empty") return;
    let active = true;
    apiRequest("/transfers")
      .then((result) => {
        if (active) setTransfers(Array.isArray(result.transfers) ? result.transfers : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load transfers");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [view]);

  if (view === "create") {
    return (
      <CreateTransfer
        onBack={() => {
          setView("empty");
          loadTransfers();
        }}
      />
    );
  }

  if (loading) {
    return <div className="p-8 text-sm text-gray-600">Loading transfers...</div>;
  }

  if (error) {
    return <div className="p-8 text-sm text-red-600">{error}</div>;
  }

  if (transfers.length === 0) {
    return <EmptyState onCreate={() => setView("create")} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-5 text-gray-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[15px] font-semibold">
            <ArrowLeftRight size={16} />
            <span>Transfers</span>
          </div>
          <button
            type="button"
            onClick={() => setView("create")}
            className="rounded-md bg-gray-900 px-4 py-2 text-[13px] font-semibold text-white"
          >
            Create transfer
          </button>
        </div>
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          {transfers.map((transfer) => (
            <div
              key={transfer._id}
              className="flex items-center justify-between border-b border-gray-200 px-4 py-3 last:border-b-0"
            >
              <div>
                <p className="font-medium">{transfer.referenceName || "Transfer"}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {transfer.origin?.name} → {transfer.destination?.name} · {transfer.items?.length || 0} items
                </p>
              </div>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs">{transfer.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}