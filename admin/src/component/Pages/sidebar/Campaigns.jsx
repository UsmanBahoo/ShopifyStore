import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpDown,
  Calendar,
  ChevronLeft,
  ChevronsUpDown,
  Folder,
  Info,
  Mic,
  MousePointerClick,
  PanelRight,
  Plus,
  PlusCircle,
  QrCode,
  SlidersHorizontal,
} from "lucide-react";
import { apiRequest } from "../../../lib/api";

/* ---------- Illustration: folder with chart ---------- */
const FolderIllustration = () => (
  <svg viewBox="0 0 160 140" className="h-35 w-40" fill="none">
    {/* papers behind folder */}
    <rect x="48" y="6" width="84" height="44" rx="5" fill="#fff" stroke="#e5e7eb" />
    <rect x="62" y="14" width="56" height="9" rx="4.5" fill="#f1f2f4" stroke="#e5e7eb" />
    <rect x="64" y="17.5" width="30" height="2.5" rx="1.25" fill="#d5d8dc" />
    <circle cx="116" cy="18.5" r="3.4" stroke="#333" strokeWidth="1.4" />
    <path d="m118.6 21 3 3" stroke="#333" strokeWidth="1.4" strokeLinecap="round" />

    <rect x="38" y="14" width="28" height="30" rx="4" fill="#fff" stroke="#e5e7eb" />
    {/* QR glyph */}
    <g stroke="#2b2b2b" strokeWidth="1.3" fill="none">
      <rect x="43" y="19" width="7" height="7" rx="1" />
      <rect x="54" y="19" width="7" height="7" rx="1" />
      <rect x="43" y="30" width="7" height="7" rx="1" />
    </g>
    <g fill="#2b2b2b">
      <rect x="45" y="21" width="3" height="3" />
      <rect x="56" y="21" width="3" height="3" />
      <rect x="45" y="32" width="3" height="3" />
      <rect x="54" y="31" width="2" height="2" />
      <rect x="58" y="31" width="2" height="2" />
      <rect x="56" y="34" width="2" height="2" />
      <rect x="59" y="35" width="2" height="2" />
    </g>

    {/* folder back flap */}
    <path d="M0 48c0-3 2-5 5-5l14 2 8 90-23-4c-2 0-4-2-4-4z" fill="#1d5fd8" />
    {/* folder front */}
    <path d="M12 52c0-3 2-5 5-5h36c3 0 4 1 6 3h80c3 0 5 2 5 5v76c0 3-2 4-5 4H20c-4 0-8-3-8-7z" fill="#3b82f6" />
    <rect x="12" y="56" width="136" height="2" fill="#5b9aff" opacity=".35" />

    {/* donut chart */}
    <circle cx="44" cy="97" r="17" stroke="#1d3fb3" strokeWidth="6" />
    <path d="M44 80a17 17 0 0 1 17 17" stroke="#f5b400" strokeWidth="6" strokeLinecap="butt" />

    {/* legend rows */}
    <g>
      <circle cx="83" cy="84" r="2.5" fill="#f5b400" />
      <rect x="92" y="82.5" width="22" height="3" rx="1.5" fill="#1d3fb3" />
      <circle cx="83" cy="94" r="2.5" fill="#f5b400" />
      <rect x="92" y="92.5" width="26" height="3" rx="1.5" fill="#1d3fb3" />
      <circle cx="83" cy="104" r="2.5" fill="#fff" />
      <rect x="92" y="102.5" width="20" height="3" rx="1.5" fill="#1d3fb3" />
      <circle cx="83" cy="114" r="2.5" fill="#1d3fb3" />
      <rect x="92" y="112.5" width="14" height="3" rx="1.5" fill="#1d3fb3" />
    </g>
  </svg>
);

/* ---------- Floating Sidekick bar ---------- */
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
          className="min-w-0 flex-1 bg-transparent text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none"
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

