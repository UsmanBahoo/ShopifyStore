import { useEffect, useRef, useState } from "react";
import { toSrcDoc, useThemeHtml } from "./useThemeHtml";

/**
 * Non-interactive, scaled-down live render of a theme (a real thumbnail of its UI).
 * The iframe is laid out at `designWidth` px and shrunk with a CSS transform to fit the box.
 */
export function ThemeThumbnail({
  themeId,
  live = false,
  designWidth = 1280,
  designHeight = 800,
  refreshKey = 0,
  fallback = null,
  className = "",
}) {
  const box = useRef(null);
  const [scale, setScale] = useState(0.25);
  const { html, loading } = useThemeHtml({ themeId, live, refreshKey });

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const update = () => setScale(el.clientWidth / designWidth || 0.25);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [designWidth]);

  return (
    <div ref={box} className={`relative h-full w-full overflow-hidden bg-white ${className}`}>
      {html ? (
        <iframe
          title="Theme preview"
          srcDoc={toSrcDoc(html)}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          tabIndex={-1}
          aria-hidden="true"
          loading="lazy"
          style={{
            width: designWidth,
            height: designHeight,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            border: 0,
            pointerEvents: "none",
          }}
        />
      ) : loading ? (
        <div className="grid h-full w-full animate-pulse place-items-center bg-neutral-100 text-[11px] text-neutral-400">
          Loading…
        </div>
      ) : (
        fallback
      )}
    </div>
  );
}
