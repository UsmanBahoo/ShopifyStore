import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  AtSign,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Clock,
  Columns3,
  EyeOff,
  GripVertical,
  Eye,
  Hash,
  Inbox,
  Link2,
  MessageCircle,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Smile,
  Truck,
  Workflow,
} from "lucide-react";
import { apiRequest } from "../../../lib/api";

/* =====================================================================
   Orders.jsx  -  list + detail in ONE file

   Routes (App.jsx):
     <Route path="/orders" element={<Orders />} />
     <Route path="/orders/:id" element={<Orders />} />
   (keep /orders/create and /orders/:id/edit as separate routes)

   - /orders      -> list view
   - /orders/:id  -> detail view
   Both views share one `orders` state, so a change made on the detail
   page shows up in the list immediately.
   ===================================================================== */

const PAGE_SIZE = 50;

/* ---------- helpers ---------- */
const formatMoney = (value, currency = "PKR") =>
  new Intl.NumberFormat(currency === "PKR" ? "en-PK" : "en-US", {
    style: "currency",
    currency,
  }).format(Number(value) || 0);

const moneyRs = (v, currency = "PKR") =>
  `${currency === "PKR" ? "Rs" : currency} ${new Intl.NumberFormat("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(v) || 0)}`;

// Shopify detail style: "Rs4,500.00" (no space)
const moneyTight = (v, currency = "PKR") => moneyRs(v, currency).replace(/^(\S+) /, "$1");

// Shopify style: "Saturday at 7:27 pm" (last 7 days) / "Nov 23 at 10:48 am"
const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const time = date
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .toLowerCase();
  const days = (Date.now() - date.getTime()) / 86400000;
  if (days >= 0 && days < 7) {
    return `${date.toLocaleDateString("en-US", { weekday: "long" })} at ${time}`;
  }
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const year = date.getFullYear() === new Date().getFullYear() ? "" : `, ${date.getFullYear()}`;
  return `${day}${year} at ${time}`;
};

const fullDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const date = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();
  return `${date} at ${time}`;
};

const ago = (value) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const subtotalOf = (order) =>
  (order.items || []).reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );

const orderTotal = (order) =>
  order.totalAmount !== undefined &&
  order.totalAmount !== null &&
  Number.isFinite(Number(order.totalAmount))
    ? Number(order.totalAmount)
    : subtotalOf(order);

const itemCountOf = (order) =>
  (order.items || []).reduce((total, item) => total + Number(item.quantity || 0), 0);

const isToday = (value) => {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toDateString() === new Date().toDateString();
};

const orderNo = (order) => `#${order.orderNumber || String(order._id).slice(-6)}`;
// DB stores "Online" / "Cash on Delivery"; show the Shopify wording
const channelLabel = (c) => (!c || c === "Online" ? "Online Store" : c);
const paymentLabel = (m) => (!m || m === "Cash on Delivery" ? "Cash on Delivery (COD)" : m);
const variantOf = (item) =>
  (item.product?.variants || []).find((v) => String(v._id) === String(item.variantId)) || null;
const itemImage = (item) => {
  const p = item.product || {};
  const v = variantOf(item);
  return v?.img || p.imageUrl || p.media?.find((m) => !m.isVideo)?.url || "";
};
const itemSku = (item) => variantOf(item)?.sku || item.product?.sku || "";
const KG = { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.0283495 };
const weightKg = (order) =>
  (order.items || []).reduce(
    (t, i) => t + Number(i.product?.weight || 0) * (KG[i.product?.weightUnit] ?? 1) * Number(i.quantity || 0),
    0,
  );
const tagsOf = (order) =>
  Array.isArray(order.tags) ? order.tags : order.tags ? [order.tags] : [];

/* ---------- badges ---------- */
const PAYMENT = {
  Pending: { label: "Payment pending", cls: "bg-[#ffd6a4] text-[#5e4200]", dot: "border-[#5e4200]" },
  Paid: { label: "Paid", cls: "bg-[#e3e3e3] text-[#303030]", dot: "bg-[#616161] border-[#616161]" },
  Failed: { label: "Payment failed", cls: "bg-[#fed3d1] text-[#8e1f0b]", dot: "border-[#8e1f0b]" },
};

const FULFILLMENT = {
  Pending: { label: "Unfulfilled", cls: "bg-[#ffea8a] text-[#4f4700]", dot: "border-[#4f4700]" },
  Confirmed: { label: "Unfulfilled", cls: "bg-[#ffea8a] text-[#4f4700]", dot: "border-[#4f4700]" },
  Processing: { label: "In progress", cls: "bg-[#a4e8f2] text-[#00424f]", dot: "border-[#00424f]" },
  Shipped: { label: "Fulfilled", cls: "bg-[#e3e3e3] text-[#4a4a4a]", dot: "bg-[#616161] border-[#616161]" },
  Delivered: { label: "Fulfilled", cls: "bg-[#e3e3e3] text-[#4a4a4a]", dot: "bg-[#616161] border-[#616161]" },
  "On hold": { label: "On hold", cls: "bg-[#ffd6a4] text-[#5e4200]", dot: "border-[#5e4200]" },
  Cancelled: { label: "Cancelled", cls: "bg-[#e3e3e3] text-[#4a4a4a]", dot: "border-[#616161]" },
};

const DELIVERY = {
  "in transit": "bg-[#a4e8f2] text-[#00424f]",
  "attempted delivery": "bg-[#ffea8a] text-[#4f4700]",
  delivered: "bg-[#e3e3e3] text-[#4a4a4a]",
  "tracking added": "bg-[#e3e3e3] text-[#4a4a4a]",
};

// "Mark as" menu: label shown in Shopify -> fulfillmentStatus saved in the database
const MARK_AS = [
  ["Unfulfilled", "Pending"],
  ["In progress", "Processing"],
  ["Fulfilled", "Shipped"],
  ["On hold", "On hold"],
  ["Delivered", "Delivered"],
];

const VIEWS = [
  ["All", () => true],
  ["Unfulfilled", (o) => ["Pending", "Confirmed"].includes(o.fulfillmentStatus || "Pending")],
  ["Unpaid", (o) => (o.paymentStatus || "Pending") === "Pending"],
  ["Fulfilled", (o) => ["Shipped", "Delivered"].includes(o.fulfillmentStatus)],
  ["Archived", (o) => o.archived === true],
];

// "Order" column hamesha pehle rehta hai; baqi columns yahan se aate hain
const ORDER_COLUMNS = [
  ["date", "Date", true],
  ["customer", "Customer", true],
  ["channel", "Channel", true],
  ["total", "Total", true],
  ["paymentStatus", "Payment status", true],
  ["fulfillmentStatus", "Fulfillment status", true],
  ["items", "Items", true],
  ["deliveryStatus", "Delivery status", true],
  ["deliveryMethod", "Delivery method", true],
  ["tags", "Tags", true],
  ["destination", "Destination", false],
  ["returnStatus", "Return status", false],
  ["email", "Email", false],
  ["phone", "Phone", false],
  ["paymentMethod", "Payment method", false],
  ["discountCodes", "Discount codes", false],
  ["trackingNumber", "Tracking number", false],
  ["labelStatus", "Label status", false],
  ["amountPaid", "Amount paid", false],
  ["updated", "Updated", false],
].map(([key, label, visible]) => ({ key, label, visible }));

