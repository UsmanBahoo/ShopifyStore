import { useEffect, useState } from "react";
import { toSrcDoc, useThemeHtml } from "./useThemeHtml";
import { pill } from "./styles";

/**
 * Full-size preview of a theme.
 *  - { themeId } / { live }  -> real rendered storefront in an iframe (desktop / mobile switch)
 *  - { image }               -> screenshot only (gallery themes that are not added yet)
 */
export function PreviewModal({ title, themeId, live = false, image, onClose, onEdit, onPublish, busy }) {
  const [device, setDevice] = useState("desktop");
  const [reloadKey, setReloadKey] = useState(0);
  const useFrame = !image;
  const { html, loading, error } = useThemeHtml({
    themeId: useFrame ? themeId : undefined,
    live: useFrame && live,
    refreshKey: reloadKey,
  });

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const tab = (id, label) => (
    <button
      type="button"
      onClick={() => setDevice(id)}
      className={`rounded-full px-3 py-1 text-[12px] font-medium ${
        device === id ? "bg-neutral-900 text-white" : "bg-black/6 hover:bg-black/10"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} preview`}
      className="fixed inset-0 z-50 flex flex-col bg-black/60 p-3 sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col overflow-hidden rounded-2xl bg-(--bg) text-(--fg) shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--line) px-4 py-2.5">
          <div className="flex items-center gap-3">
            <p className="text-[14px] font-semibold">{title}</p>
            {useFrame && (
              <div className="flex gap-1">
                {tab("desktop", "Desktop")}
                {tab("mobile", "Mobile")}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {useFrame && (
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={pill}>
                Refresh
              </button>
            )}
            {onPublish && (
              <button type="button" disabled={busy} onClick={onPublish} className={pill}>
                Publish
              </button>
            )}
            {onEdit && (
              <button type="button" onClick={onEdit} className={pill}>
                Edit theme
              </button>
            )}
            <button type="button" onClick={onClose} aria-label="Close preview" className={pill}>
              Close
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-neutral-200/70 p-3 sm:p-5">
          {image ? (
            <img src={image} alt={`${title} preview`} className="mx-auto w-full max-w-275 rounded-xl bg-white shadow" />
          ) : loading ? (
            <p className="grid h-full min-h-75 place-items-center text-[13px] text-neutral-600">
              Rendering preview…
            </p>
          ) : html ? (
            <iframe
              title={`${title} storefront preview`}
              srcDoc={toSrcDoc(html)}
              sandbox="allow-scripts allow-popups"
              referrerPolicy="no-referrer"
              className={`mx-auto block h-full min-h-120 w-full rounded-xl border-0 bg-white shadow transition-[max-width] ${
                device === "mobile" ? "max-w-97.5" : "max-w-full"
              }`}
            />
          ) : (
            <p role="alert" className="grid h-full min-h-75 place-items-center text-[13px] text-rose-700">
              {error || "Preview is not available for this theme."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
