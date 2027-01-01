import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  MoreHorizontal,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiRequest } from "../../../lib/api";

const COLORS = ["#2CA9E0", "#8B5CF6", "#F59E0B", "#10B981", "#EC4899"];
function fmtK(value) {
  const number = Number(value) || 0;
  if (number >= 1000) return `${(number / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return number.toLocaleString();
}

function formatAmount(value, currency) {
  return `${currency} ${Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  })}`;
}

function Delta({ dir, pct }) {
  if (pct === undefined || pct === null || dir === "flat") {
    return <span className="text-xs text-gray-400">—</span>;
  }
  const up = dir === "up";
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center text-xs font-medium ${up ? "text-green-600" : "text-red-500"}`}>
      <Icon size={12} />
      {pct}%
    </span>
  );
}

function MiniSpark({ points, color = "#4FA8DE", h = 24, w = 90 }) {
  const values = points.length > 1 ? points : points.length ? [0, ...points] : [0, 0];
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const step = w / (values.length - 1);
  const path = values
    .map((point, index) => `${index === 0 ? "M" : "L"} ${index * step} ${h - ((point - min) / range) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

function Card({ title, className = "", children, scroll = false }) {
  return (
    <div className={`rounded-xl bg-white p-4 ${className}`}>
      {title && <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>}
      <div className={scroll ? "max-h-64 overflow-y-auto pr-1" : ""}>{children}</div>
    </div>
  );
}

function ProductCompareBar({ name, sales, currency, max }) {
  const width = max > 0 ? Math.max((sales / max) * 100, sales > 0 ? 3 : 0) : 0;
  return (
    <div className="mb-4 last:mb-0">
      <p className="mb-1 line-clamp-1 text-xs text-gray-600">{name}</p>
      <div className="flex items-center gap-2">
        <div className="h-4 flex-1 overflow-hidden rounded bg-gray-100">
          <div className="h-4 rounded bg-blue-500" style={{ width: `${width}%` }} />
        </div>
        <span className="w-24 shrink-0 text-right text-xs text-gray-800">
          {formatAmount(sales, currency)}
        </span>
      </div>
    </div>
  );
}

function EmptyCard({ title, message = "Tracking is required for this report.", className = "" }) {
  return (
    <Card title={title} className={`flex flex-col ${className}`}>
      <div className="flex min-h-45 flex-1 items-center justify-center px-4 text-center text-sm text-gray-500">
        {message}
      </div>
    </Card>
  );
}

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [currency, setCurrency] = useState("PKR");
  const [insightIdx, setInsightIdx] = useState(0);
  const [report, setReport] = useState({
    summary: {
      orders: 0,
      ordersByCurrency: {},
      fulfilledOrders: 0,
      returningCustomerRate: 0,
      salesByCurrency: {},
      breakdownByCurrency: {},
    },
    daily: [],
    channels: [],
    products: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshedAt, setRefreshedAt] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest(`/analytics?days=${days}`)
      .then((data) => {
        if (!active) return;
        setReport(data);
        const availableCurrencies = Object.keys(data.summary?.salesByCurrency || {});
        setCurrency((selected) =>
          availableCurrencies.includes(selected) ? selected : availableCurrencies[0] || selected,
        );
        setRefreshedAt(new Date());
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Analytics load nahi ho sakin.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [days]);

  const currencies = Object.keys(report.summary?.salesByCurrency || {});
  const selectedBreakdown = report.summary?.breakdownByCurrency?.[currency] || {};
  const selectedChannels = (report.channels || []).filter((item) => item.currency === currency);
  const selectedProducts = (report.products || []).filter((item) => item.currency === currency);
  const selectedDaily = useMemo(
    () =>
      (report.daily || []).map((item) => {
        const sales = item.salesByCurrency?.[currency] || 0;
        const orders = item.ordersByCurrency?.[currency] || 0;
        const date = new Date(`${item.date}T00:00:00`);
        return {
          ...item,
          sales,
          averageOrderValue: orders ? sales / orders : 0,
          label: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        };
      }),
    [report.daily, currency],
  );
  const totalSales = report.summary?.salesByCurrency?.[currency] || 0;
  const selectedOrderCount = report.summary?.ordersByCurrency?.[currency] ??
    selectedChannels.reduce((total, item) => total + (Number(item.orders) || 0), 0);
  const averageOrderValue = selectedOrderCount ? totalSales / selectedOrderCount : 0;
  const bestProduct = selectedProducts[0];
  const bestChannel = selectedChannels[0];
  const maxProductSales = Math.max(0, ...selectedProducts.map((item) => item.sales));
  const salesTrend = selectedDaily.map((item) => item.sales);
  const salesBreakdown = [
    { label: "Product sales", value: selectedBreakdown.productSales || 0 },
    { label: "Shipping charges", value: selectedBreakdown.shipping || 0 },
    { label: "Total sales", value: selectedBreakdown.totalSales || 0, bold: true },
  ];
  const insightList = [
    { label: "Sales overview", active: true },
    { label: "Top sales channel" },
    { label: "Top-selling product" },
    { label: "Traffic analytics" },
  ];
  const insightContent = [
    {
      title: `${Number(report.summary?.orders || 0).toLocaleString()} orders in the selected period`,
      description: `${formatAmount(totalSales, currency)} in sales over the last ${days} day${days === 1 ? "" : "s"}.`,
    },
    {
      title: bestChannel ? `${bestChannel.name} is the leading sales channel` : "No channel sales for this period",
      description: bestChannel
        ? `${formatAmount(bestChannel.sales, currency)} across ${Number(bestChannel.orders).toLocaleString()} orders.`
        : "Channel performance will appear when orders are recorded.",
    },
    {
      title: bestProduct ? `${bestProduct.name} is the top-selling product` : "No product sales for this period",
      description: bestProduct
        ? `${formatAmount(bestProduct.sales, currency)} from ${bestProduct.unitsSold} units sold.`
        : "Product performance will appear when orders are recorded.",
    },
    {
      title: "Traffic tracking is not configured",
      description: "Sessions, referrers, bounce rate, and ad spend are not estimated from order data.",
    },
  ][insightIdx] || null;

  return (
    <section className="min-h-full rounded-tr-3xl bg-[#F1F1F1]">
      <div className="space-y-4 p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 size={20} className="text-gray-800" />
            <h1 className="text-lg font-semibold text-gray-900">Analytics</h1>
            <span className="ml-2 text-sm text-gray-400">
              {loading ? "Refreshing…" : refreshedAt ? `Last refreshed: ${refreshedAt.toLocaleTimeString()}` : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="More analytics actions" className="rounded-lg border border-gray-300 bg-white p-2 hover:bg-gray-50">
              <MoreHorizontal size={16} className="text-gray-600" />
            </button>
            <button type="button" className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium hover:bg-gray-50">
              Try targets
              <ChevronDown size={14} />
            </button>
            <button type="button" className="rounded-lg bg-black px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800">
              New exploration
            </button>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-gray-50">
            <span className="inline-block h-4 w-4 rounded-sm border border-gray-400" />
            <select value={days} onChange={(event) => { setLoading(true); setDays(Number(event.target.value)); }} className="bg-transparent outline-none">
              <option value={1}>Today</option>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-gray-50">
            <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="bg-transparent outline-none">
              {[...new Set(["PKR", "USD", ...currencies])].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          {error && <span role="alert" className="text-sm text-red-700">{error}</span>}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <ul className="divide-y divide-gray-100">
              {insightList.map((item, index) => (
                <li
                  key={item.label}
                  onClick={() => setInsightIdx(index)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") setInsightIdx(index);
                  }}
                  role="button"
                  tabIndex={0}
                  className={`flex cursor-pointer items-center gap-2 rounded-md px-1 py-2.5 text-sm ${
                    index === insightIdx ? "bg-blue-50 font-medium text-blue-700" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Sparkles size={14} className={index === insightIdx ? "text-blue-600" : "text-gray-400"} />
                  {item.label}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-2">
            <p className="mb-1 text-xs text-gray-400">Insight · {days}-day overview</p>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-[10px] text-white">↗</span>
                  {insightContent?.title}
                </p>
                <p className="mt-2 text-sm text-gray-500">{insightContent?.description}</p>
              </div>
              <div className="h-24 w-full shrink-0 sm:w-64">
                {selectedDaily.length > 0 && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedDaily}>
                      <Line type="monotone" dataKey="sales" stroke="#3B82F6" strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>{selectedDaily[0]?.label || ""}</span>
                  <span>{selectedDaily[selectedDaily.length - 1]?.label || ""}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {(loading
            ? [
                ["Gross sales", "—"],
                ["Returning customer rate", "—"],
                ["Orders fulfilled", "—"],
                ["Orders", "—"],
              ]
            : [
                ["Gross sales", formatAmount(totalSales, currency)],
                ["Returning customer rate", `${Number(report.summary?.returningCustomerRate || 0).toFixed(1)}%`],
                ["Orders fulfilled", Number(report.summary?.fulfilledOrders || 0).toLocaleString()],
                ["Orders", Number(report.summary?.orders || 0).toLocaleString()],
              ]
          ).map(([label, value], index) => (
            <Card key={label}>
              <p className="text-sm text-gray-500">{label}</p>
              <div className="mt-1 flex items-end justify-between">
                <p className="text-base text-gray-900"><span className="font-semibold">{value}</span> <Delta dir="flat" /></p>
                <MiniSpark points={index === 0 ? salesTrend : []} />
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <h3 className="text-sm font-semibold text-gray-900">Total sales over time</h3>
            <p className="mt-1 text-xl font-semibold text-gray-900">{formatAmount(totalSales, currency)}</p>
            {loading ? (
              <div className="mt-2 h-56 animate-pulse rounded bg-gray-50" />
            ) : selectedDaily.length ? (
              <div className="mt-2 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedDaily} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#F0F0F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(value) => `${currency} ${fmtK(value)}`} tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} width={75} />
                    <Tooltip formatter={(value) => formatAmount(value, currency)} />
                    <Line type="monotone" dataKey="sales" name="Sales" stroke="#2563EB" strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="py-16 text-center text-sm text-gray-500">No sales data for this date range.</p>}
            <div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-600" /> Selected period</span>
            </div>
          </Card>

          <Card title="Total sales breakdown">
            <ul>
              {salesBreakdown.map((row) => (
                <li key={row.label} className={`flex items-center justify-between py-2 text-sm ${row.bold ? "mt-1 border-t border-gray-200 pt-3 font-semibold text-gray-900" : "text-blue-700"}`}>
                  <span className={row.bold ? "text-gray-900" : ""}>{row.label}</span>
                  <span className="text-gray-900">{formatAmount(row.value, currency)}</span>
                </li>
              ))}
              <li className="flex items-center justify-between py-2 text-sm text-gray-500"><span>Discounts, reversals, and taxes</span><span>Not tracked</span></li>
            </ul>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card title="Total sales by sales channel">
            {loading ? (
              <div className="h-36 animate-pulse rounded bg-gray-50" />
            ) : selectedChannels.length ? (
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative h-32 w-32 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={selectedChannels} dataKey="sales" nameKey="name" innerRadius={42} outerRadius={60}>
                        {selectedChannels.map((item, index) => <Cell key={`${item.name}-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(value) => formatAmount(value, currency)} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm font-semibold text-gray-900">{fmtK(totalSales)}</span>
                    <span className="text-xs text-gray-500">{currency}</span>
                  </div>
                </div>
                <ul className="space-y-2 text-sm">
                  {selectedChannels.map((item, index) => (
                    <li key={`${item.name}-${item.currency}`} className="flex items-center gap-1.5 text-gray-700">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      {item.name}: {formatAmount(item.sales, currency)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : <p className="py-12 text-center text-sm text-gray-500">No channel sales for this period.</p>}
          </Card>

          <Card title="Average order value over time">
            <p className="text-lg font-semibold text-gray-900">{formatAmount(averageOrderValue, currency)}</p>
            <div className="mt-2 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={selectedDaily} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#F0F0F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(value) => `${currency} ${fmtK(value)}`} tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} width={75} />
                  <Tooltip formatter={(value) => formatAmount(value, currency)} />
                  <Line type="monotone" dataKey="averageOrderValue" name="AOV" stroke="#2563EB" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-600" /> Selected period</span>
            </div>
          </Card>

          <Card title="Total sales by product" scroll>
            {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading product sales…</p> : selectedProducts.length ? (
              selectedProducts.map((product) => (
                <ProductCompareBar
                  key={`${product.id || product.name}-${product.currency}`}
                  name={product.name}
                  sales={product.sales}
                  currency={currency}
                  max={maxProductSales}
                />
              ))
            ) : <p className="py-8 text-center text-sm text-gray-500">No product sales for this period.</p>}
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <EmptyCard title="Customer cohort analysis" message="Customer signup dates and cohort tracking are not available." className="xl:col-span-2" />
          <EmptyCard title="Sessions by landing page" message="Landing-page sessions require storefront traffic tracking." />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <EmptyCard title="Sessions by social referrer" message="Referrer tracking is not configured." />
          <EmptyCard title="Total sales by referrer" message="Order records do not include referral attribution." />
          <EmptyCard title="Performance by referring channel" message="Traffic-source tracking is not configured." />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <EmptyCard title="Sessions by referrer" message="Referrer and location data are not collected." />
          <EmptyCard title="Total sales by POS location" message="POS location attribution is not available." />
          <EmptyCard title="Products by sell-through rate" message="Inventory history is required to calculate sell-through." />
        </div>

        <EmptyCard title="POS staff sales total" message="POS staff attribution is not available." />

        <div className="border-t border-gray-200 pb-4 pt-2 text-center text-sm text-gray-500">
          <span className="inline-block pt-4">
            Learn more about{" "}
            <a href="#" className="text-gray-700 underline">analytics</a>
          </span>
        </div>
      </div>
    </section>
  );
}
