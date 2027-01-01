import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../../lib/api";

const TODAY = new Date(new Date().setHours(0, 0, 0, 0));
const Y = TODAY.getFullYear();
const M = TODAY.getMonth();
const D = TODAY.getDate();
const date = (y, m, d) => new Date(y, m, d);
const add = (d, n) => date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d, o = { month: "short", day: "numeric" }) => d.toLocaleDateString("en-US", o);
const long = (d) => (d ? fmt(d, { month: "long", day: "numeric", year: "numeric" }) : "");
const rangeText = ([a, b]) => `${fmt(a)} – ${fmt(b)}, ${b.getFullYear()}`;

function lastRange(n, unit, include) {
  if (unit === "Days") return [add(TODAY, -n), include ? TODAY : add(TODAY, -1)];
  if (unit === "Weeks") {
    const week = add(TODAY, -TODAY.getDay());
    return [add(week, -7 * n), include ? TODAY : add(week, -1)];
  }
  if (unit === "Months") return [date(Y, M - n, 1), include ? TODAY : date(Y, M, 0)];
  return [date(Y - n, 0, 1), include ? TODAY : date(Y - 1, 11, 31)];
}

const quarter = (offset) => {
  const start = date(Y, (Math.floor(M / 3) - offset) * 3, 1);
  return [`Q${start.getMonth() / 3 + 1} ${start.getFullYear()}`, [start, date(start.getFullYear(), start.getMonth() + 3, 0)]];
};

// Black Friday = US Thanksgiving (4th Thursday of November) + 1
const blackFriday = (y) => date(y, 10, 23 + ((4 - date(y, 10, 1).getDay() + 7) % 7));
const latest = (fn) => (fn(Y) <= TODAY ? fn(Y) : fn(Y - 1));
const single = (d) => [d, d];
const last = (n, unit = "Days") => ({ mode: "last", n, unit, include: unit === "Days", range: lastRange(n, unit, unit === "Days") });

const SUBMENUS = {
  Last: [
    ["Last 30 minutes", { range: single(TODAY) }],
    ["Last 12 hours", { range: single(TODAY) }],
    ...[7, 30, 90, 365].map((n) => [`Last ${n} days`, last(n)]),
    ["Last week", last(1, "Weeks")],
    ["Last month", last(1, "Months")],
    ["Last quarter", { range: quarter(1)[1] }],
    ["Last 12 months", last(12, "Months")],
    ["Last year", last(1, "Years")],
  ],
  "Period to date": [
    ["Week to date", { range: [add(TODAY, -TODAY.getDay()), TODAY] }],
    ["Month to date", { range: [date(Y, M, 1), TODAY] }],
    ["Quarter to date", { range: [quarter(0)[1][0], TODAY] }],
    ["Year to date", { range: [date(Y, 0, 1), TODAY] }],
  ],
  Quarters: [1, 2, 3, 4].map((i) => [quarter(i)[0], { range: quarter(i)[1] }]),
};

