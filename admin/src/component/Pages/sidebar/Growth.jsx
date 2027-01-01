import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";

const TODAY = new Date(new Date().setHours(0, 0, 0, 0));
const Y = TODAY.getFullYear();
const M = TODAY.getMonth();
const date = (y, m, d) => new Date(y, m, d);
const add = (d, n) => date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d, o = { month: "short", day: "numeric" }) => d.toLocaleDateString("en-US", o);
const long = (d) => (d ? fmt(d, { month: "long", day: "numeric", year: "numeric" }) : "");
const rangeText = ([a, b]) => `${fmt(a)} – ${fmt(b)}, ${b.getFullYear()}`;
const toIsoDate = (value) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;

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
  "Black Friday Cyber Monday": [Y, Y - 1, Y - 2, Y - 3].map((y) => [`BFCM ${y}`, { range: [blackFriday(y), add(blackFriday(y), 3)] }]),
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
    <div className="w-full md:w-56">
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

function DatePicker({ value, onApply, onClose, align = "left-0" }) {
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
    ["Black Friday Cyber Monday", () => setMenu("Black Friday Cyber Monday")],
    ["Quarters", () => setMenu("Quarters")],
    null,
    ["Custom range", () => choose("Custom range", { range: null })],
  ];
  const item = (active) => `block w-full rounded-lg px-3 py-1.5 text-left hover:bg-gray-100 ${active ? "bg-[#ebebeb] font-semibold" : ""}`;
  const unchanged = !draft.range || draft.range.join() === value.range.join();
  const desktopAlign = align === "right-0" ? "md:right-0" : "md:left-0";

  return (
    <div className={`fixed inset-x-2 top-16 z-30 mx-auto flex max-h-[calc(100dvh-5rem)] w-auto max-w-lg flex-col overflow-y-auto rounded-xl bg-white text-sm shadow-xl ring-1 ring-black/10 md:absolute md:inset-x-auto md:top-full md:mt-2 md:max-h-none md:w-max md:max-w-none md:flex-row md:overflow-hidden ${desktopAlign}`}>
      <div className="max-h-32 w-full shrink-0 overflow-y-auto border-b border-gray-100 bg-[#f7f7f7] p-2 md:max-h-104 md:w-44 md:border-b-0 md:border-r">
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
        <div className="min-w-0 p-3 sm:p-4">
          {draft.mode === "last" ? (
            <div className="mb-3 grid grid-cols-2 items-center gap-2 md:flex">
              <span>Last</span>
              <input type="number" min="1" value={draft.n} onChange={(e) => setLast({ n: Math.max(1, Number(e.target.value)) })} className={`${input} w-full md:w-32`} />
              <select value={draft.unit} onChange={(e) => setLast({ unit: e.target.value })} className={`${input} w-full md:w-32`}>
                {["Days", "Weeks", "Months", "Years"].map((u) => <option key={u}>{u}</option>)}
              </select>
              <label className="col-span-2 flex items-center gap-2 md:col-span-1">
                <input type="checkbox" checked={draft.include} onChange={(e) => setLast({ include: e.target.checked })} className="h-4 w-4 accent-black" />
                Include {draft.unit === "Days" ? "today" : `current ${draft.unit.slice(0, -1).toLowerCase()}`}
              </label>
            </div>
          ) : (
            <div className="mb-3 flex min-w-0 items-center gap-2">
              <input readOnly placeholder="YYYY-MM-DD" value={long(draft.range?.[0])} className={`${input} min-w-0 flex-1`} />
              →
              <input readOnly placeholder="YYYY-MM-DD" value={long(draft.range?.[1])} className={`${input} min-w-0 flex-1`} />
              <Icon d="M10 3a7 7 0 100 14 7 7 0 000-14zM10 6v4l3 2" className="h-5 w-5" />
            </div>
          )}
          <div className="relative flex min-h-64 items-start justify-center gap-6 md:min-h-72 md:justify-start">
            <button aria-label="Previous month" onClick={() => setView(date(view.getFullYear(), view.getMonth() - 1, 1))} className="absolute left-1 top-0">‹</button>
            <button aria-label="Next month" onClick={() => setView(date(view.getFullYear(), view.getMonth() + 1, 1))} className="absolute right-1 top-0">›</button>
            <div className="hidden md:block">
              <Month month={date(view.getFullYear(), view.getMonth() - 1, 1)} range={draft.range} onPick={pick} />
            </div>
            <Month month={view} range={draft.range} onPick={pick} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 px-3 py-3 md:px-4">
          <span className="mr-auto w-full md:w-auto">{draft.mode === "last" && rangeText(draft.range)}</span>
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

function AttributionDashboard() {
  const [open, setOpen] = useState(null);
  const [period, setPeriod] = useState({ ...last(30), label: "Last 30 days" });
  const [compare, setCompare] = useState("Previous period");
  const [tab, setTab] = useState("Performance");
  const [model, setModel] = useState(MODELS[0][0]);
  const [traffic, setTraffic] = useState("Marketing traffic");
  const toggle = (name) => setOpen(open === name ? null : name);

  const [a, b] = period.range;
  const length = Math.round((b - a) / 86400000) + 1;
  const shift = compare === "Previous year" ? 365 : compare === "Previous year (match day of week)" ? 364 : length;
  const compareText = compare === "No comparison" || compare === "Custom" ? compare : rangeText([add(a, -shift), add(b, -shift)]);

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
        {[["Total sales", "$0"], ["Orders", "0"], ["Average order value", "—"], ["Sessions", "0", "↘ 100%"]].map(([label, value, change]) => (
          <div key={label} className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-[#616161]">{label}</p>
              <p className="mt-2 text-xl font-semibold">{value} <span className="text-xs text-[#616161]">{change}</span></p>
            </div>
            <div className="mb-2 w-2/5 border-b-2 border-sky-300" />
          </div>
        ))}
      </div>

      {["Top performing marketing channels", "Top performing marketing campaigns"].map((title, i) => (
        <section key={title} className="mb-6 flex h-136 flex-col rounded-2xl border border-gray-200 bg-[#fcfcfc] p-4">
          <div className="flex items-center justify-between text-sm">
            <h2 className="text-[#616161]">{title}</h2>
            <div className="flex items-center gap-4">
              {i === 0 && <Icon d="M4 3h12v14H4zM7 7h6M7 10h3M12 12a2 2 0 100 .1M14 14l2 2" />}
              <button className="font-medium">View all</button>
            </div>
          </div>
          <p className="m-auto text-sm text-[#8a8a8a]">No data for this date range</p>
        </section>
      ))}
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

const GAUGE = "M3.5 14a7 7 0 1113 0M10 12l3-3";
const GLOBE = "M10 3a7 7 0 100 14 7 7 0 000-14zM3 10h14M10 3c2.5 2.5 2.5 11.5 0 14M10 3c-2.5 2.5-2.5 11.5 0 14";
const LANGUAGE = "M3 5h8M7 3v2M9 5c-1 4-3 6-6 7M5 8c1 2 3 3.5 5 4M10 17l3.5-8 3.5 8M11.3 14h4.4";
const GEAR = "M10 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM10 3l1.5 2 2.5-.5.5 2.5 2.5 1.5-1.5 1.5 1.500 1.5-2.5 1.5-.5 2.500-2.5-.5L10 17l-1.5-2-2.500.5-.5-2.500L3 11.500 4.500 10 3 8.500 5.5 7 6 4.5l2.500.5z";
const HISTORY = "M4 10a6 6 0 106-6 6 6 0 00-4.5 2M5 3v3h3M10 7v3l2 1.500";

const ACTIVITY = [
  "Analyzing your sales in the last 30 days",
  "Analyzing your store's catalogue and inventory",
  "Autopilot is initializing",
];

const chip = "rounded-full bg-[#f6f6f6] px-3 py-1.5 text-sm font-medium hover:bg-[#ebebeb]";

const Row = ({ icon, label, children }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="flex items-center gap-2.5 text-sm">
      <Icon d={icon} /> {label}
    </span>
    {children}
  </div>
);

function Autopilot() {
  return (
    <div className="min-h-screen bg-white p-4 font-sans text-[#303030]">
      <header className="flex items-center gap-3">
        <Icon d={GAUGE} />
        <h1 className="text-sm font-semibold">Campaign Autopilot</h1>
      </header>

      <main className="mx-auto mt-7 max-w-241.5">
        <div role="status" className="rounded-2xl bg-[#fff4c2] px-4 py-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#f5c400] text-xs font-bold">!</span>
            Complete your store setup to use Autopilot
          </p>
          <p className="mt-1">
            Autopilot can't run campaigns yet. Complete these setup steps to continue: add your first product and remove your store password.{" "}
            <button className="underline">Set up with Sidekick</button>
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-8 lg:flex-row">
          <div className="relative flex-1">
            {/* soft glow behind the activity list */}
            <div className="pointer-events-none absolute inset-x-0 top-28 h-96 bg-[radial-gradient(ellipse_at_30%_40%,#eef7ff,transparent_60%),radial-gradient(ellipse_at_70%_55%,#fffaea,transparent_55%),radial-gradient(ellipse_at_45%_80%,#fff0f0,transparent_50%)]" />

            <div className="relative">
              <h2 className="text-3xl font-medium leading-9">
                Autopilot is analyzing your store's <b>catalog, pricing, profit margins,</b> and <b>sales</b> history to identify performance trends and uncover opportunities to grow.
              </h2>

              <h3 className="mt-11 flex items-center gap-2 font-semibold">
                <Icon d={HISTORY} /> Activity
              </h3>
              <p className="mb-2 ml-13.5 mt-5 text-sm text-[#616161]">Today</p>

              <ul>
                {ACTIVITY.map((text, i) => {
                  const current = i === ACTIVITY.length - 1;
                  return (
                    <li key={text} className="relative flex h-9 items-center gap-2 pl-13.5 text-sm">
                      {!current && <span className="absolute left-6 top-1/2 h-9 w-0.75 bg-gray-200" />}
                      <span className="absolute left-5.25 h-2 w-2 rounded-full bg-[#4a4a4a]" />
                      {current && <span className="h-4 w-4 animate-pulse rounded-full border-4 border-[#c5f5b0] bg-[#45b800]" />}
                      {text}
                      <time className="ml-auto text-[#616161]">6:38 AM</time>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <aside className="w-full lg:w-70">
            <h3 className="mb-4 font-medium">Configuration</h3>
            <div className="space-y-2">
              <Row icon={GLOBE} label="Regions">
                <button className={chip}>All regions</button>
              </Row>
              <Row icon={LANGUAGE} label="Languages">
                <button className={chip}>All languages</button>
              </Row>
              <div className="flex justify-end">
                <button className={chip}>+ Customer acquisition cost</button>
              </div>
              <Row icon={GEAR} label="Permissions">
                <button className={`${chip} flex items-center gap-1`}>
                  Manage approved <Icon d="M7 8l3-3 3 3M7 12l3 3 3-3" />
                </button>
              </Row>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-medium">
                Connect to a channel
                <Icon d="M10 3a7 7 0 100 14 7 7 0 000-14zM10 9v4M10 7h.01" />
              </h3>
              <button aria-label="Add channel" className="px-2 text-xl text-[#8a8a8a]">+</button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

const money = (n, currency = "USD") => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency,
  maximumFractionDigits: 2,
}).format(Number(n) || 0);
const compactMoney = (n, currency) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency,
  notation: "compact",
  maximumFractionDigits: 1,
}).format(Number(n) || 0);
const card = "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm";

function SectionCard({ title, label, onClick, children }) {
  return (
    <div className="mt-6">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <div className={`${card} flex flex-col items-stretch gap-4 text-sm lg:flex-row lg:items-center lg:justify-between`}>
        <div className="min-w-0 flex-1 text-[#616161]">{children}</div>
        <button onClick={onClick} className={`${pill} w-full justify-center lg:w-auto lg:shrink-0`}>{label}</button>
      </div>
    </div>
  );
}

// 1 / 2 / 2.5 / 5 / 10 wale saaf ticks (5K, 10K, 15K ...)
const niceStep = (value) => {
  const pow = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].find((m) => m * pow >= value) * pow;
};

function SalesChart({ range: [start, end], daily, currency }) {
  const values = daily.map((item) => Number(item.salesByCurrency?.[currency]) || 0);
  const max = Math.max(0, ...values);
  const step = niceStep((max || 4) / 4);
  const count = Math.max(1, Math.ceil(max / step));
  const top = step * count;
  const ticks = Array.from({ length: count + 1 }, (_, i) => i * step);

  // Sab kuch percentages mein, taake labels, grid aur line hamesha aligned rahein
  const yPct = (value) => 100 - (value / top) * 100;
  const xPct = (index) => (values.length > 1 ? (index / (values.length - 1)) * 100 : 50);
  const path = values.map((value, i) => `${i ? "L" : "M"}${xPct(i) * 10},${yPct(value)}`).join(" ");

  const every = Math.max(1, Math.ceil((daily.length - 1) / 5));
  const labelIndexes = Array.from({ length: Math.ceil(daily.length / every) }, (_, i) => i * every);
  const lastIndex = daily.length - 1;
  if (lastIndex - labelIndexes[labelIndexes.length - 1] >= every / 2) labelIndexes.push(lastIndex);

  return (
    <>
      <div className="relative ml-16 mt-6 h-60 sm:ml-20">
        {ticks.map((value) => (
          <div key={value} className="absolute inset-x-0" style={{ top: `${yPct(value)}%` }}>
            <span className={`block h-px ${value ? "bg-gray-100" : "bg-gray-200"}`} />
            <span className="absolute right-full top-0 mr-2 -translate-y-1/2 whitespace-nowrap text-[11px] text-[#616161]">
              {compactMoney(value, currency)}
            </span>
          </div>
        ))}
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="Daily sales chart">
          {path && <path d={path} fill="none" stroke="#13acf0" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
        </svg>
      </div>

      <div className="relative ml-16 mt-3 h-4 text-[10px] text-[#616161] sm:ml-20 sm:text-xs">
        {labelIndexes.map((index) => {
          const left = xPct(index);
          const shift = index === 0 ? "0" : left > 92 ? "-100%" : "-50%";
          return (
            <span key={daily[index].date} className="absolute whitespace-nowrap" style={{ left: `${left}%`, transform: `translateX(${shift})` }}>
              {fmt(new Date(`${daily[index].date}T00:00:00`))}
            </span>
          );
        })}
      </div>

      <div className="mt-5 flex justify-center gap-5 text-xs text-[#616161]">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#13acf0]" />
          {rangeText([start, end])}
        </span>
      </div>
    </>
  );
}

function GrowthDashboard() {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [performance, setPerformance] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState({ ...last(30), label: "Last 30 days" });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const currencies = useMemo(
    () => Object.keys(performance.salesByCurrency || {}),
    [performance.salesByCurrency],
  );
  const currency = currencies.includes(selectedCurrency)
    ? selectedCurrency
    : currencies[0] || "USD";
  const daily = Array.isArray(performance.daily) ? performance.daily : [];
  const channels = (performance.salesByChannel || []).filter((row) => row.currency === currency);

  const loadGrowth = useCallback(async () => {
    setLoading(true);
    try {
      const [start, end] = period.range;
      const data = await apiRequest(`/growth?start=${toIsoDate(start)}&end=${toIsoDate(end)}`);
      setDismissed(Boolean(data.promoDismissed));
      setCampaigns(Array.isArray(data.campaigns) ? data.campaigns : []);
      setPerformance(data.performance || {});
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Growth data load nahi ho saki.");
    } finally {
      setLoading(false);
    }
  }, [period.range]);

  useEffect(() => {
    const timer = setTimeout(loadGrowth, 0);
    return () => clearTimeout(timer);
  }, [loadGrowth]);

  const dismissPromo = async () => {
    try {
      const result = await apiRequest("/growth/preference", {
        method: "PATCH",
        body: { promoDismissed: true },
      });
      setDismissed(Boolean(result.promoDismissed));
    } catch (requestError) {
      setError(requestError.message || "Preference save nahi ho saki.");
    }
  };

  const createCampaign = async () => {
    try {
      await apiRequest("/growth/campaigns", {
        method: "POST",
        body: { name: `Campaign ${campaigns.length + 1}`, status: "Draft" },
      });
      await loadGrowth();
    } catch (requestError) {
      setError(requestError.message || "Campaign create nahi ho saki.");
    }
  };

  return (
    <div className="min-h-screen min-w-0 bg-white px-3 pb-10 font-sans text-[#303030] sm:px-4">
      {pickerOpen && <div className="fixed inset-0 z-10" onClick={() => setPickerOpen(false)} />}

      <header className="flex items-center gap-3 py-4">
        <Icon d="M3.5 14a7 7 0 1113 0M10 12l3-3" />
        <h1 className="text-sm font-semibold">Growth</h1>
      </header>

      {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {loading && <p role="status" className="mb-3 text-sm text-[#616161]">Loading growth data...</p>}

      {!dismissed && (
        <div className="relative mb-9 mt-4 min-h-32">
          <button aria-label="Dismiss" onClick={dismissPromo} className="absolute right-1 top-0 p-1">
            <Icon d="M5 5l10 10M15 5L5 15" />
          </button>
          <h2 className="text-2xl font-semibold">Run your marketing on autopilot</h2>
          <p className="mt-3 text-sm text-[#616161]">
            Campaign Autopilot promotes your products across top channels, and keeps refining the strategy while you stay in control.
          </p>
          <div className="mt-4 flex gap-2">
            <button onClick={() => navigate("/autopilot")} className="rounded-full bg-[#1a1a1a] px-3 py-1.5 text-sm font-medium text-white">Get started</button>
            <button className={pill}>Learn more</button>
          </div>

          {/* decorative graphic */}
          <div className="pointer-events-none absolute right-72 top-0 hidden h-28 w-44 xl:block">
            <svg viewBox="0 0 90 60" className="absolute right-0 top-0 h-20 w-28 text-[#2f3b30]" fill="currentColor" stroke="currentColor">
              <rect x="14" y="14" width="30" height="22" rx="10" transform="rotate(14 29 25)" />
              <rect x="52" y="28" width="30" height="22" rx="10" transform="rotate(14 67 39)" />
              <path d="M42 27l12 4M18 17Q35-2 52 10" fill="none" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <div className="absolute bottom-3 left-0 w-24 rounded-md bg-[#2b2b2b] p-2 text-[8px] text-white shadow-lg">
              Store performance
              <svg viewBox="0 0 80 20" className="h-5 w-full" fill="none">
                <path d="M0 16l15-5 12 3 16-8 14 3 23-7" stroke="#22c55e" />
              </svg>
            </div>
          </div>
        </div>
      )}

      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h3 className="text-sm font-semibold">Marketing performance</h3>
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:gap-3">
          {currencies.length > 1 && (
            <select
              aria-label="Currency"
              value={currency}
              onChange={(event) => setSelectedCurrency(event.target.value)}
              className={`${input} min-w-0 flex-1 lg:flex-none`}
            >
              {currencies.map((code) => <option key={code} value={code}>{code}</option>)}
            </select>
          )}
          <div className="relative w-full lg:w-auto">
            <button onClick={() => setPickerOpen(!pickerOpen)} className={`${pill} w-full justify-between lg:w-auto`}>
              <Icon d={CAL} /> <span className="min-w-0 truncate">{period.label}</span> <Icon d={DOWN} />
            </button>
            {pickerOpen && (
              <DatePicker align="right-0" value={period} onClose={() => setPickerOpen(false)} onApply={(next) => { setPeriod(next); setPickerOpen(false); }} />
            )}
          </div>
          <button onClick={() => navigate("/attribution")} className="ml-auto min-h-10 px-2 text-sm font-medium lg:ml-0">View details</button>
        </div>
      </div>

      <div className={card}>
        <p className="text-sm font-semibold">Total sales</p>
        <p className="flex flex-col gap-1 text-2xl font-semibold sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-2">
          {money(performance.salesByCurrency?.[currency], currency)}
          <span className="text-sm font-normal text-[#8a8a8a]">
            {performance.attributedSales == null ? "Marketing attribution not tracked" : ""}
          </span>
        </p>
        <SalesChart range={period.range} daily={daily} currency={currency} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className={card}>
          <p className="text-sm font-semibold">Orders by sales channel</p>
          {channels.length ? (
            <ul className="mt-3 space-y-3">
              {channels.map((row) => (
                <li key={`${row.channel}-${row.currency}`} className="flex items-center justify-between gap-3 text-sm">
                  <span>{row.channel}</span>
                  <span className="text-right">
                    {row.orders.toLocaleString(undefined, { maximumFractionDigits: 1 })} orders · {money(row.sales, currency)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-[#616161]">No orders in this date range.</p>
          )}
          <p className="mt-4 text-xs text-[#8a8a8a]">Visitor sessions and marketing traffic are not tracked.</p>
        </div>
        <div className={`${card} flex min-h-44 flex-col justify-between`}>
          <p className="text-sm font-semibold">Orders</p>
          <p className="text-3xl font-semibold">{performance.ordersByCurrency?.[currency] || 0}</p>
          <p className="text-sm text-[#616161]">{currency} currency</p>
        </div>
      </div>

      <SectionCard title="Campaign Autopilot" label="Get started" onClick={() => navigate("/autopilot")}>
        Connect channels to automatically promote your products with managed campaigns.
      </SectionCard>

      <SectionCard title="Recent campaigns" label="Create campaign" onClick={createCampaign}>
        {campaigns.length > 0
          ? campaigns.slice(0, 5).map((campaign) => (
              <button key={campaign._id} onClick={() => navigate("/campaigns")} className="flex w-full justify-between py-1 text-left hover:text-black">
                <span>{campaign.name}</span>
                <span className="text-xs">{campaign.status}</span>
              </button>
            ))
          : "Create campaigns to evaluate how marketing initiatives drive business goals."}
      </SectionCard>
    </div>
  );
}

const PAGES = { "/growth": ["Growth", GrowthDashboard], "/attribution": ["Attribution", AttributionDashboard], "/autopilot": ["Autopilot", Autopilot] };

export function App() {
  const [path, setPath] = useState("/growth");
  const Page = PAGES[path][1];
  return (
    <>
      <nav className="flex gap-2 bg-[#1a1a1a] p-2">
        {Object.entries(PAGES).map(([p, [name]]) => (
          <button key={p} onClick={() => setPath(p)} className={`rounded-lg px-3 py-1.5 text-sm text-white ${p === path ? "bg-white/20" : ""}`}>{name}</button>
        ))}
      </nav>
      <div className="overflow-x-auto"><Page /></div>
    </>
  );
}

export default GrowthDashboard;