/* ---------- Create campaign button (spinner for 5s on click) ---------- */
function CreateCampaignButton({ onDone }) {
  const [loading, setLoading] = useState(false);
  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const count = await apiRequest("/growth/campaigns");
      const campaign = await apiRequest("/growth/campaigns", {
        method: "POST",
        body: {
          name: `Campaign ${(count.campaigns?.length || 0) + 1}`,
          status: "Draft",
        },
      });
      onDone?.(campaign);
    } catch (error) {
      window.alert(error.message || "Campaign create nahi ho saki");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-busy={loading}
      className={`relative rounded-full px-3 py-2 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 ${
        loading
          ? "cursor-default bg-gray-200 text-transparent"
          : "bg-[#1a1a1a] text-white shadow-[inset_0_-1px_0_rgba(255,255,255,0.15)] hover:bg-black"
      }`}
    >
      {/* text stays in layout so the button keeps its width while loading */}
      Create campaign
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span
            role="status"
            aria-label="Creating campaign"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-400/50 border-t-gray-600"
          />
        </span>
      )}
    </button>
  );
}

/* ---------- Page: Create campaign (draft) ---------- */
const Dotted = ({ children }) => (
  <span className="underline decoration-gray-400 decoration-dotted underline-offset-[5px]">{children}</span>
);

const NoData = () => (
  <p className="text-[13px] text-gray-400">No data for this date range</p>
);

const MetricCard = ({ title }) => (
  <div className="flex h-19.25 flex-col items-center rounded-[18px] border border-gray-100 bg-white px-4 pt-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
    <h3 className="self-start text-[13px] font-semibold text-gray-600">
      <Dotted>{title}</Dotted>
    </h3>
    <div className="mt-0.5">
      <NoData />
    </div>
  </div>
);

const ChartCard = ({ title, className = "" }) => (
  <div
    className={`flex h-64 flex-col rounded-[20px] border border-gray-100 bg-white px-4 pt-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] ${className}`}
  >
    <h3 className="text-[13px] font-semibold text-gray-600">
      <Dotted>{title}</Dotted>
    </h3>
    <div className="flex flex-1 items-center justify-center pb-6">
      <NoData />
    </div>
  </div>
);

const SideSection = ({ title, children }) => (
  <section className="mt-6.5">
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[15px] font-medium">{title}</h2>
      <button type="button" aria-label={`Add to ${title}`} className="text-gray-700 hover:text-gray-900">
        <PlusCircle className="h-4 w-4" strokeWidth={1.7} />
      </button>
    </div>
    {children}
  </section>
);

const SideCard = ({ children, className = "" }) => (
  <div className={`rounded-[18px] border border-gray-100 bg-white p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] ${className}`}>
    {children}
  </div>
);

const BarsIcon = () => (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M3 13V9M6.5 13V4M10 13V7M13 13V10" />
  </svg>
);

/* ---------- Floating "Unsaved changes" bar ----------
   Rendered in a portal on <body> with inline fixed positioning, so it still shows
   even if a parent (app shell, layout) has transform / overflow that would clip
   or offset a normal `fixed` element. */
function UnsavedBar({ onDiscard, onSave }) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      style={{
        position: "fixed",
        top: 60,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2147483000,
      }}
    >
      <div
        role="status"
        className="flex h-9 items-center rounded-full bg-[#141414] pl-3 pr-1 shadow-[0_10px_32px_rgba(0,0,0,0.28)] ring-2 ring-black"
      >
        <span className="whitespace-nowrap pr-5 text-[13px] font-medium text-white">Unsaved changes</span>
        <button
          type="button"
          onClick={onDiscard}
          className="h-7 rounded-full bg-[#303030] px-3 text-[13px] font-semibold text-white transition hover:bg-[#3d3d3d] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={onSave}
          className="ml-px h-7 rounded-full bg-white px-3.5 text-[13px] font-semibold text-gray-900 transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
        >
          Save
        </button>
      </div>
    </div>,
    document.body
  );
}