const Icon = ({ d, className = "h-4 w-4" }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const CAL = "M4 4h12v13H4zM4 8h12M7 2v3M13 2v3";
const UPDOWN = "M7 8l3-3 3 3M7 12l3 3 3-3";
const DOWN = "M6 8l4 4 4-4";
const pill = "flex items-center gap-1.5 rounded-full bg-[#ebebeb] px-3 py-1.5 text-sm font-medium hover:bg-[#dedede]";
const input = "min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm";

function Month({ month, range, onPick }) {
  const [start, end] = range || [];
  const y = month.getFullYear();
  const m = month.getMonth();
  const count = date(y, m + 1, 0).getDate();
  return (
    <div className="w-56">
      <p className="mb-3 text-center text-sm font-semibold">{fmt(month, { month: "long", year: "numeric" })}</p>
      <div className="grid grid-cols-7 text-center text-xs">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d} className="pb-2 text-[#616161]">{d}</span>)}
        {Array.from({ length: month.getDay() }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const day = date(y, m, i + 1);
          const edge = +day === +start || +day === +end;
          const inside = day > start && day < end;
          return (
            <button
              key={i}
              disabled={day > TODAY}
              onClick={() => onPick(day)}
              className={`h-8 disabled:text-gray-300 ${edge ? "rounded-lg bg-[#1a1a1a] font-bold text-white" : inside ? "bg-[#f1f1f1]" : "rounded-lg enabled:hover:bg-gray-100"}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DatePicker({ value, onApply, onClose }) {
  const [draft, setDraft] = useState(value);
  const [menu, setMenu] = useState(null);
  const [anchor, setAnchor] = useState(null);
  const endMonth = (r) => date(r[1].getFullYear(), r[1].getMonth(), 1);
  const [view, setView] = useState(endMonth(value.range));

  const choose = (label, next) => {
    setDraft({ mode: "dates", ...next, label });
    setAnchor(null);
    if (next.range) setView(endMonth(next.range));
  };
  const setLast = (patch) => {
    const d = { ...draft, ...patch };
    const range = lastRange(d.n, d.unit, d.include);
    setDraft({ ...d, range, label: `Last ${d.n} ${d.unit.toLowerCase()}` });
    setView(endMonth(range));
  };
  const pick = (day) => {
    const range = !anchor ? [day, day] : day < anchor ? [day, anchor] : [anchor, day];
    setAnchor(anchor ? null : day);
    setDraft({ mode: "dates", range, label: rangeText(range) });
  };

  const presets = [
    ["Today", () => choose("Today", { range: single(TODAY) })],
    ["Yesterday", () => choose("Yesterday", { range: single(add(TODAY, -1)) })],
    null,
    ["Last", () => setMenu("Last")],
    ["Period to date", () => setMenu("Period to date")],
    null,
    ["Black Friday", () => choose("Black Friday", { range: single(latest(blackFriday)) })],
    ["Cyber Monday", () => choose("Cyber Monday", { range: single(latest((y) => add(blackFriday(y), 3))) })],
    ["Quarters", () => setMenu("Quarters")],
    null,
    ["Custom range", () => choose("Custom range", { range: null })],
  ];
  const item = (active) => `block w-full rounded-lg px-3 py-1.5 text-left hover:bg-gray-100 ${active ? "bg-[#ebebeb] font-semibold" : ""}`;
  const unchanged = !draft.range || draft.range.join() === value.range.join();

  return (
    <div className="absolute left-0 top-full z-20 mt-2 flex w-max overflow-hidden rounded-xl bg-white text-sm shadow-xl ring-1 ring-black/10">
      <div className="max-h-104 w-44 overflow-y-auto border-r border-gray-100 bg-[#f7f7f7] p-2">
        {menu ? (
          <>
            <button onClick={() => setMenu(null)} className="mb-1 w-full border-b px-3 py-1.5 text-left font-semibold">← {menu}</button>
            {SUBMENUS[menu].map(([label, next]) => (
              <button key={label} onClick={() => choose(label, next)} className={item(draft.label === label)}>{label}</button>
            ))}
          </>
        ) : (
          presets.map((p, i) =>
            p ? (
              <button key={p[0]} onClick={p[1]} className={item(draft.label === p[0] || (p[0] === "Last" && draft.mode === "last"))}>{p[0]}</button>
            ) : (
              <hr key={i} className="my-2 border-gray-200" />
            )
          )
        )}
      </div>

      <div>
        <div className="p-4">
          {draft.mode === "last" ? (
            <div className="mb-3 flex items-center gap-2">
              Last
              <input type="number" min="1" value={draft.n} onChange={(e) => setLast({ n: Math.max(1, Number(e.target.value)) })} className={`${input} w-32`} />
              <select value={draft.unit} onChange={(e) => setLast({ unit: e.target.value })} className={`${input} w-32`}>
                {["Days", "Weeks", "Months", "Years"].map((u) => <option key={u}>{u}</option>)}
              </select>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={draft.include} onChange={(e) => setLast({ include: e.target.checked })} className="h-4 w-4 accent-black" />
                Include {draft.unit === "Days" ? "today" : `current ${draft.unit.slice(0, -1).toLowerCase()}`}
              </label>
            </div>
          ) : (
            <div className="mb-3 flex items-center gap-2">
              <input readOnly placeholder="YYYY-MM-DD" value={long(draft.range?.[0])} className={`${input} flex-1`} />
              →
              <input readOnly placeholder="YYYY-MM-DD" value={long(draft.range?.[1])} className={`${input} flex-1`} />
              <Icon d="M10 3a7 7 0 100 14 7 7 0 000-14zM10 6v4l3 2" className="h-5 w-5" />
            </div>
          )}
          <div className="relative flex min-h-72 items-start gap-6">
            <button aria-label="Previous month" onClick={() => setView(date(view.getFullYear(), view.getMonth() - 1, 1))} className="absolute left-1 top-0">‹</button>
            <button aria-label="Next month" onClick={() => setView(date(view.getFullYear(), view.getMonth() + 1, 1))} className="absolute right-1 top-0">›</button>
            <Month month={date(view.getFullYear(), view.getMonth() - 1, 1)} range={draft.range} onPick={pick} />
            <Month month={view} range={draft.range} onPick={pick} />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-gray-100 px-4 py-3">
          <span className="mr-auto">{draft.mode === "last" && rangeText(draft.range)}</span>
          <button onClick={onClose} className={pill}>Cancel</button>
          <button disabled={unchanged} onClick={() => onApply(draft)} className="rounded-full bg-[#1a1a1a] px-4 py-1.5 font-semibold text-white disabled:bg-gray-200">Apply</button>
        </div>
      </div>
    </div>
  );
}

const COMPARE = ["No comparison", "Previous period", "Previous year", "Previous year (match day of week)", "Custom"];

// [name, description, bar-icon path]
const MODELS = [
  ["Last non-direct click", "Direct is ignored, 100% credit given to the last channel clicked", "M4 16V9M10 16V4M16 16v-6"],
  ["Last click", "100% credit given to the last channel clicked", "M4 16v-4M8 16v-4M12 16v-4M16 16V4"],
  ["First click", "100% credit given to the first channel clicked", "M4 16V4M8 16v-4M12 16v-4M16 16v-4"],
  ["Any click", "100% credit given to each channel clicked", "M4 16V4M8 16V4M12 16V4M16 16V4"],
  ["Linear", "Equal credit given to each click", "M4 16v-5M8 16v-5M12 16v-5M16 16v-5"],
];
const TRAFFIC = [
  ["All traffic", "Paid, organic, unknown, direct, and unattributed traffic."],
  ["Marketing traffic", "Paid, organic, and unknown traffic."],
  ["Paid traffic"],
  ["Organic traffic"],
];
const panel = "absolute right-0 top-full z-20 mt-2 w-max max-w-[92vw] rounded-xl bg-white text-sm shadow-xl ring-1 ring-black/10";

function Option({ label, hint, icon, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex w-full gap-2 rounded-lg px-2 py-2 text-left hover:bg-gray-100 ${active ? "bg-[#f1f1f1]" : ""}`}>
      <span className="flex h-5 w-4 shrink-0 items-center">{active ? "✓" : icon && <Icon d={icon} />}</span>
      <span>
        <span className={`block ${active ? "font-semibold" : ""}`}>{label}</span>
        {hint && <span className="block text-xs text-[#616161]">{hint}</span>}
      </span>
    </button>
  );
}

export default function AttributionDashboard() {
  const [open, setOpen] = useState(null);
  const [period, setPeriod] = useState({ ...last(30), label: "Last 30 days" });
  const [compare, setCompare] = useState("Previous period");
  const [tab, setTab] = useState("Performance");
  const [model, setModel] = useState(MODELS[0][0]);
  const [traffic, setTraffic] = useState("Marketing traffic");
  const [report, setReport] = useState({
    summary: { orders: 0, sessions: null, salesByCurrency: {} },
    channels: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const toggle = (name) => setOpen(open === name ? null : name);

  const [a, b] = period.range;
  const length = Math.round((b - a) / 86400000) + 1;
  const shift = compare === "Previous year" ? 365 : compare === "Previous year (match day of week)" ? 364 : length;
  const compareText = compare === "No comparison" || compare === "Custom" ? compare : rangeText([add(a, -shift), add(b, -shift)]);
  const toIsoDate = (value) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/attribution?start=${toIsoDate(a)}&end=${toIsoDate(b)}`)
      .then((data) => {
        if (!active) return;
        setReport(data);
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Attribution data load nahi ho saka.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const currencies = Object.keys(report.summary?.salesByCurrency || {});
  const currency = currencies[0] || "USD";
  const totalSales = report.summary?.salesByCurrency?.[currency] || 0;
  const orders = report.summary?.orders || 0;
  const averageOrderValue = orders ? totalSales / orders : 0;
  const channels = useMemo(
    () => (report.channels || []).filter((row) => row.currency === currency),
    [report.channels, currency],
  );

  return (
    <div className="min-h-screen bg-white p-4 font-sans text-[#303030]">
      {open && <div className="fixed inset-0 z-10" onClick={() => setOpen(null)} />}

      <header className="mb-3 flex items-center gap-3">
        <Icon d="M3 11l3-5 4 9 3-7 1.5 3H17" className="h-5 w-5" />
        <h1 className="font-semibold">Attribution</h1>
        <div className="relative">
          <button onClick={() => toggle("view")} className={pill}>{tab} <Icon d={UPDOWN} /></button>
          {open === "view" && (
            <div className="absolute left-0 top-full z-20 mt-2 w-44 rounded-xl bg-white p-1 text-sm shadow-xl ring-1 ring-black/10">
              {["Performance", "Path to purchase"].map((option) => (
                <button key={option} onClick={() => { setTab(option); setOpen(null); }} className={`flex w-full items-center gap-2 whitespace-nowrap rounded-lg px-2 py-2 text-left hover:bg-gray-100 ${tab === option ? "bg-[#f1f1f1]" : ""}`}>
                  <span className="w-4">{tab === option && "✓"}</span>
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <button onClick={() => toggle("date")} className={pill}>
            <Icon d={CAL} /> {period.label} <Icon d={DOWN} />
          </button>
          {open === "date" && (
            <DatePicker value={period} onClose={() => setOpen(null)} onApply={(next) => { setPeriod(next); setOpen(null); }} />
          )}
        </div>
        <div className="relative">
          <button onClick={() => toggle("compare")} className={pill}>
            <Icon d={CAL} /> {compareText} <Icon d={DOWN} />
          </button>
          {open === "compare" && (
            <div className="absolute left-0 top-full z-20 mt-2 w-60 rounded-xl bg-white p-2 text-sm shadow-xl ring-1 ring-black/10">
              {COMPARE.map((option) => (
                <button key={option} onClick={() => { setCompare(option); setOpen(null); }} className={`block w-full rounded-lg px-2 py-1.5 text-left hover:bg-gray-100 ${compare === option ? "bg-[#ebebeb] font-semibold" : ""}`}>
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="relative ml-auto">
          <button onClick={() => toggle("model")} className={pill}>
            <Icon d={MODELS.find((m) => m[0] === model)[2]} /> {model} <Icon d={UPDOWN} />
          </button>
          {open === "model" && (
            <div className={panel}>
              <p className="border-b border-gray-200 px-4 py-3 font-medium">Attribution model</p>
              <div className="p-1">
                {MODELS.map(([name, hint, icon]) => (
                  <Option key={name} label={name} hint={hint} icon={icon} active={model === name} onClick={() => { setModel(name); setOpen(null); }} />
                ))}
              </div>
              <div className="flex justify-between gap-8 border-t border-gray-200 px-4 py-4">
                <span className="text-[#616161]">A 30-day attribution window applies.</span>
                <button className="font-medium">Learn more</button>
              </div>
            </div>
          )}
        </div>
        <div className="relative">
          <button onClick={() => toggle("traffic")} className={pill}>
            <Icon d="M9 9l8 3-4 1-1 4zM9 3v2M3 9h2M5 5l1.5 1.5" /> {traffic} <Icon d={UPDOWN} />
          </button>
          {open === "traffic" && (
            <div className={`${panel} p-1`}>
              {TRAFFIC.map(([name, hint]) => (
                <Option key={name} label={name} hint={hint} active={traffic === name} onClick={() => { setTraffic(name); setOpen(null); }} />
              ))}
            </div>
          )}
        </div>
      </div>

      {tab === "Performance" ? (
        <>
      <div className="my-6 grid grid-cols-1 gap-6 px-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total sales", loading ? "..." : `${currency} ${totalSales.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
          ["Orders", loading ? "..." : String(orders)],
          ["Average order value", loading ? "..." : orders ? `${currency} ${averageOrderValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "—"],
          ["Sessions", "Not tracked"],
        ].map(([label, value, change]) => (
          <div key={label} className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-[#616161]">{label}</p>
              <p className="mt-2 text-xl font-semibold">{value} <span className="text-xs text-[#616161]">{change}</span></p>
            </div>
            <div className="mb-2 w-2/5 border-b-2 border-sky-300" />
          </div>
        ))}
      </div>

      {error && (
        <div className="mx-4 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}
      <section className="mb-6 flex h-136 flex-col rounded-2xl border border-gray-200 bg-[#fcfcfc] p-4">
        <div className="flex items-center justify-between text-sm">
          <h2 className="text-[#616161]">Top performing marketing channels</h2>
          <Icon d="M4 3h12v14H4zM7 7h6M7 10h3M12 12a2 2 0 100 .1M14 14l2 2" />
        </div>
        {loading ? (
          <p className="m-auto text-sm text-[#8a8a8a]">Loading...</p>
        ) : channels.length ? (
          <div className="mt-5 space-y-4">
            {[...channels].sort((a, b) => b.sales - a.sales).map((row) => (
              <div key={row.channel} className="flex items-center justify-between rounded-lg bg-white px-4 py-3 text-sm">
                <span className="font-medium">{row.channel}</span>
                <span>{row.orders.toLocaleString(undefined, { maximumFractionDigits: 1 })} orders · {currency} {row.sales.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="m-auto text-sm text-[#8a8a8a]">No data for this date range</p>
        )}
      </section>
      <section className="mb-6 flex h-136 flex-col rounded-2xl border border-gray-200 bg-[#fcfcfc] p-4">
        <div className="flex items-center justify-between text-sm">
          <h2 className="text-[#616161]">Top performing marketing campaigns</h2>
        </div>
        <p className="m-auto text-sm text-[#8a8a8a]">Campaign attribution is not available in order records</p>
      </section>
        </>
      ) : (
        <section className="mt-6 flex h-136 flex-col rounded-2xl border border-gray-200 bg-[#fcfcfc] p-4">
          <h2 className="text-sm text-[#616161]">Path to purchase</h2>
          <p className="m-auto text-sm text-[#8a8a8a]">No data for this date range</p>
        </section>
      )}
    </div>
  );
}