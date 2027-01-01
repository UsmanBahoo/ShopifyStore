import { useState } from "react";

/* =========================================================
   DATA (JSON) — sab content yahin se aata hai
   ========================================================= */
const CONFIG = {
  admin: {
    title: "Online Store",
    previewLabel: "Preview store",
    iconUrl: "https://cdn.shopify.com/s/files/applications/650f1a14fa979ec5c74d063e968411d4_512x512.png?v=1688746271",
  },
  store: {
    announcement: "Welcome to our store",
    brand: "Google Pixel",
    nav: [
      { label: "Home", href: "#", active: true },
      { label: "Catalog", href: "#" },
      { label: "Contact", href: "#" },
    ],
    currency: "USD",
    hero: {
      heading: "Browse our latest products",
      button: { label: "Shop all", href: "#" },
    },
    footer: {
      domain: "google-pixel-7d0mrfuw.myshopify.com",
      theme: "Horizon",
      added: "Added: Sep 18 at 3:53 am",
      editLabel: "Edit theme",
    },
  },
};

const THEMES = {
  draftTitle: "Draft themes",
  drafts: [
    { name: "debut-vintage-theme", added: "Added: Sep 18 at 3:53 am", style: "light" },
    { name: "test-data", added: "Added: Sep 18 at 3:53 am", style: "dark" },
  ],
  discoverTitle: "Discover themes",
  ai: {
    title: "Design your store in seconds",
    text: "Describe your business to create unique themes with personalized content",
    placeholder: "e.g. modern handmade jewelry",
    button: "Generate themes",
  },
  gallery: [
    { name: "Horizon", by: "Shopify", hero: "#3b4a5a", heroText: "New arrivals", serif: false, cols: 4, tiles: ["#c9b8b0", "#2b2b2b", "#c9cfa8", "#2f4a7a", "#9aa39a", "#b6c94a", "#6b4a3a", "#5d6b3a"] },
    { name: "Tinker", by: "Shopify", hero: "#8a6a52", heroText: "Our Newest Arrivals", serif: true, cols: 4, tiles: ["#e9a23b", "#d9c38a", "#2b2b2b", "#4f5d3a", "#7a6a2a", "#d8dfe0", "#2b2b2b", "#cfc7bb"] },
    { name: "Dwell", by: "Shopify", hero: "#b59a86", heroText: "The Winter Collection", serif: true, cols: 5, tiles: ["#e8e2d8", "#d8cfc0", "#4a3328", "#e4dccd", "#cbbfae"] },
    { name: "Savor", by: "Shopify", hero: "#b3202a", heroText: "SAVOR EVERY. LAST. BITE.", serif: false, cols: 3, tiles: ["#c4272f", "#e3b94a", "#f1ede6", "#a31f26", "#3a1a18", "#c4272f"] },
    { name: "Atelier", by: "Shopify", hero: "#7a5a3a", heroText: "The Elements of Style", serif: true, cols: 2, tiles: ["#e9e2d6", "#f3efe8", "#2f2f2f", "#d9cdbb"] },
  ],
  explore: {
    title: "Explore more themes",
    text: "Browse professionally designed free and paid themes",
    button: "Visit Theme Store",
  },
};

const FOOTER = {
  learn: { text: "Learn more about", linkLabel: "themes", href: "#" },
  sidekick: { placeholder: "Work with Sidekick" },
};

/* =========================================================
   Shared class names
   ========================================================= */
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500";
const pill = `rounded-full bg-black/[.06] dark:bg-white/10 px-3.5 py-1.5 text-[13px] font-medium hover:bg-black/10 dark:hover:bg-white/20 ${focusRing}`;
const card = "rounded-[22px] border border-[color:var(--line)] bg-[color:var(--bg)]";

/* =========================================================
   Icons
   ========================================================= */
