import { CONFIG } from "./themeStoreData";
import { Icon } from "./icons";
import { focusRing } from "./styles";

export function TopBar({ previewUrl, onPreviewStore }) {
  const { admin } = CONFIG;
  const previewAction = onPreviewStore || (() => {
    if (previewUrl) window.open(previewUrl, "_blank", "noopener");
  });
  return (
    <header className="flex h-12.5 items-center justify-between border-b border-(--line) px-4">
      <div className="flex items-center gap-2 text-[13px] font-semibold">
        <Icon.Logo />
        <span>{admin.title}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!previewUrl && !onPreviewStore}
          onClick={previewAction}
          className={`rounded-full border border-(--line) bg-(--chip) px-3.5 py-1.5 text-[13px] font-medium shadow-sm hover:bg-black/5 disabled:opacity-60 ${focusRing}`}
        >
          {admin.previewLabel}
        </button>
        <button
          type="button"
          aria-label="More"
          className={`grid h-8 w-8 place-items-center rounded-full border border-(--line) bg-(--chip) shadow-sm hover:bg-black/5 ${focusRing}`}
        >
          <Icon.Dots />
        </button>
      </div>
    </header>
  );
}
