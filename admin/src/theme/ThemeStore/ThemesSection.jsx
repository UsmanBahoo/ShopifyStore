import { useRef, useState } from "react";
import { THEMES, FOOTER } from "./themeStoreData";
import { Icon } from "./icons";
import { pill, card } from "./styles";
import { ThemeThumbnail } from "./ThemeFrame";

function MiniThumb({ style }) {
  if (style === "dark") {
    return (
      <div className="h-full w-full bg-neutral-200">
        <div className="h-2 bg-black" />
        <div className="mx-3 mt-5 h-5 rounded bg-white" />
        <div className="mt-6 grid grid-cols-3 gap-px">
          <i className="h-7 bg-neutral-600" />
          <i className="h-7 bg-neutral-600" />
          <i className="h-7 bg-neutral-600" />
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

/** "..." button with a tiny dropdown (Delete) */
function RowMenu({ onDelete, disabled }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="More"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="grid h-8 w-8 place-items-center rounded-full text-(--muted) hover:bg-black/5 disabled:opacity-50"
      >
        <Icon.Dots />
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-10 min-w-32.5 rounded-xl border border-(--line) bg-(--chip) p-1 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="w-full rounded-lg px-3 py-1.5 text-left text-[13px] text-red-600 hover:bg-black/5"
          >
            Delete theme
          </button>
        </div>
      )}
    </div>
  );
}