// [sortBy, sortOrder, label]
const ORDER_SORTS = [
  ["date", "desc", "Date (newest first)"],
  ["date", "asc", "Date (oldest first)"],
  ["orderNumber", "desc", "Order number (highest first)"],
  ["orderNumber", "asc", "Order number (lowest first)"],
  ["customer", "asc", "Customer name (A–Z)"],
  ["customer", "desc", "Customer name (Z–A)"],
  ["totalAmount", "desc", "Total (highest first)"],
  ["totalAmount", "asc", "Total (lowest first)"],
];

/* ---------- shared styles ---------- */
const menuBox =
  "absolute left-0 top-full z-30 mt-1 min-w-44 rounded-xl border border-[#e3e3e3] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.16)]";
const menuItem =
  "flex w-full items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-left text-[13px] hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-50";
const pillBtn =
  "flex items-center gap-1 rounded-lg bg-[#ebebeb] px-2.5 py-1 text-[13px] font-medium text-[#303030] hover:bg-[#e3e3e3] disabled:opacity-50";
const btnLight =
  "rounded-lg bg-[#ebebeb] px-3 py-1.5 text-[13px] font-medium text-[#303030] hover:bg-[#e3e3e3] disabled:opacity-50";
const btnDark =
  "flex items-center gap-1.5 rounded-lg bg-[#303030] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-black disabled:opacity-50";

/* ---------- small components ---------- */
function Dot({ cls }) {
  return <span className={`inline-block h-2 w-2 shrink-0 rounded-full border-[1.5px] ${cls}`} />;
}

function Checkbox({ checked, indeterminate, onChange, label }) {
  const on = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={onChange}
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
        on ? "border-[#303030] bg-[#303030] text-white" : "border-[#8a8a8a] bg-white hover:border-[#303030]"
      }`}
    >
      {indeterminate ? (
        <Minus size={11} strokeWidth={3.5} />
      ) : checked ? (
        <Check size={11} strokeWidth={3.5} />
      ) : null}
    </button>
  );
}

// Badge used in the list: clicking opens the order detail
function StatusBadge({ value, map, label, onClick }) {
  const meta = map[value] || map.Pending;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-0.5 text-[12px] font-medium hover:brightness-95 ${meta.cls}`}
    >
      <Dot cls={meta.dot} />
      {meta.label}
    </button>
  );
}

