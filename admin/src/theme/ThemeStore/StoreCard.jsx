import { CONFIG } from "./themeStoreData";
import { Icon } from "./icons";
import { HeroArt } from "./HeroArt";
import { focusRing } from "./styles";
import { ThemeThumbnail } from "./ThemeFrame";

const IconButton = ({ label, children }) => (
  <button
    type="button"
    aria-label={label}
    className={`grid h-8 w-8 place-items-center rounded-full hover:bg-black/5 ${focusRing}`}
  >
    {children}
  </button>
);

/** Static demo storefront – only shown when there is no published theme (or it cannot be rendered). */
function DemoStorefront() {
  const { store } = CONFIG;
  return (
    <div className="h-full w-full bg-(--bg) text-(--fg)">
      <div className="border-b border-(--line) py-2.75 text-center text-[11px] font-medium">
        {store.announcement}
      </div>
      <nav className="flex items-center justify-between gap-4 border-b border-(--line) px-8 py-4.5">
        <div className="flex items-center gap-4 sm:gap-5">
          <span className="text-[15px] font-bold tracking-tight">{store.brand}</span>
          <div className="hidden items-center gap-4 sm:flex">
            {store.nav.map((n) => (
              <span
                key={n.label}
                className={`text-[13px] ${
                  n.active ? "font-medium" : "text-(--muted)"
                }`}
              >
                {n.label}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <IconButton label="Search">
            <Icon.Search />
          </IconButton>
          <IconButton label="Account">
            <Icon.User />
          </IconButton>
          <IconButton label="Cart">
            <Icon.Bag />
          </IconButton>
        </div>
      </nav>
      <div className="relative h-115 overflow-hidden text-white">
        <HeroArt />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,.1), rgba(0,0,0,.1), rgba(0,0,0,.55))",
          }}
        />
        <div className="absolute inset-x-0 top-42.5 flex flex-col items-center px-4 text-center">
          <h1 className="text-[28px] font-bold tracking-tight text-white/85 sm:text-[38px]">
            {store.hero.heading}
          </h1>
        </div>
      </div>
    </div>
  );
}

function formatSaved(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const day = d.toLocaleDateString("en-US", { weekday: "long" });
  const time = d
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(/\u202f/g, " ")
    .toLowerCase();
  return `Last saved: ${day} at ${time}`;
}

export function StoreCard({ live, onEditTheme, onPreview }) {
  const themeName = live?.name || "No published theme";
  const subtitle = live
    ? formatSaved(live.updatedAt || live.createdAt)
    : "Publish a theme to see your store here";

  return (
    <section className="mx-auto max-w-242.5 overflow-hidden rounded-[28px] border border-(--line) bg-(--bg) shadow-[0_6px_18px_rgba(0,0,0,.12)]">
      <div className="relative h-130 overflow-hidden text-white">
        {/* Real render of the published theme; falls back to the demo storefront */}
        <ThemeThumbnail
          live
          themeId={live?.id}
          designWidth={1440}
          designHeight={1600}
          fallback={<DemoStorefront />}
        />

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,.7), transparent)" }}
        />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-6 pb-5">
          <div className="min-w-0">
            <p className="truncate text-[17px] font-semibold sm:text-[22px]">{themeName}</p>
            <p className="mt-0.5 text-[12px] text-white/80">{subtitle}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!live}
              onClick={() => onPreview?.({ title: `${themeName} (live)`, live: true, themeId: live?.id })}
              className={`rounded-full bg-white/90 px-3 py-1.75 text-[12px] font-semibold text-neutral-900 shadow hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
            >
              Preview
            </button>
            <button
              type="button"
              disabled={!live}
              title={live ? undefined : "Publish a theme before editing"}
              onClick={() => onEditTheme?.(live)}
              className={`rounded-full bg-white px-3 py-1.75 text-[12px] font-semibold text-neutral-900 shadow hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
            >
              {CONFIG.store.footer.editLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
