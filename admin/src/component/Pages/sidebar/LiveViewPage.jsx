import { useEffect, useMemo, useState } from "react";
import { Radar } from "lucide-react";
import { apiRequest } from "../../../lib/api";

function useGlobeDots(count = 3500, radius = 300) {
  return useMemo(() => {
    const dots = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      if (z < 0.05) continue;
      const mask =
        Math.sin(x * 6 + y * 3) * Math.cos(y * 5 - x * 2) +
        Math.sin(y * 9) * 0.3;
      if (mask < 0.05) continue;
      dots.push({
        cx: 300 + x * radius,
        cy: 300 - y * radius,
        r: 1.1 + z * 1.2,
        opacity: 0.35 + z * 0.5,
      });
    }
    return dots;
  }, [count, radius]);
}

function StatCard({ title, value }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      <p className="mt-2 text-lg font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function BarRow({ label, value, max }) {
  const width = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-gray-600">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-gray-100">
        <div
          className="h-2.5 rounded-full bg-sky-500"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function formatCurrency(value, currency) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${Number(value).toFixed(2)}`;
  }
}

export default function LiveViewPage() {
  const dots = useGlobeDots();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await apiRequest("/live-view");
        if (active) {
          setData(result);
          setError("");
        }
      } catch (requestError) {
        if (active) setError(requestError.message || "Live View data could not be loaded.");
      }
    };

    load();
    const intervalId = window.setInterval(load, 15000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const devices = Object.entries(data?.devices || {}).sort((a, b) => b[1] - a[1]);
  const maxDeviceCount = Math.max(0, ...devices.map(([, count]) => count));
  const returning = data?.returningCustomerOrders || 0;
  const newCustomers = Math.max(0, (data?.ordersLast30Minutes || 0) - returning);
  const maxCustomerOrders = Math.max(returning, newCustomers);
  const sales = Object.entries(data?.salesByCurrency || {});

  return (
    <div className="flex h-screen w-full overflow-hidden bg-black font-sans text-sm text-gray-900">
      <div className="flex w-130 shrink-0 flex-col gap-4 overflow-y-auto bg-gray-100 p-4">
        <div className="flex items-center gap-2 px-1">
          <Radar size={18} className="text-gray-900" />
          <h1 className="text-base font-semibold text-gray-900">Live View</h1>
          <span className="ml-2 flex items-center gap-1 text-xs text-gray-500">
            <span className={`h-2 w-2 rounded-full ${error ? "bg-red-500" : "bg-sky-500"}`} />
            {error ? "Connection issue" : data ? "Refreshing every 15 seconds" : "Loading"}
          </span>
        </div>

        {error && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <StatCard title="Visitors right now" value={data?.visitorsRightNow ?? "—"} />
          <StatCard
            title="Sales (last 30 min)"
            value={sales.length ? sales.map(([currency, amount]) => formatCurrency(amount, currency)).join(" · ") : "—"}
          />
          <StatCard title="Sessions (last 30 min)" value={data?.sessionsLast30Minutes ?? "—"} />
          <StatCard title="Orders (last 30 min)" value={data?.ordersLast30Minutes ?? "—"} />
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-gray-800">Customer behavior · last 30 min</h3>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div>
              <p className="text-xs text-gray-500">Active carts</p>
              <p className="text-sm font-semibold text-gray-900">{data?.activeCarts ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Checking out</p>
              <p className="text-sm font-semibold text-gray-900">{data?.checkingOut ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Purchased</p>
              <p className="text-sm font-semibold text-gray-900">{data?.ordersLast30Minutes ?? "—"}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-gray-800">Active sessions by device</h3>
          <div className="mt-3 space-y-3">
            {devices.length ? devices.map(([device, count]) => (
              <BarRow key={device} label={device[0].toUpperCase() + device.slice(1)} value={count} max={maxDeviceCount} />
            )) : <p className="text-xs text-gray-500">No active sessions yet.</p>}
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-gray-800">New vs returning customer orders</h3>
          <div className="mt-3 space-y-3">
            <BarRow label="New" value={newCustomers} max={maxCustomerOrders} />
            <BarRow label="Returning" value={returning} max={maxCustomerOrders} />
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-gray-800">Product sales · last 30 min</h3>
          <div className="mt-3 space-y-3">
            {data?.productSales?.length ? data.productSales.map((product) => (
              <div key={`${product.id || product.title}-${product.currency}`} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt="" className="h-9 w-9 shrink-0 rounded object-cover" />
                  ) : (
                    <div className="h-9 w-9 shrink-0 rounded bg-gray-100" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm text-gray-900">{product.title}</p>
                    <p className="text-xs text-gray-500">{product.units} sold</p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-gray-900">
                  {formatCurrency(product.sales, product.currency)}
                </span>
              </div>
            )) : <p className="text-xs text-gray-500">No product sales in the last 30 minutes.</p>}
          </div>
        </div>
      </div>

      <div className="relative flex-1 bg-black">
        <div className="flex h-full w-full items-center justify-center">
          <div className="relative">
            <svg viewBox="0 0 600 600" className="h-140 w-140" aria-hidden="true">
              <defs>
                <radialGradient id="globeGlow" cx="35%" cy="35%" r="70%">
                  <stop offset="0%" stopColor="#e7fbf5" />
                  <stop offset="55%" stopColor="#cdeffb" />
                  <stop offset="100%" stopColor="#bcd9f0" />
                </radialGradient>
              </defs>
              <circle cx="300" cy="300" r="290" fill="url(#globeGlow)" />
              {dots.map((dot, index) => (
                <circle key={index} cx={dot.cx} cy={dot.cy} r={dot.r} fill="#14b8a6" opacity={dot.opacity} />
              ))}
            </svg>
            <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 rounded-lg bg-white/90 p-4 text-center text-sm text-gray-600 shadow backdrop-blur">
              <p className="font-medium text-gray-800">Visitor locations are not collected</p>
              <p className="mt-1 text-xs">Live sessions are shown without geographic tracking.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
