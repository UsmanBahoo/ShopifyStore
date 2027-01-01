import React, { useState } from "react";

/* ---------- helpers ---------- */
const Svg = ({ children, className = "h-4 w-4", sw = 1.6 }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const card =
  "rounded-2xl bg-white shadow-[0_1px_0_rgba(26,26,26,.07),0_0_0_1px_rgba(0,0,0,.05)]";

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative h-5 w-8 shrink-0 rounded-full border transition-colors ${
      checked ? "border-[#303030] bg-[#303030]" : "border-[#b5b5b5] bg-[#e3e3e3]"
    }`}
  >
    <span
      className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all ${
        checked ? "left-3.5 bg-white" : "left-0.5 bg-[#8a8a8a]"
      }`}
    />
  </button>
);

const Bullet = () => (
  <span className="h-1.75 w-1.75 shrink-0 rounded-full border border-[#8a8a8a]" />
);

const DashedCircle = () => (
  <svg className="h-4 w-4 shrink-0 text-[#4a4a4a]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.4 2.4">
    <circle cx="10" cy="10" r="7.5" />
  </svg>
);

const OutlineBtn = ({ children, className = "" }) => (
  <button
    className={`rounded-lg border border-neutral-300/70 bg-white px-3 py-1 text-[12.5px] font-medium text-[#303030] shadow-[0_1px_0_rgba(26,26,26,.07)] hover:bg-neutral-50 ${className}`}
  >
    {children}
  </button>
);

/* ---------- brand-ish icons ---------- */
const ChatGPTIcon = () => (
  <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#e3e3e3] bg-white">
    <Svg className="h-4 w-4" sw={1.4}>
      <path d="M10 3.2 14.5 5.8v5L10 13.4 5.5 10.8v-5L10 3.2Z" />
      <path d="M10 16.8 5.5 14.2v-5L10 6.6l4.5 2.6v5L10 16.8Z" opacity=".5" />
    </Svg>
  </span>
);

const CopilotIcon = () => (
  <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#e3e3e3] bg-white">
    <svg className="h-4 w-4" viewBox="0 0 20 20">
      <path d="M4 8a4 4 0 0 1 4-4h2l-1 5H5Z" fill="#3b82f6" />
      <path d="M10 4h2a4 4 0 0 1 3.8 5.2L14 15H9Z" fill="#a855f7" />
      <path d="M5 9h4l-1.5 7A4 4 0 0 1 4 12V9Z" fill="#22c55e" />
      <path d="M9 15h5a3 3 0 0 1-3 2H8Z" fill="#f97316" />
    </svg>
  </span>
);

const OtherIcon = () => (
  <span className="relative flex h-6 w-6 items-center justify-center rounded-lg bg-[#1a1a1a]">
    <svg className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M4 4l12 12M16 4 4 16M10 3v14M3 10h14" />
    </svg>
    <span className="absolute -right-1 -top-0.5 h-3 w-3 rounded-full bg-[#f6b8b8]/70" />
  </span>
);

const ShopIcon = () => (
  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5a31f4]">
    <svg className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M6 7.5C6 5.5 7.6 4.5 10 4.5s4 1 4 3M6 12.5c0 2 1.6 3 4 3s4-1 4-3-1.8-2.6-4-2.6" />
    </svg>
  </span>
);

const CatalogIcon = () => (
  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e3e3e3] bg-[#f7f7f7] text-[#4a4a4a]">
    <Svg className="h-4.5 w-4.5"><rect x="4" y="3.5" width="10" height="12" rx="2" /><path d="M7 7.5h4M7 10.5h2" /><circle cx="14.5" cy="14.5" r="2.5" fill="currentColor" stroke="none" /></Svg>
  </span>
);