const Svg = ({ size = 18, children, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);

const Icon = {
  Dots: () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <circle cx="4" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="16" cy="10" r="1.6" />
    </svg>
  ),
  Chevron: () => (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  ),
  Search: () => (<Svg><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></Svg>),
  User: () => (<Svg><circle cx="12" cy="8" r="3.8" /><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4" /></Svg>),
  Bag: () => (<Svg><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></Svg>),
  Plus: () => (<Svg size={16}><path d="M12 5v14M5 12h14" /></Svg>),
  Mic: () => (<Svg size={16}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></Svg>),
  Panel: () => (<Svg size={16}><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M14.5 4v16" /></Svg>),
  Logo: () => (
    <svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true">
      <path d="M2 3c3-3 8-2 9 1 1 3-1 5-3 8l-2 4-4-9c-1-2-1-3 0-4Z" fill="#5e8e3e" />
    </svg>
  ),
  Sparkle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c5cf0" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z" />
      <path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z" />
    </svg>
  ),
  Avatar: () => (
    <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#5b2fc9" />
      <path d="M6 14c1-6 6-9 10-9s9 3 10 9c-4-3-16-3-20 0z" fill="#2a1470" />
      <circle cx="16" cy="18" r="8" fill="#f1d9c4" />
      <g fill="none" stroke="#2a1470" strokeWidth="1.6">
        <circle cx="12.5" cy="17.5" r="2.6" /><circle cx="19.5" cy="17.5" r="2.6" /><path d="M15.1 17.5h1.8" />
      </g>
    </svg>
  ),
};

/* =========================================================
   Hero illustration (inline SVG)
   ========================================================= */
function HeroArt() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 966 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a47a68" /><stop offset=".55" stopColor="#c2917a" /><stop offset="1" stopColor="#b4715c" />
        </linearGradient>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b7d7a" /><stop offset="1" stopColor="#1e4a4d" />
        </linearGradient>
      </defs>
      <rect width="966" height="460" fill="url(#sky)" />
      <circle cx="428" cy="20" r="48" fill="#b79482" opacity=".7" />
      <circle cx="428" cy="20" r="34" fill="#d6c3bb" />
      <path d="M560 90c60-8 80-70 150-80 50 10 70 50 110 70 60 10 100-20 146-30v90H560z" fill="#b9988b" opacity=".75" />
      <path d="M0 120c60-10 100 20 150 10 60-12 90 30 150 28 80-2 190 20 270 18 40 0 80 6 140 4v-30c-100 0-160-6-260-8-120-3-150-30-250-30C140 112 60 98 0 120z" fill="#c4a193" opacity=".75" />
      <path d="M0 80l90-12 20 40 10 90c10 40 60 40 110 60 40 15 90 20 130 50H0z" fill="#5f6469" />
      <path d="M0 98c40 8 70 4 95-14l22-18 50 70c10 60 90 70 160 120H0z" fill="#707479" />
      <path d="M120 38c30-30 60 20 70 70 12 50 100 70 130 120 20 40 90 70 140 70H210c-40-30-90-40-90-100z" fill="#7a7d80" opacity=".9" />
      <path d="M740 232c40-60 100-120 150-120 40 0 76 70 76 70v70H740z" fill="#7d8084" />
      <path d="M520 232c60-60 120-110 190-100 60 10 80 50 100 100z" fill="#868a8d" />
      <path d="M500 232c70-30 150-30 220-10v20H500z" fill="#6e7a7a" opacity=".5" />
      <path d="M0 232h966v228H0z" fill="url(#lake)" />
      <g fill="#0f4a36">
        <path d="M10 232l14-52 12 22 8-40 12 42 10-24 14 52z" />
        <path d="M60 232l10-30 10-20 10 30 10-24 10 44z" />
        <path d="M200 232l8-26 10-30 10 36 8-18 10 38z" />
        <path d="M300 232l6-28 10-18 8 30 8-16 8 32z" />
        <path d="M730 232l10-30 12 6 8-24 12 34 10-20 12 34z" />
        <path d="M860 232l12-34 12 14 10-46 14 40 12-28 14 54z" />
        <path d="M900 232l8-30 10-30 12 40 10-24 12 44z" />
      </g>
      <g fill="#b3523f">
        <path d="M450 40c10-6 24-8 36-2-10 2-18 6-24 12z" />
        <path d="M505 78c8-4 20-6 30 0-8 2-14 4-20 8z" />
        <path d="M395 110c6-6 20-10 30-6-8 2-14 6-18 12z" />
        <path d="M335 20c6-3 14-4 22 0-6 1-10 3-14 7z" />
      </g>
      <path d="M150 360c60 6 140 8 200 0 20-4 40-12 52-28l-20-16c-90 14-170 20-232 20z" fill="#3a2a22" />
      <g>
        <path d="M610 460c-20-60-5-110 40-135 40-5 80 20 100 60 10 30 20 55 30 75z" fill="#0f4a3b" />
        <circle cx="656" cy="305" r="30" fill="#8a3a2a" />
        <path d="M650 285c-20-10-40 10-34 40 30-10 54-14 70-6 0-20-14-36-36-34z" fill="#6d2c22" />
        <path d="M700 330c40 30 70 70 66 130h-24c-4-50-24-80-52-100z" fill="#6d2c22" />
        <path d="M770 460c-12-70 0-120 60-140 70-15 120 30 130 90l6 50z" fill="#8d2f26" />
        <path d="M790 338c10-8 40-10 60 0l-12 18c-14 6-36 4-48-2z" fill="#d9c8bb" />
        <circle cx="825" cy="300" r="34" fill="#2b1a17" />
        <path d="M800 300c0-34 40-50 66-34 14 10 12 34 2 46-14 8-40 8-68-12z" fill="#241714" />
        <path d="M800 410c8 10 30 14 50 6" stroke="#e6d4c6" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />
      </g>
    </svg>
  );
}

