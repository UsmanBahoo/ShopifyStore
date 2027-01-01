const Icon = ({ d, className = "h-4 w-4" }) => (
  <svg className={`shrink-0 ${className}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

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

export default function Autopilot() {
  return (
    <div className="min-h-screen bg-white p-4 font-sans text-[#303030]">
      <header className="flex items-center gap-3">
        <Icon d={GAUGE} />
        <h1 className="text-sm font-semibold">Campaign Autopilot</h1>
      </header>

      <main className="mx-auto mt-7 max-w-[966px]">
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
              <p className="mb-2 ml-[54px] mt-5 text-sm text-[#616161]">Today</p>

              <ul>
                {ACTIVITY.map((text, i) => {
                  const current = i === ACTIVITY.length - 1;
                  return (
                    <li key={text} className="relative flex h-9 items-center gap-2 pl-[54px] text-sm">
                      {!current && <span className="absolute left-6 top-1/2 h-9 w-[3px] bg-gray-200" />}
                      <span className="absolute left-[21px] h-2 w-2 rounded-full bg-[#4a4a4a]" />
                      {current && <span className="h-4 w-4 animate-pulse rounded-full border-4 border-[#c5f5b0] bg-[#45b800]" />}
                      {text}
                      <time className="ml-auto text-[#616161]">6:38 AM</time>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <aside className="w-full lg:w-[280px]">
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