function NewCampaign({ onBack, campaign }) {
  const [name, setName] = useState(campaign?.name || "Campaign");
  const [saving, setSaving] = useState(false);

  const saveCampaign = async () => {
    if (!name.trim()) {
      window.alert("Campaign name required hai");
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/growth/campaigns/${campaign._id}`, {
        method: "PATCH",
        body: { name: name.trim(), status: "Draft" },
      });
      onBack();
    } catch (error) {
      window.alert(error.message || "Campaign save nahi ho saki");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white pb-28 font-sans text-gray-900 antialiased">
      <UnsavedBar onDiscard={onBack} onSave={saveCampaign} />

      {/* top bar */}
      <header className="flex items-center gap-2 px-4 pt-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to campaigns"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <div className="flex items-center gap-2 pl-1 text-[13px]">
          <Folder className="h-4 w-4 text-gray-700" strokeWidth={1.8} />
          <span className="text-gray-700">Campaigns</span>
          <span className="text-gray-400">/</span>
          <span className="font-medium">Create campaign</span>
          <span className="rounded-md bg-sky-200 px-1.5 py-0.5 text-[11px] font-medium text-sky-800">Draft</span>
          <button type="button" aria-label="Info" className="ml-1 text-gray-900">
            <Info className="h-4.25 w-4.25" strokeWidth={1.8} />
          </button>
        </div>
      </header>

      <div className="mt-3 flex">
        {/* main column */}
        <div className="min-w-0 flex-1 px-4">
          {/* filters row */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled
              className="flex h-7 items-center gap-1.5 rounded-full bg-gray-100 px-2.5 text-[12px] font-medium text-gray-400"
            >
              <Calendar className="h-3.5 w-3.5" strokeWidth={1.8} />
              Year to date
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled
                className="flex h-7 items-center gap-1.5 rounded-full bg-gray-100 px-2.5 text-[12px] font-medium text-gray-400"
              >
                <BarsIcon />
                Last non-direct click
                <ChevronsUpDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Report settings"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 text-gray-900 hover:bg-gray-300"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* metrics */}
          <div className="mt-3.5 grid grid-cols-1 gap-3.75 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Sessions" />
            <MetricCard title="Total sales" />
            <MetricCard title="Orders" />
            <MetricCard title="Average order value" />
          </div>

          {/* charts */}
          <div className="mt-14.5 grid grid-cols-1 gap-3.75 lg:grid-cols-2">
            <ChartCard title="Sessions by channel" />
            <ChartCard title="Total sales by channel" />
            <ChartCard title="Sessions by UTM parameters" />
            <ChartCard title="Total sales by UTM parameters" />
            <ChartCard title="Orders from new vs. returning customers" />
            <ChartCard title="Total sales by order" />
            <ChartCard title="Items sold by product" />
            <ChartCard title="Sessions by device" />
            <ChartCard title="Sessions by location" className="lg:col-span-2" />
          </div>
        </div>

        {/* right sidebar */}
        <aside className="hidden w-84 shrink-0 border-l border-gray-100 px-4 pb-8 pt-2 lg:block">
          <SideCard className="p-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Campaign name"
              aria-label="Campaign name"
              className="h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[13px] shadow-[0_1px_0_rgba(0,0,0,0.04)] placeholder:text-gray-800 focus:border-gray-900 focus:outline-none"
            />
            <p className="mt-4 text-[12px] font-semibold leading-4">ID</p>
            <p className="mt-1 text-[13px]">b3b122</p>
          </SideCard>

          <SideSection title="Shareable links">
            <SideCard>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-left hover:bg-gray-50"
              >
                <QrCode className="h-5.5 w-5.5 shrink-0" strokeWidth={1.8} />
                <span className="min-w-0 flex-1 text-[13px] leading-5">
                  <span className="block truncate">/s/b3b122</span>
                  <span className="block truncate">/?utm_campaign=b3b122&amp;utm_source=…</span>
                </span>
              </button>
            </SideCard>
          </SideSection>

          <SideSection title="Auto-match rules">
            <SideCard className="py-4.5">
              <p className="text-[12.5px] text-gray-800">Create rules to automatically assign traffic</p>
            </SideCard>
          </SideSection>

          <SideSection title="Campaign activities">
            <SideCard className="py-4.5">
              <p className="text-[12.5px] text-gray-800">Manually assign existing marketing traffic</p>
            </SideCard>
          </SideSection>
        </aside>
      </div>

      <SidekickBar />
    </div>
  );
}

/* ---------- Page ---------- */
export default function Campaigns() {
  const [view, setView] = useState("list");
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest("/growth/campaigns")
      .then((data) => active && setCampaigns(data.campaigns || []))
      .catch((error) => {
        if (active) window.alert(error.message || "Campaigns load nahi ho sake");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [view]);

  if (view === "new") {
    return (
      <NewCampaign
        campaign={selectedCampaign}
        onBack={() => setView("list")}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-white font-sans text-gray-900 antialiased">
      {/* top bar */}
      <header className="flex items-center justify-between px-4 pt-2">
        <div className="flex items-center gap-2.5 py-1.5">
          <Folder className="h-4.25 w-4.25" strokeWidth={1.8} />
          <h1 className="text-[13px] font-medium">Campaigns</h1>
        </div>
        <CreateCampaignButton onDone={(campaign) => {
          setSelectedCampaign(campaign);
          setView("new");
        }} />
      </header>

      <main className="px-4">
        {/* unassigned activity chip */}
        <button
          type="button"
          className="mt-2 flex h-7 items-center gap-1.5 rounded-full bg-gray-200/80 px-2.5 text-[12px] font-medium text-gray-900 hover:bg-gray-200"
        >
          <MousePointerClick className="h-3.5 w-3.5" strokeWidth={1.8} />
          1 unassigned activity
        </button>

        {/* card */}
        <section className="mt-3.5 overflow-hidden rounded-[20px] border border-gray-200 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          {/* tab bar */}
          <div className="flex h-11.25 items-center justify-between border-b border-gray-200 px-3">
            <button
              type="button"
              disabled
              className="rounded-full bg-gray-100 px-3 py-1 text-[11px] font-medium text-gray-400"
            >
              All
            </button>
            <button
              type="button"
              aria-label="Sort"
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            >
              <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>

          {/* campaign state */}
          {loading ? (
            <div className="flex h-49.75 items-center justify-center text-sm text-gray-500">Loading campaigns...</div>
          ) : campaigns.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {campaigns.map((campaign) => (
                <button
                  type="button"
                  key={campaign._id}
                  onClick={() => {
                    setSelectedCampaign(campaign);
                    setView("new");
                  }}
                  className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-gray-50"
                >
                  <span className="text-[13px] font-medium">{campaign.name}</span>
                  <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] text-gray-600">
                    {campaign.status}
                  </span>
                </button>
              ))}
            </div>
          ) : (
          <div className="flex h-49.75 items-center">
            <div className="mx-auto flex w-full max-w-254 items-center justify-between px-6">
              <div>
                <h2 className="text-[15px] font-medium">Centralize your campaign tracking</h2>
                <p className="mt-2 max-w-131.25 text-[12px] leading-4.5 text-gray-900">
                  Create campaigns to evaluate how marketing initiatives drive business goals. Capture
                  online and offline touchpoints, add campaign activities from multiple marketing
                  channels, and monitor results.
                </p>
                <div className="mt-3.5 flex items-center gap-3">
                  <CreateCampaignButton onDone={(campaign) => {
                    setSelectedCampaign(campaign);
                    setView("new");
                  }} />
                  <button
                    type="button"
                    className="rounded-full bg-gray-200/80 px-3 py-2 text-[12px] font-medium text-gray-900 hover:bg-gray-200"
                  >
                    Learn more
                  </button>
                </div>
              </div>
              <div className="hidden shrink-0 sm:block">
                <FolderIllustration />
              </div>
            </div>
          </div>
          )}
        </section>
      </main>

      <SidekickBar />
    </div>
  );
}