// Plain badge used in the detail header
function Badge({ meta }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[12px] font-medium ${meta.cls}`}>
      <Dot cls={meta.dot} />
      {meta.label}
    </span>
  );
}

function Spark() {
  return (
    <svg width="58" height="12" viewBox="0 0 58 12" className="mb-1 shrink-0" aria-hidden="true">
      <line x1="0" y1="11" x2="30" y2="11" stroke="#4a9be8" strokeWidth="1.5" />
      <line x1="30" y1="11" x2="58" y2="11" stroke="#9fc8f3" strokeWidth="1.5" strokeDasharray="1.5 2.5" />
    </svg>
  );
}

function Stat({ title, value, spark = true }) {
  return (
    <div className="min-w-35 flex-1 px-3 py-1">
      <div className="inline-block cursor-default border-b border-dashed border-neutral-400 text-[13px] font-medium">
        {title}
      </div>
      <div className="mt-1 flex items-end justify-between gap-3">
        <span className="text-[14px] font-medium">{value}</span>
        {spark && <Spark />}
      </div>
    </div>
  );
}

function MenuDivider() {
  return <div className="my-1.5 border-t border-[#ebebeb]" />;
}

function AppIcon({ bg, children }) {
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white" style={{ background: bg }}>
      {children}
    </span>
  );
}

function Card({ children, className = "" }) {
  return <div className={`rounded-xl border border-[#e3e3e3] bg-white ${className}`}>{children}</div>;
}

function SideSection({ title, action, children }) {
  return (
    <section className="border-b border-[#ebebeb] py-4 last:border-b-0">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[13px] font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

// close the open menu on outside click / Escape (shared by both views)
function useCloseMenu(menu, setMenu) {
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "mousedown" && e.target.closest?.("[data-menu-root]")) return;
      setMenu(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menu, setMenu]);
}

/* ---------- print / export ---------- */
function printOrders(orders, title) {
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const body = orders
    .map((o) => {
      const rows = (o.items || [])
        .map(
          (i) =>
            `<tr><td>${esc(i.product?.title || i.product?.name || "Item")}</td><td style="text-align:center">${esc(
              i.quantity,
            )}</td><td style="text-align:right">${esc(formatMoney(Number(i.price || 0) * Number(i.quantity || 0), o.currency || "PKR"))}</td></tr>`,
        )
        .join("");
      return `<section style="page-break-after:always;font-family:Arial,sans-serif;padding:24px">
        <h2 style="margin:0 0 4px">${esc(title)} ${esc(orderNo(o))}</h2>
        <div style="color:#555;margin-bottom:16px">${esc(formatDate(o.date || o.createdAt))}</div>
        <div style="margin-bottom:16px"><b>${esc(o.customer?.name || "Customer")}</b><br>${esc(o.customer?.email || "")}<br>${esc(
          o.customer?.phone || "",
        )}<br>${esc(o.shippingAddress?.address || o.customer?.address || "")}</div>
        <table style="width:100%;border-collapse:collapse" border="1" cellpadding="8"><thead><tr><th align="left">Item</th><th>Qty</th><th align="right">Price</th></tr></thead><tbody>${rows}</tbody></table>
        <p style="text-align:right;font-size:16px"><b>Total: ${esc(formatMoney(orderTotal(o), o.currency || "PKR"))}</b></p>
      </section>`;
    })
    .join("");
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.write(`<!doctype html><title>${esc(title)}</title>${body}`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
  return true;
}

function exportCsv(orders) {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    ["Order", "Date", "Customer", "Email", "Total", "Payment status", "Fulfillment status", "Items", "Tags"].map(q).join(","),
    ...orders.map((o) =>
      [
        orderNo(o),
        new Date(o.date || o.createdAt).toISOString(),
        o.customer?.name,
        o.customer?.email,
        orderTotal(o),
        o.paymentStatus,
        o.fulfillmentStatus,
        itemCountOf(o),
        tagsOf(o).join("; "),
      ]
        .map(q)
        .join(","),
    ),
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "orders.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/* =====================================================================
   LIST VIEW
   ===================================================================== */

// ek table cell; `id` column ki key hai
function OrderCell({ id, order, onOpen }) {
  const td = "px-3 py-[7px] whitespace-nowrap";
  const currency = order.currency || "PKR";
  const channel = Array.isArray(order.channel) ? order.channel[0] : order.channel;
  const delivery = order.deliveryStatus || order.delivery?.status;
  const count = itemCountOf(order);
  const paid = (order.paymentStatus || "Pending") === "Paid" ? orderTotal(order) : 0;
  const label = `Open order ${orderNo(order)}`;

  if (id === "total") {
    return <td className={`${td} text-right`}>{formatMoney(orderTotal(order), currency)}</td>;
  }
  if (id === "paymentStatus") {
    return (
      <td className={td}>
        <StatusBadge value={order.paymentStatus || "Pending"} map={PAYMENT} label={label} onClick={() => onOpen(order)} />
      </td>
    );
  }
  if (id === "fulfillmentStatus") {
    return (
      <td className={td}>
        <StatusBadge value={order.fulfillmentStatus || "Pending"} map={FULFILLMENT} label={label} onClick={() => onOpen(order)} />
      </td>
    );
  }
  if (id === "deliveryStatus") {
    return (
      <td className={td}>
        {delivery && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[12px] font-medium ${
              DELIVERY[String(delivery).toLowerCase()] || "bg-[#e3e3e3] text-[#4a4a4a]"
            }`}
          >
            <Dot cls="bg-current border-current opacity-70" />
            {delivery}
          </span>
        )}
      </td>
    );
  }
  if (id === "tags") {
    return (
      <td className={td}>
        {tagsOf(order).map((tag) => (
          <span key={tag} className="mr-1 rounded-md bg-[#f1f1f1] px-2 py-0.5 text-[12px] text-[#4a4a4a]">
            {tag}
          </span>
        ))}
      </td>
    );
  }

  const text = {
    date: formatDate(order.date || order.createdAt),
    customer: order.customer?.name || "Customer",
    channel: channelLabel(channel),
    items: `${count} ${count === 1 ? "item" : "items"}`,
    deliveryMethod: order.deliveryMethod || "Standard",
    destination: order.shippingAddress?.city || order.customer?.city || "",
    returnStatus: order.returnStatus || "",
    email: order.customer?.email || "",
    phone: order.customer?.phone || "",
    paymentMethod: paymentLabel(order.paymentMethod),
    discountCodes: [].concat(order.discountCodes || order.discountCode || []).join(", "),
    trackingNumber: order.trackingNumber || "",
    labelStatus: order.labelStatus || "",
    amountPaid: formatMoney(paid, currency),
    updated: order.updatedAt ? formatDate(order.updatedAt) : "",
  };
  return <td className={td}>{text[id]}</td>;
}

function OrdersList({ orders, setOrders, saveOrder }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [view, setView] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyOrderId, setBusyOrderId] = useState("");
  const [selected, setSelected] = useState([]);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [summary, setSummary] = useState({ orders: 0, items: 0, fulfilled: 0, delivered: 0 });
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [menu, setMenu] = useState(null);
  const [columns, setColumns] = useState(ORDER_COLUMNS);
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [hideArchived, setHideArchived] = useState(true);
  const [sortOpen, setSortOpen] = useState(false);
  const [dragKey, setDragKey] = useState(null);
  const barRef = useRef(null);
  const noticeTimer = useRef(null);

  useCloseMenu(menu, setMenu);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({
        page: String(page + 1),
        limit: String(PAGE_SIZE),
        view,
        sortBy,
        sortOrder,
        hideArchived: String(hideArchived),
        timezoneOffsetMinutes: String(new Date().getTimezoneOffset()),
      });
      if (query.trim()) params.set("search", query.trim());

      try {
        const result = await apiRequest(`/order?${params}`, { signal: controller.signal });
        if (active) {
          setOrders(Array.isArray(result?.orders) ? result.orders : []);
          setTotal(Number(result?.total) || 0);
          setTotalPages(Number(result?.pages) || 0);
          setSummary(result?.summary || { orders: 0, items: 0, fulfilled: 0, delivered: 0 });
          if (page + 1 > Math.max(1, Number(result?.pages) || 0)) {
            setPage(Math.max(0, (Number(result?.pages) || 1) - 1));
          }
        }
      } catch (loadError) {
        if (active && loadError.name !== "AbortError") {
          setError(loadError.message || "Orders load nahi ho sake.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }, query.trim() ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, view, page, refreshIndex, sortBy, sortOrder, hideArchived, setOrders]);

  const refreshOrders = () => setRefreshIndex((value) => value + 1);
  const changeView = (nextView) => {
    setView(nextView);
    setPage(0);
    setSelected([]);
    setShowSelectedOnly(false);
  };

  // open the Shopify-style order detail (same component, /orders/:id)
  const openOrder = (order) => navigate(`/orders/${order._id}`, { state: { order } });

  const filteredOrders = orders;
  const listed = showSelectedOnly
    ? filteredOrders.filter((o) => selected.includes(o._id))
    : filteredOrders;
  const pageCount = Math.max(1, showSelectedOnly ? Math.ceil(listed.length / PAGE_SIZE) : totalPages);
  const visible = listed;
  const allChecked = visible.length > 0 && visible.every((o) => selected.includes(o._id));
  const selectedOrders = orders.filter((o) => selected.includes(o._id));
  const hasSelection = selected.length > 0;

  const todayOrders = summary.orders;
  const todayItems = summary.items;
  const todayFulfilled = summary.fulfilled;
  const todayDelivered = summary.delivered;

  const flash = (message) => {
    setNotice(message);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 4000);
  };

  // run a change on every selected order, one by one
  const bulkUpdate = async (changesFor, doneMessage) => {
    setMenu(null);
    if (!selectedOrders.length) return;
    setError("");
    let done = 0;
    for (const order of selectedOrders) {
      setBusyOrderId(order._id);
      try {
        await saveOrder(order._id, changesFor(order));
        done += 1;
      } catch (updateError) {
        setError(updateError.message || "Order update nahi ho saka.");
        break;
      }
    }
    setBusyOrderId("");
    setRefreshIndex((value) => value + 1);
    if (done) flash(`${doneMessage} (${done} order${done === 1 ? "" : "s"})`);
  };

  const toggle = (id) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const toggleAll = () =>
    setSelected(
      allChecked
        ? selected.filter((id) => !visible.some((o) => o._id === id))
        : Array.from(new Set([...selected, ...visible.map((o) => o._id)])),
    );

  /* ----- bulk actions ----- */
  const markAs = (status, label) =>
    bulkUpdate(() => ({ fulfillmentStatus: status }), `Marked as ${label.toLowerCase()}`);

  const capturePayments = () => {
    setMenu(null);
    const pending = selectedOrders.filter((o) => (o.paymentStatus || "Pending") !== "Paid");
    if (!pending.length) return flash("Selected orders are already paid.");
    if (!window.confirm(`${pending.length} order(s) ka payment capture (Paid) mark karna hai?`)) return;
    bulkUpdate(() => ({ paymentStatus: "Paid" }), "Payments captured");
  };

  const addTagsTo = (names, message) =>
    bulkUpdate(
      (o) => ({ tags: Array.from(new Set([...tagsOf(o), ...names])) }),
      message,
    );

  const askTags = (mode) => {
    setMenu(null);
    const input = window.prompt(
      mode === "add" ? "Add tags (comma separated):" : "Remove tags (comma separated):",
    );
    const names = (input || "").split(",").map((t) => t.trim()).filter(Boolean);
    if (!names.length) return;
    if (mode === "add") addTagsTo(names, "Tags added");
    else
      bulkUpdate(
        (o) => ({ tags: tagsOf(o).filter((t) => !names.some((n) => n.toLowerCase() === t.toLowerCase())) }),
        "Tags removed",
      );
  };

  const batchAction = (label) => {
    setMenu(null);
    const name = window.prompt(label === "create" ? "New batch name:" : "Move to which batch (name)?");
    if (!name?.trim()) return;
    addTagsTo([`Batch: ${name.trim()}`], label === "create" ? "Batch created" : "Moved to batch");
  };

  const cancelOrders = () => {
    setMenu(null);
    if (!window.confirm(`${selected.length} order(s) cancel karne hain?`)) return;
    bulkUpdate(() => ({ fulfillmentStatus: "Cancelled" }), "Orders cancelled");
  };

  const doPrint = (title) => {
    setMenu(null);
    if (!printOrders(selectedOrders, title)) flash("Popup blocked - print window allow karein.");
  };

  const whatsapp = (kind) => {
    setMenu(null);
    const order = selectedOrders[0];
    const phone = String(order?.customer?.phone || "").replace(/\D/g, "");
    if (!order || !phone) return flash("Customer ka phone number maujood nahi hai.");
    const text =
      kind === "fulfillment"
        ? `Hi ${order.customer?.name || ""}, your order ${orderNo(order)} has been shipped.`
        : `Hi ${order.customer?.name || ""}, we received your order ${orderNo(order)} (${formatMoney(orderTotal(order), order.currency || "PKR")}).`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const shownColumns = columns.filter((column) => column.visible);
  const toggleColumn = (key) =>
    setColumns((list) => list.map((column) =>
      column.key === key ? { ...column, visible: !column.visible } : column,
    ));
  const moveColumn = (target) => {
    if (!dragKey || dragKey === target) return;
    setColumns((list) => {
      const next = [...list];
      const from = next.findIndex((c) => c.key === dragKey);
      const to = next.findIndex((c) => c.key === target);
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  };
  const resetColumns = () => setColumns(ORDER_COLUMNS);
  const currentSort =
    ORDER_SORTS.find(([key, order]) => key === sortBy && order === sortOrder) || ORDER_SORTS[0];

  const th = "px-3 py-2.5 text-[13px] font-medium text-[#616161] whitespace-nowrap";
  const td = "px-3 py-[7px] whitespace-nowrap";

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#f1f1f1] p-4 text-[13px] text-[#303030] sm:p-6">
      <div className="w-full min-w-0 rounded-xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.08)]">
        {/* header */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div className="flex items-center gap-2.5">
            <Inbox size={18} strokeWidth={1.8} />
            <h1 className="text-[14px] font-semibold">Orders</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refreshOrders}
              disabled={loading}
              aria-label="Refresh orders"
              className="rounded-lg border border-[#e3e3e3] bg-white p-1.5 text-neutral-700 shadow-sm hover:bg-neutral-50 disabled:opacity-50"
            >
              <RefreshCw size={14} />
            </button>
            <button
              type="button"
              onClick={() => exportCsv(listed)}
              className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-neutral-50"
            >
              Export
            </button>
            <div className="relative" data-menu-root>
              <button
                type="button"
                onClick={() => setMenu(menu === "more" ? null : "more")}
                className="flex items-center gap-1.5 rounded-lg border border-[#e3e3e3] bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-neutral-50"
              >
                More actions <ChevronDown size={14} />
              </button>
              {menu === "more" && (
                <div className={`${menuBox} left-auto right-0`}>
                  <button type="button" className={menuItem} onClick={() => { setMenu(null); exportCsv(listed); }}>
                    Export orders
                  </button>
                  <button type="button" className={menuItem} onClick={() => { setMenu(null); changeView("Archived"); }}>
                    View archived orders
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => navigate("/orders/create")}
              className="rounded-lg bg-[#303030] px-3.5 py-1.5 font-medium text-white shadow-sm hover:bg-black"
            >
              Create order
            </button>
          </div>
        </header>

        {/* stats */}
        <div className="mx-5 mb-3 flex flex-wrap items-center gap-y-3 py-1">
          <button
            type="button"
            className="mx-3 flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-1.5 font-medium"
          >
            <CalendarDays size={14} /> Today
          </button>
          <div className="mr-2 hidden h-10 w-px bg-[#e3e3e3] sm:block" />
          <Stat title="Orders" value={todayOrders} />
          <Stat title="Items ordered" value={todayItems} />
          <Stat title="Sales reversals" value="PKR 0" />
          <Stat title="Orders fulfilled" value={todayFulfilled} />
          <Stat title="Orders delivered" value={todayDelivered} />
          <Stat title="Order to fulfillment time" value="—" />
        </div>

        {error && (
          <div role="alert" className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="mx-5 mb-3 rounded-lg border border-[#cfe9d6] bg-[#f0faf3] px-3 py-2 text-[#14532d]">
            {notice}
          </div>
        )}

        {/* search + filter bar */}
        <div className="mx-5 mb-2 flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-2 py-1">
          <div className="relative" data-menu-root>
            <button
              type="button"
              onClick={() => setMenu(menu === "view" ? null : "view")}
              className="flex items-center gap-1 rounded-md px-2 py-1 font-semibold hover:bg-[#f1f1f1]"
            >
              {view} <ChevronsUpDown size={13} />
            </button>
            {menu === "view" && (
              <div className={menuBox}>
                {VIEWS.map(([name]) => (
                  <button
                    key={name}
                    type="button"
                    className={`${menuItem} ${view === name ? "bg-[#f1f1f1] font-semibold" : ""}`}
                    onClick={() => { changeView(name); setMenu(null); }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Search size={15} className="text-neutral-500" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
              setSelected([]);
            }}
            placeholder="Search and filter"
            aria-label="Search orders"
            className="min-w-0 flex-1 bg-transparent py-1 outline-none placeholder:text-neutral-500"
          />
          <div className="relative" data-menu-root>
            <button
              type="button"
              aria-label="Columns"
              aria-expanded={menu === "columns"}
              onClick={() => { setSortOpen(false); setMenu(menu === "columns" ? null : "columns"); }}
              className={`flex h-7 w-7 items-center justify-center rounded-md hover:bg-[#f1f1f1] ${
                menu === "columns" ? "bg-[#f1f1f1]" : "text-neutral-600"
              }`}
            >
              <Columns3 size={16} />
            </button>

            {menu === "columns" && (
              <div className="absolute right-0 top-full z-30 mt-2 flex max-h-135 w-80 flex-col rounded-xl border border-[#e3e3e3] bg-white text-[#303030] shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                <div className="relative border-b border-[#ebebeb] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Sort by</span>
                    <button
                      type="button"
                      aria-expanded={sortOpen}
                      onClick={() => setSortOpen((v) => !v)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#c9c9c9] px-2.5 py-1"
                    >
                      {currentSort[2]} <ChevronsUpDown size={13} />
                    </button>
                  </div>

                  {sortOpen && (
                    <div className="absolute right-3 top-14 z-40 w-60 rounded-xl border border-[#e3e3e3] bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                      {ORDER_SORTS.map(([key, order, label]) => {
                        const active = key === sortBy && order === sortOrder;
                        return (
                          <button
                            key={label}
                            type="button"
                            className={`${menuItem} justify-between ${active ? "bg-[#f1f1f1] font-semibold" : ""}`}
                            onClick={() => {
                              setSortBy(key);
                              setSortOrder(order);
                              setPage(0);
                              setSortOpen(false);
                            }}
                          >
                            {label}
                            {active && <Check size={14} />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <Inbox size={15} />
                    <span className="flex-1">Hide archived</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={hideArchived}
                      aria-label="Hide archived"
                      onClick={() => { setHideArchived((value) => !value); setPage(0); setSelected([]); }}
                      className={`h-5 w-9 rounded-full p-0.5 transition-colors ${
                        hideArchived ? "bg-[#303030]" : "bg-[#b5b5b5]"
                      }`}
                    >
                      <span className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                        hideArchived ? "translate-x-4" : ""
                      }`} />
                    </button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-2">
                  <div className="flex items-center justify-between px-1 py-1">
                    <span className="text-[12px] text-[#616161]">Columns</span>
                    <button
                      type="button"
                      onClick={resetColumns}
                      className="text-[12px] font-medium text-[#005bd3] hover:underline"
                    >
                      Reset
                    </button>
                  </div>
                  {columns.map((column) => (
                    <div
                      key={column.key}
                      draggable
                      onDragStart={(e) => { e.dataTransfer.setData("text/plain", column.key); setDragKey(column.key); }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); moveColumn(column.key); }}
                      onDragEnd={() => setDragKey(null)}
                      className={`flex cursor-grab items-center gap-2 rounded-lg px-1 py-1 hover:bg-[#fafafa] ${
                        column.visible ? "" : "text-[#616161]"
                      }`}
                    >
                      <GripVertical size={15} className="text-[#8a8a8a]" />
                      <span className="flex-1">{column.label}</span>
                      <button
                        type="button"
                        aria-label={`${column.visible ? "Hide" : "Show"} ${column.label}`}
                        onClick={() => toggleColumn(column.key)}
                        className="rounded p-1 hover:bg-[#ebebeb]"
                      >
                        {column.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* bulk action bar (replaces the table header while rows are selected) */}
        {hasSelection && (
          <div ref={barRef} className="mx-5 mb-1 flex flex-wrap items-center gap-1.5 rounded-lg bg-[#f7f7f7] px-3 py-1.5">
            <Checkbox
              indeterminate={!allChecked}
              checked={allChecked}
              label="Selection"
              onChange={() => setSelected([])}
            />
            <div className="relative" data-menu-root>
              <button
                type="button"
                onClick={() => setMenu(menu === "sel" ? null : "sel")}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-medium"
              >
                {selected.length} selected <ChevronDown size={14} />
              </button>
              {menu === "sel" && (
                <div className={menuBox}>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => { setSelected(listed.map((o) => o._id)); setMenu(null); }}
                  >
                    Select all {listed.length} orders
                  </button>
                  <button type="button" className={menuItem} onClick={() => { setSelected([]); setMenu(null); }}>
                    Deselect all
                  </button>
                </div>
              )}
            </div>

            {/* Print */}
            <div className="relative" data-menu-root>
              <button type="button" className={pillBtn} onClick={() => setMenu(menu === "print" ? null : "print")}>
                Print <ChevronDown size={14} />
              </button>
              {menu === "print" && (
                <div className={`${menuBox} min-w-52`}>
                  <button type="button" className={menuItem} onClick={() => doPrint("Order")}>
                    <Printer size={15} /> Print multiple documents
                  </button>
                  <button type="button" className={menuItem} onClick={() => doPrint("Packing slip")}>
                    <span className="w-3.75" /> Print packing slips
                  </button>
                </div>
              )}
            </div>

            {/* Mark as */}
            <div className="relative" data-menu-root>
              <button
                type="button"
                className={pillBtn}
                disabled={Boolean(busyOrderId)}
                onClick={() => setMenu(menu === "mark" ? null : "mark")}
              >
                Mark as <ChevronDown size={14} />
              </button>
              {menu === "mark" && (
                <div className={menuBox}>
                  {MARK_AS.map(([label, status]) => (
                    <button key={label} type="button" className={menuItem} onClick={() => markAs(status, label)}>
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" className={pillBtn} onClick={capturePayments}>
              Capture payments
            </button>
            <button type="button" className={pillBtn} onClick={() => batchAction("create")}>
              Create batch
            </button>
            <button type="button" className={pillBtn} onClick={() => batchAction("move")}>
              Move to batch
            </button>

            {/* more (…) */}
            <div className="relative" data-menu-root>
              <button
                type="button"
                aria-label="More bulk actions"
                className={`${pillBtn} px-2 text-[15px] leading-none`}
                onClick={() => setMenu(menu === "dots" ? null : "dots")}
              >
                ···
              </button>
              {menu === "dots" && (
                <div className={`${menuBox} min-w-60`}>
                  <button type="button" className={menuItem} onClick={() => markAs("Processing", "In progress")}>
                    Request fulfillment
                  </button>
                  <button type="button" className={menuItem} onClick={() => markAs("Pending", "Unfulfilled")}>
                    Cancel fulfillment requests
                  </button>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => { setMenu(null); flash("Fulfillment location is not used in this store."); }}
                  >
                    Change fulfillment location
                  </button>
                  <MenuDivider />
                  <button type="button" className={menuItem} onClick={() => bulkUpdate(() => ({ archived: true }), "Orders archived")}>
                    Archive orders
                  </button>
                  <button type="button" className={menuItem} onClick={() => bulkUpdate(() => ({ archived: false }), "Orders unarchived")}>
                    Unarchive orders
                  </button>
                  <button type="button" className={menuItem} onClick={cancelOrders}>
                    Cancel orders
                  </button>
                  <MenuDivider />
                  <button type="button" className={menuItem} onClick={() => askTags("add")}>
                    Add tags
                  </button>
                  <button type="button" className={menuItem} onClick={() => askTags("remove")}>
                    Remove tags
                  </button>
                  <MenuDivider />
                  <div className="px-2.5 pb-1 pt-0.5 text-[12px] font-semibold text-[#616161]">Apps</div>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => { setMenu(null); flash("Flow automation is not connected yet."); }}
                  >
                    <AppIcon bg="#3fae6a"><Workflow size={12} /></AppIcon> Run Flow automation
                  </button>
                  <button type="button" className={menuItem} onClick={() => whatsapp("fulfillment")}>
                    <AppIcon bg="#25b45a"><MessageCircle size={12} /></AppIcon> Send Fulfillment WhatsApp
                  </button>
                  <button type="button" className={menuItem} onClick={() => whatsapp("order")}>
                    <AppIcon bg="#25b45a"><MessageCircle size={12} /></AppIcon> Send Order WhatsApp
                  </button>
                  <button
                    type="button"
                    className={menuItem}
                    onClick={() => addTagsTo(["Leopards Courier"], "Booked at Leopards Courier")}
                  >
                    <AppIcon bg="#e5a800"><Truck size={12} /></AppIcon> Book at Leopards Courier
                  </button>
                </div>
              )}
            </div>

            <label className="ml-auto flex cursor-pointer items-center gap-2 text-[13px]">
              <span
                className={`relative inline-block h-4 w-7 rounded-full transition-colors ${
                  showSelectedOnly ? "bg-[#303030]" : "bg-[#b5b5b5]"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                    showSelectedOnly ? "left-3.5" : "left-0.5"
                  }`}
                />
              </span>
              <input
                type="checkbox"
                className="sr-only"
                checked={showSelectedOnly}
                onChange={(e) => {
                  setShowSelectedOnly(e.target.checked);
                  setPage(0);
                }}
              />
              Show all selected
            </label>
          </div>
        )}

        {/* table */}
        {loading ? (
          <p className="px-4 py-16 text-center text-neutral-500">Loading orders…</p>
        ) : listed.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <h2 className="font-semibold">
              {query.trim() || view !== "All" || showSelectedOnly
                ? "No orders match your search"
                : "Your orders will show here"}
            </h2>
            <p className="mt-1 text-neutral-500">
              {query.trim() || view !== "All" || showSelectedOnly
                ? "Try another name, email, product, or order ID."
                : "Create an order to start tracking payments and fulfillment."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto px-5 pb-2">
            <table className="w-full min-w-300 text-left">
              {!hasSelection && (
                <thead className="bg-[#f7f7f7]">
                  <tr>
                    <th className="w-10 rounded-l-lg px-3 py-2.5">
                      <Checkbox checked={allChecked} label="Select all orders" onChange={toggleAll} />
                    </th>
                    <th className={th}>Order</th>
                    {shownColumns.map((column) => (
                      <th
                        key={column.key}
                        className={`${th} last:rounded-r-lg ${column.key === "total" ? "text-right" : ""}`}
                      >
                        {column.key === "date" ? (
                          <span className="inline-flex items-center gap-1 text-[#303030]">
                            Date <span>{sortBy === "date" ? (sortOrder === "asc" ? "↑" : "↓") : ""}</span>
                          </span>
                        ) : (
                          column.label
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {visible.map((order) => {
                  const isSel = selected.includes(order._id);
                  return (
                    <tr
                      key={order._id}
                      className={`border-b border-[#f1f1f1] ${isSel ? "bg-[#f1f1f1]" : "hover:bg-[#fafafa]"}`}
                    >
                      <td className="w-10 px-3 py-1.75">
                        <Checkbox
                          checked={isSel}
                          label={`Select order ${order._id}`}
                          onChange={() => toggle(order._id)}
                        />
                      </td>
                      <td className={`${td} font-semibold`}>
                        <button type="button" onClick={() => openOrder(order)} className="font-semibold hover:underline">
                          {orderNo(order)}
                        </button>
                      </td>
                      {shownColumns.map((column) => (
                        <OrderCell key={column.key} id={column.key} order={order} onOpen={openOrder} />
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* pagination (floating pill, bottom-left like Shopify) */}
        {!loading && listed.length > 0 && (
          <div className="sticky bottom-4 z-10 flex pb-4 pl-4 pt-2">
            <div className="flex items-center gap-3 rounded-xl border border-[#e3e3e3] bg-white px-2 py-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page === 0}
                onClick={() => {
                  setSelected([]);
                  setPage((p) => p - 1);
                }}
                className="rounded-md p-1 hover:bg-neutral-100 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-[13px]">
                {showSelectedOnly
                  ? `1-${listed.length}`
                  : `${page * PAGE_SIZE + 1}-${Math.min((page + 1) * PAGE_SIZE, total)}`} of {showSelectedOnly ? listed.length : total}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= pageCount - 1}
                onClick={() => {
                  setSelected([]);
                  setPage((p) => p + 1);
                }}
                className="rounded-md p-1 hover:bg-neutral-100 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =====================================================================
   DETAIL VIEW
   ===================================================================== */
function OrderDetail({ id, orders, setOrders, saveOrder }) {
  const navigate = useNavigate();
  const location = useLocation();
  // the order passed from the list (instant render), then the shared list state
  const fromList = orders.find((o) => o._id === id) || null;
  const [fetched, setFetched] = useState(location.state?.order || null);
  const order = fromList || (fetched?._id === id ? fetched : null);

  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(null); // "fulfill" | "payment" | "more"
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [showInvoice, setShowInvoice] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useCloseMenu(menu, setMenu);

  // show "#2838" in the top bar once the title scrolls away (like Shopify)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // refresh this order: try /order/:id, fall back to the list endpoint
  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    (async () => {
      try {
        let found = null;
        try {
          const one = await apiRequest(`/order/${id}`);
          found = one?.order || null;
        } catch {
          const all = await apiRequest("/order");
          found = (all?.orders || []).find((o) => o._id === id) || null;
        }
        if (!active) return;
        if (found) {
          setFetched(found);
          setOrders((cur) =>
            cur.some((o) => o._id === found._id)
              ? cur.map((o) => (o._id === found._id ? found : o))
              : [...cur, found],
          );
        } else if (!order) {
          setError("Order nahi mila.");
        }
      } catch (e) {
        if (active && !order) setError(e.message || "Order load nahi ho saka.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async (changes) => {
    setBusy(true);
    setError("");
    setMenu(null);
    try {
      await saveOrder(order._id, changes); // updates the shared list state too
    } catch (e) {
      setError(e.message || "Order update nahi ho saka.");
    } finally {
      setBusy(false);
    }
  };

  if (loading && !order) return <p className="p-16 text-center text-neutral-500">Loading order…</p>;
  if (!order)
    return (
      <div className="p-16 text-center">
        <p className="mb-3 text-neutral-600">{error || "Order nahi mila."}</p>
        <button type="button" className={btnLight} onClick={() => navigate("/orders")}>
          Back to orders
        </button>
      </div>
    );

  const currency = order.currency || "PKR";
  const payment = order.paymentStatus || "Pending";
  const fulfillment = order.fulfillmentStatus || "Pending";
  const isPaid = payment === "Paid";
  const isFulfilled = ["Shipped", "Delivered"].includes(fulfillment);
  const total = orderTotal(order);
  const subtotal = subtotalOf(order);
  const paidAmount = isPaid ? total : 0;
  const created = order.date || order.createdAt;
  const customer = order.customer || {};
  const address = order.shippingAddress?.address || customer.location || customer.address || "";
  const number = orderNo(order);
  const tags = tagsOf(order);
  const channel = channelLabel(Array.isArray(order.channel) ? order.channel[0] : order.channel);
  const methodLabel = paymentLabel(order.paymentMethod);
  const itemCount = itemCountOf(order);

  // previous / next order (newest first, same as the list)
  const ordered = [...orders]
    .filter((o) => o.archived !== true)
    .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
  const idx = ordered.findIndex((o) => o._id === order._id);
  const prevOrder = idx > 0 ? ordered[idx - 1] : null;
  const nextOrder = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;
  const goTo = (o) => navigate(`/orders/${o._id}`, { state: { order: o } });

  const timeline = [
    ...comments,
    customer.email && {
      key: "email",
      text: `Order confirmation email was sent to ${customer.name || "customer"} (${customer.email}).`,
      at: created,
    },
    {
      key: "payment",
      text: `A ${moneyTight(total, currency)} ${currency} payment is ${isPaid ? "paid" : "pending"} on ${methodLabel}.`,
      at: created,
    },
    { text: `Confirmation #${String(order._id).slice(-8).toUpperCase()} was generated for this order.`, at: created },
    {
      text: `${customer.name || "Customer"} placed this order on ${channel}${order.checkoutId ? ` (checkout #${order.checkoutId})` : ""}.`,
      at: created,
    },
  ].filter(Boolean);

  const postComment = () => {
    if (!comment.trim()) return;
    setComments((c) => [{ text: comment.trim(), at: new Date().toISOString(), staff: true }, ...c]);
    setComment("");
  };

  const dotsBtn = (label) => (
    <button type="button" aria-label={label} className="rounded-md p-1 text-[#616161] hover:bg-[#f1f1f1]">
      <MoreHorizontal size={16} />
    </button>
  );
  const arrowBtn = "rounded-lg p-1.5 hover:bg-[#f1f1f1] disabled:opacity-40";

  return (
    <div className="min-h-screen w-full min-w-0 bg-white text-[13px] text-[#303030]">
      {/* sticky top bar */}
      <div className="sticky top-13.25 z-20 border-b border-transparent bg-white/95 backdrop-blur">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Back to orders"
              onClick={() => navigate("/orders")}
              className="rounded-lg border border-[#e3e3e3] bg-white p-1.5 hover:bg-neutral-50"
            >
              <ChevronLeft size={16} />
            </button>
            <Inbox size={16} />
            <span className="font-medium">Orders</span>
            {scrolled && (
              <>
                <span className="text-[#8a8a8a]">/</span>
                <span className="font-medium">{number}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-neutral-50" onClick={() => save({ fulfillmentStatus: "Pending" })}>
              Restock
            </button>
            <button type="button" className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-neutral-50" onClick={() => navigate(`/orders/${order._id}/edit`)}>
              Edit
            </button>
            <div className="relative" data-menu-root>
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-[#e3e3e3] bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-neutral-50"
                onClick={() => setMenu(menu === "more" ? null : "more")}
              >
                More actions <ChevronDown size={14} />
              </button>
              {menu === "more" && (
                <div className={`${menuBox} left-auto right-0 min-w-48`}>
                  <button type="button" className={menuItem} onClick={() => save({ archived: true })}>Archive order</button>
                  <button type="button" className={menuItem} onClick={() => save({ fulfillmentStatus: "Cancelled" })}>Cancel order</button>
                </div>
              )}
            </div>
            <div className="flex items-center rounded-lg border border-[#e3e3e3] bg-white shadow-sm">
              <button type="button" aria-label="Previous order" disabled={!prevOrder} onClick={() => prevOrder && goTo(prevOrder)} className={arrowBtn}>
                <ChevronUp size={16} />
              </button>
              <button type="button" aria-label="Next order" disabled={!nextOrder} onClick={() => nextOrder && goTo(nextOrder)} className={arrowBtn}>
                <ChevronDown size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full min-w-0 px-4 pb-10 pt-2 sm:px-6">
        {error && (
          <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* LEFT */}
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] font-bold">{number}</h1>
              <Badge meta={PAYMENT[payment] || PAYMENT.Pending} />
              <Badge meta={FULFILLMENT[fulfillment] || FULFILLMENT.Pending} />
            </div>
            <p className="mb-6 text-[#616161]">
              {fullDate(created)} from {channel}
            </p>

            {/* Fulfillment */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ffea8a] text-[#4f4700]">
                  <Inbox size={15} />
                </span>
                <h2 className="text-[14px] font-semibold">{FULFILLMENT[fulfillment]?.label || "Unfulfilled"}</h2>
              </div>
              <div className="flex items-center gap-2">
                {dotsBtn("Fulfillment options")}
                {!isFulfilled && (
                  <div className="relative flex" data-menu-root>
                    <button
                      type="button"
                      disabled={busy}
                      className={`${btnDark} rounded-r-none`}
                      onClick={() => save({ fulfillmentStatus: "Shipped" })}
                    >
                      Mark as fulfilled
                    </button>
                    <button
                      type="button"
                      aria-label="More fulfillment options"
                      disabled={busy}
                      className={`${btnDark} rounded-l-none border-l border-white/25 px-2`}
                      onClick={() => setMenu(menu === "fulfill" ? null : "fulfill")}
                    >
                      <ChevronDown size={14} />
                    </button>
                    {menu === "fulfill" && (
                      <div className={`${menuBox} left-auto right-0 min-w-48`}>
                        <button type="button" className={menuItem} onClick={() => save({ fulfillmentStatus: "Processing" })}>Mark as in progress</button>
                        <button type="button" className={menuItem} onClick={() => save({ fulfillmentStatus: "On hold" })}>Mark as on hold</button>
                        <button type="button" className={menuItem} onClick={() => save({ fulfillmentStatus: "Delivered" })}>Mark as delivered</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <Card className="mb-8 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
              <div className="mb-3 flex items-center gap-2 text-[#616161]">
                <Truck size={15} /> Shipping
              </div>
              <ul className="divide-y divide-[#f1f1f1] border-t border-[#f1f1f1]">
                {(order.items || []).map((item, i) => {
                  const p = item.product || {};
                  const img = itemImage(item);
                  const sku = itemSku(item);
                  const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);
                  return (
                    <li key={item._id || i} className="flex items-center gap-3 py-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e3e3e3] bg-[#f7f7f7]">
                        {typeof img === "string" && <img src={img} alt="" className="h-full w-full object-contain" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate">
                          {p.title || p.name || "Item"}
                          {item.variantOption ? ` - ${item.variantOption}` : ""}
                        </div>
                        {sku && <div className="text-[12px] text-[#616161]">{sku}</div>}
                      </div>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span>{moneyRs(item.price, currency)}</span>
                        <span>×</span>
                        <span className="rounded-md bg-[#f1f1f1] px-1.5 py-0.5 text-[12px]">{item.quantity}</span>
                      </div>
                      <div className="w-24 text-right">{moneyRs(lineTotal, currency)}</div>
                    </li>
                  );
                })}
              </ul>
            </Card>

            {/* Payment */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${isPaid ? "bg-[#e3e3e3]" : "bg-[#ffd6a4] text-[#5e4200]"}`}>
                  <Clock size={15} />
                </span>
                <h2 className="text-[14px] font-semibold">{PAYMENT[payment]?.label || "Payment pending"}</h2>
              </div>
              <div className="flex items-center gap-2">
                {dotsBtn("Payment options")}
                {!isPaid && (
                  <>
                    <button type="button" className={btnLight} onClick={() => setShowInvoice((s) => !s)}>
                      Send invoice
                    </button>
                    <div className="relative" data-menu-root>
                      <button type="button" disabled={busy} className={btnDark} onClick={() => setMenu(menu === "payment" ? null : "payment")}>
                        Collect payment <ChevronDown size={14} />
                      </button>
                      {menu === "payment" && (
                        <div className={`${menuBox} left-auto right-0 min-w-48`}>
                          <button type="button" className={menuItem} onClick={() => save({ paymentStatus: "Paid" })}>Mark as paid</button>
                          <button type="button" className={menuItem} onClick={() => save({ paymentStatus: "Failed" })}>Mark as failed</button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {showInvoice && !isPaid && (
              <div className="mb-3 rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 text-[#616161]">
                Invoice {customer.email ? `${customer.email} par` : "customer ko"} bhejne ke liye email API connect karein.
              </div>
            )}

            <Card className="mb-8 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
              <dl className="space-y-2">
                <div className="flex justify-between gap-4">
                  <dt className="w-32 shrink-0">Subtotal</dt>
                  <dd className="flex-1">{itemCount} {itemCount === 1 ? "item" : "items"}</dd>
                  <dd>{moneyTight(subtotal, currency)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="w-32 shrink-0">Shipping</dt>
                  <dd className="flex-1">Shipping ({weightKg(order).toFixed(1)} kg: Items {weightKg(order).toFixed(1)} kg, Package 0.0 kg)</dd>
                  <dd>{moneyTight(Math.max(0, total - subtotal), currency)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt>Total</dt>
                  <dd>{moneyTight(total, currency)}</dd>
                </div>
              </dl>
              <dl className="mt-3 space-y-2 border-t border-[#ebebeb] pt-3">
                <div className="flex justify-between"><dt>Paid</dt><dd>{moneyTight(paidAmount, currency)}</dd></div>
                <div className="flex justify-between"><dt>Balance</dt><dd>{moneyTight(total - paidAmount, currency)}</dd></div>
              </dl>
            </Card>

            {/* Metafields */}
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[14px] font-semibold">Metafields</h2>
              <div className="flex items-center gap-3">
                <button type="button" className="text-[#616161] hover:underline">View all</button>
                <button type="button" className={btnLight}>Add definition</button>
              </div>
            </div>
            <Card className="mb-8 px-4 py-5 text-[#616161] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">No metafields pinned</Card>

            {/* Timeline */}
            <h2 className="mb-3 text-[14px] font-semibold">Timeline</h2>
            <Card className="mb-2 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
              <div className="flex items-center gap-3 p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#4cae17] font-semibold text-white">
                  IA
                </span>
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && postComment()}
                  placeholder="Leave a comment…"
                  aria-label="Leave a comment"
                  className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#616161]"
                />
              </div>
              <div className="flex items-center justify-between bg-[#f7f7f7] px-3 py-2">
                <div className="flex items-center gap-3 text-[#616161]">
                  <Smile size={16} />
                  <AtSign size={16} />
                  <Hash size={16} />
                  <Link2 size={16} />
                </div>
                <button
                  type="button"
                  disabled={!comment.trim()}
                  onClick={postComment}
                  className="rounded-lg bg-[#303030] px-3 py-1 text-[13px] font-medium text-white disabled:bg-[#e3e3e3] disabled:text-[#8a8a8a]"
                >
                  Post
                </button>
              </div>
            </Card>
            <p className="mb-4 text-right text-[12px] text-[#616161]">Only you and other staff can see comments</p>

            <ol className="relative ml-3 space-y-4 border-l-2 border-[#e3e3e3] pb-10 pl-6">
              <li className="text-[12px] text-[#616161]">
                {isToday(created) ? "Today" : fullDate(created).split(" at ")[0]}
              </li>
              {timeline.map((t, i) => (
                <li key={i} className="relative flex items-start justify-between gap-4">
                  <span className="absolute -left-8.25 top-1.5 h-2.5 w-2.5 rounded-sm bg-[#303030]" />
                  <div>
                    <span className={t.staff ? "rounded-lg bg-white px-2 py-1 shadow-sm" : ""}>{t.text}</span>
                    {t.key === "email" && (
                      <div className="mt-2">
                        <button type="button" className={btnLight} onClick={() => setEmailOpen((s) => !s)}>
                          View email
                        </button>
                        {emailOpen && (
                          <p className="mt-2 text-[#616161]">Sent to {customer.email} — order confirmation for {number}.</p>
                        )}
                      </div>
                    )}
                    {t.key === "payment" && (
                      <button
                        type="button"
                        aria-label="Payment details"
                        className="ml-1 inline-block align-middle text-[#616161]"
                        onClick={() => setPayOpen((s) => !s)}
                      >
                        <ChevronDown size={13} className={payOpen ? "rotate-180" : ""} />
                      </button>
                    )}
                    {t.key === "payment" && payOpen && (
                      <p className="mt-1 text-[#616161]">Method: {methodLabel} · Status: {isPaid ? "Paid" : "Pending"}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-[12px] text-[#616161]">{ago(t.at)}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* RIGHT */}
          <aside className="lg:self-start">
            <SideSection title="Notes" action={<button type="button" aria-label="Add note"><Plus size={15} /></button>}>
              {(order.note || order.notes) && <p className="text-[#616161]">{order.note || order.notes}</p>}
            </SideSection>

            <SideSection title="Customer" action={dotsBtn("Customer options")}>
              <div className="space-y-1">
                <div className="text-[#005bd3]">{customer.name || "Customer"}</div>
                <div className="text-[#005bd3]">{customer.ordersCount || customer.orders?.length || 1} order</div>
                {customer.email && <div className="break-all pt-2 text-[#005bd3]">{customer.email}</div>}
              </div>
            </SideSection>

            <SideSection title="Shipping address" action={dotsBtn("Shipping address options")}>
              {!address && (
                <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#fff1a8] px-3 py-3">
                  <AlertCircle size={15} /> Review address issues
                </div>
              )}
              <div className="space-y-0.5">
                <div>{customer.name}</div>
                {address && <div>{address}</div>}
                {order.shippingAddress?.city && <div>{order.shippingAddress.city}</div>}
                <div>Pakistan</div>
                {customer.phone && <div>{customer.phone}</div>}
              </div>
              {address && (
                <a
                  className="mt-4 inline-block text-[#005bd3] hover:underline"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                >
                  View map
                </a>
              )}
            </SideSection>

            <SideSection title="Billing address">
              <p className="text-[#616161]">Same as shipping address</p>
            </SideSection>

            <SideSection title="Conversion">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#616161]"><ShieldCheck size={15} /> Fraud risk</span>
                  <span className="text-[#616161]">{order.fraudRisk || "Not available"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#616161]"><Activity size={15} /> Sessions</span>
                  <span className="text-[#616161]">{order.sessions || "1 session over 1 day"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#616161]"><Eye size={15} /> First session</span>
                  <span className="text-[#616161]">{order.firstSession || "Unknown"}</span>
                </div>
              </div>
              <button type="button" className="mt-3 flex items-center gap-1 text-[#616161] hover:underline">
                View all details <ChevronDown size={14} />
              </button>
            </SideSection>

            <SideSection title="Tags" action={<Pencil size={14} />}>
              <div className="flex min-h-9 flex-wrap items-center gap-1 rounded-lg border border-[#e3e3e3] px-2 py-1.5">
                {tags.map((t) => (
                  <span key={t} className="rounded-md bg-[#f1f1f1] px-2 py-0.5 text-[12px]">{t}</span>
                ))}
              </div>
            </SideSection>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   ROOT - owns the shared data, picks the view from the URL
   ===================================================================== */
export default function Orders() {
  const { id } = useParams();
  const [orders, setOrders] = useState([]);

  // one save function for both views -> list and detail always stay in sync
  const saveOrder = async (orderId, changes) => {
    const result = await apiRequest(`/order/${orderId}`, { method: "PUT", body: changes });
    setOrders((current) =>
      current.some((order) => order._id === orderId)
        ? current.map((order) => (order._id === orderId ? result.order : order))
        : [result.order, ...current],
    );
    return result.order;
  };

  if (id) {
    return <OrderDetail key={id} id={id} orders={orders} setOrders={setOrders} saveOrder={saveOrder} />;
  }

  return (
    <OrdersList
      orders={orders}
      setOrders={setOrders}
      saveOrder={saveOrder}
    />
  );
}