/* =========================================================
   Components
   ========================================================= */
function TopBar() {
  const { admin } = CONFIG;
  return (
    <header className="flex h-12.5 items-center justify-between border-b border-(--line) px-4">
      <div className="flex items-center gap-2 text-[13px] font-semibold">
        <img
          src={admin.iconUrl}
          alt=""
          className="h-5 w-5 rounded object-contain"
        />
        <span>{admin.title}</span>
      </div>
      <div className="flex items-center gap-2">
        <button className={`rounded-full border border-(--line) bg-(--chip) px-3.5 py-1.5 text-[13px] font-medium shadow-sm hover:bg-black/5 ${focusRing}`}>
          {admin.previewLabel}
        </button>
        <button aria-label="More" className={`grid h-8 w-8 place-items-center rounded-full border border-(--line) bg-(--chip) shadow-sm hover:bg-black/5 ${focusRing}`}>
          <Icon.Dots />
        </button>
      </div>
    </header>
  );
}

const IconButton = ({ label, children }) => (
  <button aria-label={label} className={`grid h-8 w-8 place-items-center rounded-full hover:bg-black/5 ${focusRing}`}>
    {children}
  </button>
);

function StoreCard() {
  const { store } = CONFIG;
  return (
    <section className="mx-auto max-w-242.5 overflow-hidden rounded-[28px] border border-(--line) bg-(--bg) shadow-[0_6px_18px_rgba(0,0,0,.12)]">
      <div className="border-b border-(--line) py-2.75 text-center text-[11px] font-medium">
        {store.announcement}
      </div>

      <nav className="flex items-center justify-between gap-4 border-b border-(--line) px-8 py-4.5">
        <div className="flex items-center gap-4 sm:gap-5">
          <a href="#" className="text-[15px] font-bold tracking-tight">{store.brand}</a>
          <div className="hidden items-center gap-4 sm:flex">
            {store.nav.map((n) => (
              <a
                key={n.label}
                href={n.href}
                className={`text-[13px] hover:text-(--fg) ${n.active ? "font-medium text-(--fg)" : "text-(--muted)"}`}
              >
                {n.label}
              </a>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="mr-2 flex items-center gap-1 text-[13px] font-medium">
            {store.currency}
            <Icon.Chevron />
          </button>
          <IconButton label="Search"><Icon.Search /></IconButton>
          <IconButton label="Account"><Icon.User /></IconButton>
          <IconButton label="Cart"><Icon.Bag /></IconButton>
        </div>
      </nav>

      <div className="relative h-115 overflow-hidden text-white">
        <HeroArt />
        <div className="absolute inset-0 bg-linear-to-b from-black/10 via-black/10 to-black/55" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black/45 to-transparent" />

        <div className="absolute inset-x-0 top-54 flex flex-col items-center px-4 text-center">
          <h1 className="text-[28px] font-bold tracking-tight text-white/85 sm:text-[38px]">{store.hero.heading}</h1>
          <a
            href={store.hero.button.href}
            className="mt-9 rounded-xl border border-white/45 bg-white/10 px-5 py-3.25 text-[12px] font-medium text-white/80 backdrop-blur-[2px] hover:bg-white/20 focus-visible:outline focus-visible:outline-white"
          >
            {store.hero.button.label}
          </a>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-6 pb-5">
          <div className="min-w-0">
            <p className="truncate text-[17px] font-semibold sm:text-[22px]">{store.footer.domain}</p>
            <p className="mt-0.5 text-[12px] text-white/75">{store.footer.theme} · {store.footer.added}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button className={`rounded-full bg-white px-3 py-1.75 text-[12px] font-semibold text-neutral-900 shadow hover:bg-neutral-100 ${focusRing}`}>
              {store.footer.editLabel}
            </button>
            <button aria-label="More theme actions" className="grid h-7 w-7 place-items-center rounded-md text-white hover:bg-white/15">
              <Icon.Dots />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function MiniThumb({ style }) {
  if (style === "dark") {
    return (
      <div className="h-full w-full bg-neutral-200">
        <div className="h-2 bg-black" />
        <div className="mx-3 mt-5 h-5 rounded bg-white" />
        <div className="mt-6 grid grid-cols-3 gap-px">
          <i className="h-7 bg-neutral-600" /><i className="h-7 bg-neutral-600" /><i className="h-7 bg-neutral-600" />
        </div>
      </div>
    );
  }
  return (
    <div className="h-full w-full bg-neutral-100">
      <div className="mt-1.5 h-12 bg-neutral-400" />
      <div className="mx-auto mt-3 h-4 w-10 bg-neutral-200" />
    </div>
  );
}

function DraftRow({ theme, first }) {
  return (
    <div className={`flex items-center gap-4 py-3 ${first ? "" : "border-t border-(--line)"}`}>
      <div className="h-18 w-32 shrink-0 overflow-hidden rounded-lg border border-(--line)">
        <MiniThumb style={theme.style} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{theme.name}</p>
        <p className="mt-1 text-[13px] text-(--muted)">{theme.added}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div className="hidden items-center rounded-full bg-black/6 text-[13px] font-medium dark:bg-white/10 sm:flex">
          <button className="py-1.5 pl-3.5 pr-2.5 hover:opacity-70">Publish</button>
          <span className="h-4 w-px bg-black/15 dark:bg-white/20" />
          <button aria-label="Publish options" className="py-1.5 pl-2.5 pr-3 hover:opacity-70"><Icon.Chevron /></button>
        </div>
        <button className={pill}>Edit theme</button>
        <button aria-label="More" className="grid h-8 w-8 place-items-center rounded-full text-(--muted) hover:bg-black/5">
          <Icon.Dots />
        </button>
      </div>
    </div>
  );
}

function ThemePreview({ theme }) {
  return (
    <div className="relative h-47.5 overflow-hidden rounded-[22px] border border-(--line) bg-white sm:h-52.5">
      <div
        className={`flex h-[38%] items-center justify-center px-3 text-center text-[13px] font-semibold text-white ${theme.serif ? "font-serif font-normal" : ""}`}
        style={{ background: `linear-gradient(rgba(0,0,0,.2),rgba(0,0,0,.35)),${theme.hero}` }}
      >
        {theme.heroText}
      </div>
      <div className="grid gap-1 p-2" style={{ gridTemplateColumns: `repeat(${theme.cols},minmax(0,1fr))` }}>
        {theme.tiles.map((c, i) => (
          <i key={i} className="block h-9 rounded-sm sm:h-11" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

function ThemesSection() {
  const [prompt, setPrompt] = useState("");
  const canGenerate = prompt.trim().length > 0;

  return (
    <div className="mx-auto mt-10 max-w-242.5 pb-32">
      {/* Draft themes */}
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-semibold">{THEMES.draftTitle}</h2>
        <div className="flex gap-2">
          <button className={`${pill} flex items-center gap-2`}>Import <Icon.Chevron /></button>
          <button className={pill}>+ New</button>
        </div>
      </div>
      <div className={`${card} px-4 py-1 sm:px-5`}>
        {THEMES.drafts.map((d, i) => <DraftRow key={d.name} theme={d} first={i === 0} />)}
      </div>

      {/* Discover themes */}
      <div className="mb-3 mt-9 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-semibold">{THEMES.discoverTitle}</h2>
        <button className={pill}>{THEMES.explore.button}</button>
      </div>

      <div className={`${card} p-4 sm:px-5`}>
        <h3 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {THEMES.ai.title} <Icon.Sparkle />
        </h3>
        <p className="mt-1 text-[13px]">{THEMES.ai.text}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={THEMES.ai.placeholder}
            className="h-9 flex-1 rounded-lg border border-(--line) bg-transparent px-3 text-[13px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
          />
          <button
            disabled={!canGenerate}
            className="h-9 rounded-full bg-black/6 px-4 text-[13px] font-medium text-(--muted) opacity-60 enabled:bg-neutral-900 enabled:text-white enabled:opacity-100 dark:bg-white/10 dark:enabled:bg-white dark:enabled:text-neutral-900"
          >
            {THEMES.ai.button}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {THEMES.gallery.map((t) => (
          <div key={t.name}>
            <ThemePreview theme={t} />
            <div className="mt-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-[14px] font-semibold">{t.name}</p>
                <p className="mt-1 text-[13px] text-(--muted)">by {t.by}</p>
              </div>
              <button className={pill}>Add</button>
            </div>
          </div>
        ))}
        <div className={`${card} flex min-h-52.5 flex-col justify-center p-6`}>
          <h3 className="text-[15px] font-semibold">{THEMES.explore.title}</h3>
          <p className="mt-3 max-w-55 text-[13px] leading-5">{THEMES.explore.text}</p>
          <button className={`${pill} mt-5 self-start`}>{THEMES.explore.button}</button>
        </div>
      </div>

      <p className="mt-14 text-center text-[13px]">
        {FOOTER.learn.text}{" "}
        <a href={FOOTER.learn.href} className="underline underline-offset-2 hover:opacity-70">{FOOTER.learn.linkLabel}</a>
      </p>
    </div>
  );
}

function SidekickBar() {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-3"
      style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="pointer-events-auto flex h-13 w-full max-w-94 items-center gap-3 rounded-full border border-(--line) bg-(--chip) px-3.5 shadow-[0_4px_16px_rgba(0,0,0,.12)]">
        <Icon.Avatar />
        <input
          type="text"
          aria-label={FOOTER.sidekick.placeholder}
          placeholder={FOOTER.sidekick.placeholder}
          className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-(--muted)"
        />
        <button aria-label="Add" className="text-(--muted) hover:text-(--fg)"><Icon.Plus /></button>
        <button aria-label="Voice input" className="text-(--muted) hover:text-(--fg)"><Icon.Mic /></button>
        <span className="h-5 w-px bg-(--line)" />
        <button aria-label="Toggle panel" className="text-(--muted) hover:text-(--fg)"><Icon.Panel /></button>
      </div>
    </div>
  );
}

/* =========================================================
   Page
   ========================================================= */
export default function GooglePixelOnlineStore() {
  return (
    <div
      className="min-h-screen bg-(--bg) text-(--fg)"
      style={{ fontFamily: 'Inter, "Segoe UI", system-ui, -apple-system, Arial, sans-serif' }}
    >
      {/* Theme tokens (light + dark) */}
      <style>{`
        :root { --bg:#ffffff; --fg:#303030; --muted:#616161; --line:#e3e3e3; --chip:#ffffff; }
        @media (prefers-color-scheme: dark) {
          :root { --bg:#1a1a1a; --fg:#f3f3f3; --muted:#b5b5b5; --line:#333333; --chip:#242424; }
        }
      `}</style>

      <TopBar />
      <main className="px-3 py-6 sm:py-5.5">
        <StoreCard />
        <ThemesSection />
      </main>
      <SidekickBar />
    </div>
  );
}