const BulbIcon = () => (
  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-[#ffe98a] via-[#c8f5c0] to-[#b9e6ff]">
    <Svg className="h-4.5 w-4.5 text-[#303030]"><path d="M7.5 12.5c-1.5-1-2.2-2.3-2.2-3.8a4.7 4.7 0 0 1 9.4 0c0 1.5-.7 2.8-2.2 3.8V14h-5v-1.5ZM8 16.5h4M2.5 8.5h1M16.5 8.5h1M10 2v1" /></Svg>
  </span>
);

/* ---------- page ---------- */
export default function Agentic() {
  const [managed, setManaged] = useState(true);

  const channels = [
    { name: "ChatGPT", icon: <ChatGPTIcon /> },
    { name: "Microsoft Copilot", icon: <CopilotIcon /> },
    { name: "Other channels", icon: <OtherIcon />, info: true },
  ];

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030]">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-[#e3e3e3] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#2c9f7f] text-white">
            <Svg className="h-3.5 w-3.5" sw={1.8}><rect x="4" y="5.5" width="12" height="9" rx="2.5" /><path d="M8 9.5h.01M12 9.5h.01M10 3v2.5" /></Svg>
          </span>
          <h1 className="text-[17px] font-semibold">Agentic</h1>
        </div>
        <button aria-label="More" className="text-neutral-400 hover:text-neutral-600">
          <Svg sw={2.6}><path d="M4.5 10h.01M10 10h.01M15.5 10h.01" /></Svg>
        </button>
      </header>

      <main className="mx-auto flex max-w-241.5 flex-col gap-4 px-4 pb-10 pt-4 lg:flex-row">
        {/* ---------- Left column ---------- */}
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex items-center gap-2 px-2 text-[13px]">
            <Bullet />
            <span>Agentic Storefronts aren't available yet</span>
          </div>

          <h2 className="mb-9 max-w-120 px-2 text-[26px] font-semibold leading-8 tracking-tight">
            Agentic Storefronts aren’t live — but your products may still be surfacing in AI agents.
          </h2>

          <section className={`${card} p-4`}>
            <h3 className="mb-4 mt-1 text-[13px] font-semibold">Get ready for Agentic Storefronts</h3>

            {/* Task 1 */}
            <div className="relative mb-2 flex items-center gap-3 overflow-hidden rounded-xl border border-[#ebebeb] bg-[#f7f7f7] px-4 py-3.5 bg-[linear-gradient(#efefef_1px,transparent_1px),linear-gradient(90deg,#efefef_1px,transparent_1px)] bg-size-[24px_24px]">
              <DashedCircle />
              <div className="flex-1 text-[13px] leading-5">
                <div className="font-medium">Add your first product</div>
                <div className="text-[#616161]">AI agents need products in your store to recommend</div>
              </div>
              <OutlineBtn className="py-1.5!">Add product</OutlineBtn>
            </div>

            {/* Task 2 */}
            <div className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-[#ebebeb] bg-[#f7f7f7] px-4 py-3.5">
              <DashedCircle />
              <div className="flex-1 text-[13px] leading-5">
                <div className="font-medium">Update policies</div>
                <div className="text-[#616161]">Update your policies so AI agents can read them</div>
              </div>
              {/* mock url pill with Review button */}
              <div className="absolute inset-y-0 right-0 flex w-40 items-center overflow-hidden rounded-l-2xl border-l border-[#e3e3e3] bg-white/70 pl-3 mask-[linear-gradient(90deg,transparent,#000_18%)]">
                <div className="flex items-center gap-1 whitespace-nowrap font-mono text-[11px] text-[#616161]">
                  <span className="w-14.5 overflow-hidden">/pages/ret</span>
                  <OutlineBtn className="py-1! text-[12.5px]! font-sans">Review</OutlineBtn>
                  <span>y-a</span>
                </div>
              </div>
            </div>
          </section>

          <p className="mt-5 text-center text-[12.5px] text-[#4a4a4a]">
            By selling on these sales channels, you agree to Agentic Storefronts{" "}
            <a href="#" className="underline">Supplemental Terms</a>
          </p>
          <p className="mt-5 text-center text-[12.5px]">
            <a href="#" className="hover:underline">Learn more about Agentic Storefronts</a>
          </p>
        </div>

        {/* ---------- Right column ---------- */}
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-78">
          {/* Manage card */}
          <section className={card}>
            <div className="flex items-center justify-between px-4 pb-3 pt-3.5">
              <span className="text-[12.5px] font-semibold">Allow Shopify to manage for me</span>
              <Toggle checked={managed} onChange={setManaged} />
            </div>

            <ul className="border-t border-[#ebebeb] py-1.5">
              {channels.map((c) => (
                <li key={c.name} className="flex items-center gap-2 px-4 py-1.75 text-[12.5px]">
                  <Bullet />
                  {c.icon}
                  <span>{c.name}</span>
                  {c.info && <Svg className="h-3.5 w-3.5"><circle cx="10" cy="10" r="7" /><path d="M10 9v4.5M10 6.6h.01" /></Svg>}
                </li>
              ))}
            </ul>

            <div className="border-t border-[#ebebeb] py-1.5">
              <div className="flex items-center gap-2 px-4 py-1.75 text-[12.5px]">
                <Bullet />
                <ShopIcon />
                <span>Shop</span>
              </div>
            </div>
          </section>

          {/* Sources card */}
          <section className={card}>
            <div className="px-4 pb-3 pt-3.5">
              <h3 className="text-[12.5px] font-semibold">Sources</h3>
              <p className="mt-0.5 text-[12px] text-[#616161]">Used by AI agents to recommend your products</p>

              <div className="mt-3 flex items-center gap-2.5">
                <CatalogIcon />
                <div className="text-[12.5px] leading-4">
                  <div className="font-medium">Shopify Catalog</div>
                  <div className="text-[#616161]">0 products in Catalog</div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BulbIcon />
                  <span className="text-[12.5px] font-medium">Knowledge Base</span>
                </div>
                <OutlineBtn className="flex items-center gap-1.5">
                  <Svg className="h-3.5 w-3.5"><path d="M10 3.5v9M6.5 9.5 10 13l3.5-3.5M4 16h12" /></Svg>
                  Install
                </OutlineBtn>
              </div>
            </div>

            <a href="#" className="flex items-center justify-between gap-3 border-t border-[#ebebeb] px-4 py-3 text-[11.5px] leading-3.25 text-[#4a4a4a] hover:bg-neutral-50">
              <span className="max-w-57.5">
                Review how your product data is sent to Shopify Catalog for Agentic Storefronts.
              </span>
              <Svg className="h-3.5 w-3.5 shrink-0"><path d="M6 14 14 6M7.5 6H14v6.5" /></Svg>
            </a>
          </section>
        </aside>
      </main>
    </div>
  );
}
