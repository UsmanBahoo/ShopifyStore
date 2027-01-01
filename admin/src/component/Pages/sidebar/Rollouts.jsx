import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";

/* =====================================================================
   Shared bits
   ===================================================================== */

const RocketIcon = ({ className = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 20 20"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12.5 3.5c2.3-.5 3.7-.4 4 0 .4.3.5 1.7 0 4L11 13.5l-4.5-4Z" />
    <path d="M6.5 9.5 4 10l-1 2.5 3 .5M11 13.5 10.5 16 8 17l-.5-3" />
    <path d="M5 15c-1.2.3-1.8 1.3-2 2 .7-.2 1.7-.8 2-2Z" />
    <circle cx="13" cy="7" r="1" />
  </svg>
);

const UpDown = () => (
  <svg className="h-3.5 w-3.5 text-[#404040]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M6 8l4-4 4 4M6 12l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Card = ({ children, className = "", ...rest }) => (
  <div className={`rounded-3xl border border-gray-200 bg-white shadow-sm ${className}`} {...rest}>
    {children}
  </div>
);

const SidekickBar = () => (
  <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center">
    <div className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-full border border-gray-200 bg-white px-3 py-2 shadow-lg">
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-900 text-xs text-white">
        S
      </div>
      <input
        type="text"
        placeholder="Work with Sidekick"
        aria-label="Work with Sidekick"
        className="flex-1 bg-transparent text-xs text-[#303030] placeholder-[#616161] focus:outline-none"
      />
      <button type="button" aria-label="Add" className="text-[#616161] hover:text-[#303030]">
        +
      </button>
      <button type="button" aria-label="Voice input" className="text-[#616161] hover:text-[#303030]">
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="7.5" y="2.5" width="5" height="9" rx="2.5" />
          <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" strokeLinecap="round" />
        </svg>
      </button>
      <span className="h-4 w-px bg-gray-200" />
      <button type="button" aria-label="Toggle panel" className="text-[#616161] hover:text-[#303030]">
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3.5" y="3.5" width="13" height="13" rx="2.5" />
          <path d="M12 4v12" />
        </svg>
      </button>
    </div>
  </div>
);

/* =====================================================================
   Screen 1: Rollouts (empty state)
   ===================================================================== */

function Illustration() {
  return (
    <svg
      viewBox="0 0 148 156"
      className="h-39 w-37"
      role="img"
      aria-label="Two store versions branching from a single visitor"
    >
      <defs>
        <clipPath id="rollouts-clip">
          <rect x="0" y="0" width="148" height="156" />
        </clipPath>
      </defs>
      <g clipPath="url(#rollouts-clip)">
        <circle cx="74" cy="82" r="74" fill="#ececec" />

        <path
          d="M74 33V44M37 60V52a7 7 0 0 1 7-7H104a7 7 0 0 1 7 7V60"
          fill="none"
          stroke="#c4c4c4"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <rect x="56" y="0" width="34" height="33" rx="4" fill="#fff" />
        <circle cx="73" cy="12.5" r="4" fill="#b5b5b5" />
        <path d="M65 25c.5-4 3.6-6 8-6s7.5 2 8 6Z" fill="#b5b5b5" />

        <rect x="9" y="59" width="129" height="100" rx="3" fill="#fff" />
        <rect x="65" y="59" width="16" height="100" fill="#f1f1f1" />

        <rect x="18" y="68" width="30" height="25" rx="2" fill="#7fbfc4" />
        <path d="M31 72h6v7l3 5v3H28v-3l3-5Z" fill="#fff" />
        <rect x="18" y="86" width="30" height="7" fill="#b9dcf5" opacity=".85" />
        <rect x="18" y="100" width="30" height="3" rx="1.5" fill="#c9c9c9" />
        <rect x="18" y="108" width="30" height="2.5" rx="1.25" fill="#e1e1e1" />
        <rect x="18" y="113" width="30" height="2.5" rx="1.25" fill="#e1e1e1" />
        <path d="M18 122h30c0 4-3 6-8 6H26c-5 0-8-2-8-6Z" fill="#2f6db5" />

        <rect x="91" y="68" width="30" height="25" rx="2" fill="#c87c7c" />
        <path d="M104 72h6v7l3 5v3H101v-3l3-5Z" fill="#fff" />
        <rect x="91" y="86" width="30" height="7" fill="#f6a6a6" opacity=".85" />
        <rect x="91" y="100" width="30" height="3" rx="1.5" fill="#c9c9c9" />
        <rect x="91" y="108" width="30" height="2.5" rx="1.25" fill="#e1e1e1" />
        <rect x="91" y="113" width="30" height="2.5" rx="1.25" fill="#e1e1e1" />
        <path d="M91 122h30c0 4-3 6-8 6H99c-5 0-8-2-8-6Z" fill="#7cc4c4" />
      </g>
    </svg>
  );
}

function RolloutsList({ onCreate, onLearnMore, rollouts, loading, error, onDelete }) {
  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      <header className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <RocketIcon />
          <h1 className="text-xs font-semibold">Rollouts</h1>
        </div>

        <button
          type="button"
          onClick={onCreate}
          className="rounded-full bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
        >
          Create rollout
        </button>
      </header>

      <main className="px-3 pb-32">
        {error && <p className="mb-3 text-xs text-red-600">{error}</p>}
        {loading ? (
          <div className="rounded-3xl border border-gray-200 py-16 text-center text-xs text-gray-600">
            Loading rollouts...
          </div>
        ) : rollouts.length > 0 ? (
          <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
            {rollouts.map((rollout) => (
              <div
                key={rollout._id}
                className="flex items-center justify-between border-b border-gray-200 px-4 py-3 last:border-b-0"
              >
                <div>
                  <p className="text-xs font-semibold">{rollout.name}</p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {rollout.status} · {(rollout.changes || []).join(", ") || "No changes"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(rollout._id)}
                  className="rounded-full px-3 py-1.5 text-[11px] text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            ))}
          </section>
        ) : (
          <section className="flex flex-col items-center rounded-3xl border border-gray-200 bg-white px-6 pb-8 pt-14 shadow-sm">
            <Illustration />

            <h2 className="mt-10 text-sm font-medium text-[#1a1a1a]">Schedule changes to your store</h2>
            <p className="mt-3 max-w-md text-center text-xs leading-5 text-[#616161]">
              Prepare changes to themes, discounts, catalogs, and checkout for upcoming launches,
              temporary events, or A/B tests.
            </p>
            <button
              type="button"
              onClick={onCreate}
              className="mt-2 rounded-full bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
            >
              Create rollout
            </button>
          </section>
        )}

        <p className="mt-6 text-center text-xs">
          <button type="button" onClick={onLearnMore} className="font-medium hover:underline">
            Learn more about rollouts
          </button>
        </p>
      </main>

      <SidekickBar />
    </div>
  );
}

/* =====================================================================
   Screen 2: New rollout
   ===================================================================== */

const inputCls =
  "h-8 w-full rounded-xl border border-gray-300 bg-white px-3 text-xs text-[#303030] placeholder-[#616161] focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900";

const SectionTitle = ({ children }) => (
  <h2 className="mb-3 mt-10 text-sm font-medium text-[#1a1a1a]">{children}</h2>
);

const GrayPill = ({ children, onClick, ...rest }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex shrink-0 items-center gap-1.5 rounded-full bg-gray-200 px-3 py-1.5 text-xs font-medium text-[#303030] hover:bg-gray-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
    {...rest}
  >
    {children}
  </button>
);

/* Shows the placeholder like a text box, becomes a date picker on focus */
function DateInput({ value, onChange, placeholder, label }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={focused || value ? "datetime-local" : "text"}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      placeholder={placeholder}
      aria-label={label}
      className={inputCls}
    />
  );
}

/* Gray rounded "pill" select with the up/down arrows */
const PillSelect = ({ value, onChange, options, label, disabled = false }) => (
  <div className="relative inline-block">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      disabled={disabled}
      className={`appearance-none rounded-lg bg-gray-100 py-1.5 pl-2.5 pr-7 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${
        disabled ? "cursor-not-allowed text-gray-500" : "text-[#303030] hover:bg-gray-200"
      }`}
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
      <UpDown />
    </span>
  </div>
);

const CHANGE_TYPES = ["Theme", "Discounts", "Catalogs", "Checkout"];

function NewRolloutScreen({ onBack, onLaunch }) {
  const [name, setName] = useState("New rollout");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [hasEnd, setHasEnd] = useState(false);

  const [changes, setChanges] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const [allocation, setAllocation] = useState("All eligible visitors");

  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const availableChanges = CHANGE_TYPES.filter((c) => !changes.includes(c));
  const addChange = (c) => {
    setChanges((cs) => [...cs, c]);
    setMenuOpen(false);
  };
  const removeChange = (c) => setChanges((cs) => cs.filter((x) => x !== c));

  const toggleEnd = () => {
    setHasEnd((v) => !v);
    setEndDate("");
  };

  const saveRollout = async (launched = false) => {
    if (!name.trim()) {
      setError("Rollout name is required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await apiRequest("/rollouts", {
        method: "POST",
        body: {
          name,
          status: launched ? "Launched" : "Draft",
          startDate: startDate || undefined,
          endDate: hasEnd ? endDate || undefined : undefined,
          changes,
          trafficAllocation: allocation,
          notes,
        },
      });
      onLaunch?.();
      onBack();
    } catch (saveError) {
      setError(saveError.message || "Rollout could not be saved");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-[#303030]">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to rollouts"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m12 4-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <nav className="flex items-center gap-2 text-xs" aria-label="Breadcrumb">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 font-medium text-[#404040] hover:underline"
          >
            <RocketIcon className="h-3.5 w-3.5" />
            Rollouts
          </button>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-[#1a1a1a]">{name.trim() || "New rollout"}</span>
          <span className="rounded-md bg-cyan-200 px-1.5 py-0.5 text-[11px] font-medium text-cyan-900">
            Draft
          </span>
        </nav>
      </header>

      <main className="mx-auto max-w-275 px-4 pb-40 pt-4">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[760px_1fr]">
          {/* ---------------- Main column ---------------- */}
          <div>
            {/* Rollout name */}
            <Card className="p-4">
              {error && <p className="mb-3 text-xs text-red-600">{error}</p>}
              <label htmlFor="rollout-name" className="mb-1.5 block text-xs font-semibold">
                Rollout name
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="rollout-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                />
                <GrayPill onClick={() => saveRollout(true)} disabled={saving}>
                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 17V4M4 4h9l-2 3 2 3H4" />
                  </svg>
                  Launch
                </GrayPill>
              </div>
            </Card>

            {/* Scheduling */}
            <SectionTitle>Scheduling</SectionTitle>
            <Card className="p-4">
              <div className="grid grid-cols-[190px_1fr] gap-y-2">
                <span className="pt-2 text-xs font-semibold">Changes publish</span>
                <div className="flex items-center gap-3">
                  <DateInput value={startDate} onChange={setStartDate} placeholder="Start date" label="Start date" />
                  <GrayPill onClick={toggleEnd} aria-pressed={hasEnd}>
                    {hasEnd ? (
                      <>
                        <span aria-hidden="true">−</span> Remove end date
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true">+</span> Set end date
                      </>
                    )}
                  </GrayPill>
                </div>

                {hasEnd && (
                  <>
                    <span />
                    <DateInput value={endDate} onChange={setEndDate} placeholder="End date" label="End date" />
                  </>
                )}

                <span />
                <p className="text-xs text-[#303030]">
                  {hasEnd
                    ? "Changes are reverted after the end date."
                    : "Changes are permanently merged into the store."}
                </p>
              </div>
            </Card>

            {/* Changes */}
            <SectionTitle>Changes</SectionTitle>
            <Card className="relative overflow-hidden">
              {/* faint grid backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #f0f0f0 1px, transparent 1px), linear-gradient(to bottom, #f0f0f0 1px, transparent 1px)",
                  backgroundSize: "34px 34px",
                  WebkitMaskImage: "radial-gradient(ellipse at center, #000 0%, transparent 65%)",
                  maskImage: "radial-gradient(ellipse at center, #000 0%, transparent 65%)",
                }}
              />

              <div className="relative flex flex-col items-center px-4 py-6">
                {changes.length > 0 && (
                  <ul className="mb-4 w-full max-w-md space-y-1.5">
                    {changes.map((c) => (
                      <li
                        key={c}
                        className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
                      >
                        <span className="font-medium">{c}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${c}`}
                          onClick={() => removeChange(c)}
                          className="rounded-md px-1.5 text-sm hover:bg-gray-100"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {changes.length === 0 && (
                  <p className="text-xs text-[#404040]">Prepare changes for a launch or sales event</p>
                )}

                <div className="relative mt-3">
                  <GrayPill
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    disabled={availableChanges.length === 0}
                  >
                    Add changes
                  </GrayPill>

                  {menuOpen && availableChanges.length > 0 && (
                    <ul
                      role="menu"
                      className="absolute left-1/2 top-full z-10 mt-1 w-40 -translate-x-1/2 rounded-xl border border-gray-200 bg-white p-1 shadow-lg"
                    >
                      {availableChanges.map((c) => (
                        <li key={c} role="none">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => addChange(c)}
                            className="w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-gray-100"
                          >
                            {c}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </Card>

            {/* Audience */}
            <SectionTitle>Audience</SectionTitle>
            <Card className="p-4">
              <div className="grid items-center gap-6 md:grid-cols-[1fr_296px]">
                <div className="grid grid-cols-[176px_1fr] items-center gap-y-3 text-xs">
                  <span className="flex items-center gap-2 font-semibold">
                    Traffic split
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-label="Locked" role="img">
                      <rect x="4.5" y="9" width="11" height="8" rx="2" />
                      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
                    </svg>
                  </span>
                  <div>
                    <PillSelect value="None" onChange={() => {}} options={["None"]} label="Traffic split" disabled />
                  </div>

                  <span className="font-semibold">Traffic allocation</span>
                  <div>
                    <PillSelect
                      value={allocation}
                      onChange={setAllocation}
                      options={["All eligible visitors", "50% of eligible visitors", "10% of eligible visitors"]}
                      label="Traffic allocation"
                    />
                  </div>

                  <span className="font-semibold">Eligibility</span>
                  <div>
                    <span className="inline-block rounded-lg bg-gray-100 px-2.5 py-1.5 text-[#616161]">
                      0 markets
                    </span>
                  </div>
                </div>

                {/* Reached donut */}
                <div className="flex items-center justify-center gap-6 rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm">
                  <svg viewBox="0 0 64 64" className="h-16 w-16" role="img" aria-label="Reached: 0 visitors">
                    <circle cx="32" cy="32" r="27" fill="none" stroke="#13a9ee" strokeWidth="7" />
                  </svg>
                  <span className="flex items-center gap-2 text-xs text-[#404040]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#13a9ee]" aria-hidden="true" />
                    Reached
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* ---------------- Notes column ---------------- */}
          <aside className="pt-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold">Notes</h2>
              <button
                type="button"
                aria-label={editingNotes ? "Done editing notes" : "Edit notes"}
                onClick={() => setEditingNotes((e) => !e)}
                className="rounded-md p-1 text-[#404040] hover:bg-gray-100"
              >
                {editingNotes ? (
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="m4 10.5 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M4 16l1-4 9-9 3 3-9 9zM12 5l3 3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>

            {editingNotes ? (
              <textarea
                autoFocus
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                aria-label="Notes"
                placeholder="Add a note about this rollout"
                className="mt-2 w-full resize-none rounded-xl border border-gray-300 bg-white p-3 text-xs placeholder-[#616161] focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
              />
            ) : (
              <p className="mt-3 whitespace-pre-wrap text-xs text-[#303030]">{notes.trim() || "No notes"}</p>
            )}
          </aside>
        </div>
      </main>

      <SidekickBar />
    </div>
  );
}

/* =====================================================================
   Default export: one file, two screens
   ===================================================================== */

export default function Rollouts({ onCreate, onLearnMore, onLaunch }) {
  const [view, setView] = useState("list"); // "list" | "new"
  const [rollouts, setRollouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRollouts = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/rollouts");
      setRollouts(Array.isArray(result.rollouts) ? result.rollouts : []);
    } catch (loadError) {
      setError(loadError.message || "Could not load rollouts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view !== "list") return;
    let active = true;
    apiRequest("/rollouts")
      .then((result) => {
        if (active) setRollouts(Array.isArray(result.rollouts) ? result.rollouts : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load rollouts");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [view]);

  const deleteRollout = async (id) => {
    if (!window.confirm("Delete this rollout?")) return;
    try {
      await apiRequest(`/rollouts/${id}`, { method: "DELETE" });
      await loadRollouts();
    } catch (deleteError) {
      setError(deleteError.message || "Rollout could not be deleted");
    }
  };

  if (view === "new") {
    return (
      <NewRolloutScreen
        onBack={() => {
          setView("list");
          loadRollouts();
        }}
        onLaunch={onLaunch}
      />
    );
  }

  return (
    <RolloutsList
      onCreate={() => {
        setView("new");
        onCreate?.();
      }}
      onLearnMore={onLearnMore}
      rollouts={rollouts}
      loading={loading}
      error={error}
      onDelete={deleteRollout}
    />
  );
}