function DraftRow({ theme, first, busy, actions, onEditTheme, onPreview }) {
  const working = busy?.endsWith(theme.id);
  const editable = Boolean(theme.id || theme._id);
  return (
    <div
      className={`flex items-center gap-4 py-3 ${
        first ? "" : "border-t border-(--line)"
      }`}
    >
      <button
        type="button"
        disabled={!editable}
        onClick={() => onPreview?.({ title: theme.name, themeId: theme.id, theme })}
        aria-label={`Preview ${theme.name}`}
        className="h-18 w-32 shrink-0 overflow-hidden rounded-lg border border-(--line) text-left disabled:cursor-default"
      >
        {editable ? (
          <ThemeThumbnail
            themeId={theme.id}
            designWidth={1280}
            designHeight={720}
            fallback={<MiniThumb style={theme.style} />}
          />
        ) : (
          <MiniThumb style={theme.style} />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{theme.name}</p>
        <p className="mt-1 text-[13px] text-(--muted)">
          {theme.added}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          disabled={!editable}
          onClick={() => onPreview?.({ title: theme.name, themeId: theme.id, theme })}
          className={`hidden sm:block ${pill}`}
        >
          Preview
        </button>
        <button
          type="button"
          disabled={working}
          onClick={() => actions.publish(theme)}
          className={`hidden sm:block ${pill}`}
        >
          {busy === `publish:${theme.id}` ? "Publishing…" : "Publish"}
        </button>
        <button
          type="button"
          disabled={!editable}
          title={editable ? undefined : "Start the backend to edit this demo theme"}
          onClick={() => onEditTheme?.(theme)}
          className={`${pill} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          Edit theme
        </button>
        <RowMenu disabled={working} onDelete={() => actions.remove(theme)} />
      </div>
    </div>
  );
}

function ThemePreview({ theme }) {
  // Themes with a real screenshot (e.g. Horizon) show it; the rest keep the colour-block preview.
  if (theme.previewImage) {
    return (
      <div className="relative h-47.5 overflow-hidden rounded-[22px] border border-(--line) bg-white sm:h-52.5">
        <img
          src={theme.previewImage}
          alt={`${theme.name} theme preview`}
          loading="lazy"
          draggable={false}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }
  return (
    <div className="relative h-47.5 overflow-hidden rounded-[22px] border border-(--line) bg-white sm:h-52.5">
      <div
        className={`flex h-[38%] items-center justify-center px-3 text-center text-[13px] font-semibold text-white ${
          theme.serif ? "font-serif font-normal" : ""
        }`}
        style={{
          background: `linear-gradient(rgba(0,0,0,.2),rgba(0,0,0,.35)),${theme.hero}`,
        }}
      >
        {theme.heroText}
      </div>
      <div
        className="grid gap-1 p-2"
        style={{
          gridTemplateColumns: `repeat(${theme.cols},minmax(0,1fr))`,
        }}
      >
        {theme.tiles.map((c, i) => (
          <i
            key={i}
            className="block h-9 rounded-sm sm:h-11"
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}

export function ThemesSection({
  drafts,
  gallery,
  busy,
  error,
  status,
  actions,
  onEditTheme,
  onPreview,
}) {
  const [prompt, setPrompt] = useState("");
  const importInput = useRef(null);
  const canGenerate = prompt.trim().length >= 3 && busy !== "generate";

  const generate = async () => {
    if (!canGenerate) return;
    const res = await actions.generate(prompt.trim());
    if (res) setPrompt("");
  };

  const visitThemeStore = () => {
    document
      .getElementById("theme-gallery")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const newTheme = () => {
    const name = window.prompt("Theme name?");
    if (name && name.trim()) actions.create(name.trim());
  };

  const importTheme = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const theme = await actions.importTheme(file);
    input.value = "";
    if (theme) onEditTheme?.({ ...theme, id: theme._id }, "customize");
  };

  return (
    <div className="mx-auto mt-10 max-w-242.5 pb-32">
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900"
        >
          {error}
        </div>
      )}

      {/* Draft themes */}
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-semibold">{THEMES.draftTitle}</h2>
        <div className="flex gap-2">
          <input
            ref={importInput}
            type="file"
            accept=".zip,application/zip"
            className="hidden"
            aria-label="Choose a theme ZIP file"
            onChange={importTheme}
          />
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => importInput.current?.click()}
            title="Import a Shopify theme ZIP (maximum 20MB)"
            className={`${pill} flex items-center gap-2`}
          >
            {busy === "import" ? "Importing…" : "Import ZIP"}
            {busy !== "import" && <Icon.Chevron />}
          </button>
          <button
            type="button"
            disabled={busy === "create"}
            onClick={newTheme}
            className={pill}
          >
            {busy === "create" ? "Creating…" : "+ New"}
          </button>
        </div>
      </div>
      <div className={`${card} px-4 py-1 sm:px-5`}>
        {status === "loading" ? (
          <p className="py-6 text-[13px] text-(--muted)">Loading…</p>
        ) : drafts.length === 0 ? (
          <p className="py-6 text-[13px] text-(--muted)">
            No draft themes yet. Add one from below or click “+ New”.
          </p>
        ) : (
          drafts.map((d, i) => (
            <DraftRow
              key={d.id || d.name}
              theme={d}
              first={i === 0}
              busy={busy}
              actions={actions}
              onEditTheme={onEditTheme}
              onPreview={onPreview}
            />
          ))
        )}
      </div>

      {/* Discover themes */}
      <div className="mb-3 mt-9 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-semibold">{THEMES.discoverTitle}</h2>
        <button type="button" onClick={visitThemeStore} className={pill}>
          {THEMES.explore.button}
        </button>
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
            maxLength={500}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generate()}
            placeholder={THEMES.ai.placeholder}
            className="h-9 flex-1 rounded-lg border border-(--line) bg-transparent px-3 text-[13px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
          />
          <button
            type="button"
            disabled={!canGenerate}
            onClick={generate}
            className="h-9 rounded-full bg-black/6 px-4 text-[13px] font-medium text-(--muted) opacity-60 enabled:bg-neutral-900 enabled:text-white enabled:opacity-100 dark:bg-white/10 dark:enabled:bg-white dark:enabled:text-neutral-900"
          >
            {busy === "generate" ? "Generating…" : THEMES.ai.button}
          </button>
        </div>
      </div>

      <div
        id="theme-gallery"
        className="mt-6 grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        {gallery.map((t) => (
          <div key={t.id || t.name}>
            <button
              type="button"
              onClick={() =>
                t.previewImage && onPreview?.({ title: t.name, image: t.previewImage })
              }
              aria-label={`Preview ${t.name}`}
              className="block w-full cursor-zoom-in text-left"
            >
              <ThemePreview theme={t} />
            </button>
            <div className="mt-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-[14px] font-semibold">{t.name}</p>
                <p className="mt-1 text-[13px] text-(--muted)">
                  by {t.by}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
              {t.previewImage && (
                <button
                  type="button"
                  onClick={() => onPreview?.({ title: t.name, image: t.previewImage })}
                  className={pill}
                >
                  Preview
                </button>
              )}
              <button
                type="button"
                disabled={busy === `add:${t.id}`}
                onClick={() => actions.add(t)}
                className={pill}
              >
                {busy === `add:${t.id}` ? "Adding…" : "Add"}
              </button>
              </div>
            </div>
          </div>
        ))}
        <div
          className={`${card} flex min-h-52.5 flex-col justify-center p-6`}
        >
          <h3 className="text-[15px] font-semibold">{THEMES.explore.title}</h3>
          <p className="mt-3 max-w-55 text-[13px] leading-5">
            {THEMES.explore.text}
          </p>
          <button
            type="button"
            onClick={visitThemeStore}
            className={`${pill} mt-5 self-start`}
          >
            {THEMES.explore.button}
          </button>
        </div>
      </div>

      <p className="mt-14 text-center text-[13px]">
        {FOOTER.learn.text}{" "}
        <a
          href={FOOTER.learn.href}
          className="underline underline-offset-2 hover:opacity-70"
        >
          {FOOTER.learn.linkLabel}
        </a>
      </p>
    </div>
  );
}
