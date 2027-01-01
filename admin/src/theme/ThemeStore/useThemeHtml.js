import { useEffect, useState } from "react";
import themeApi from "../../services/themeApi";
import { API_BASE } from "../../lib/api";

const apiOrigin = () => new URL(API_BASE, window.location.origin).origin;

/** Rendered theme HTML -> srcDoc that can load the theme's CSS/images from the API server. */
export function toSrcDoc(html) {
  if (!html) return "";
  const base = `<base href="${apiOrigin()}/" target="_blank">`;
  return /<head\b[^>]*>/i.test(html)
    ? html.replace(/<head\b[^>]*>/i, (head) => `${head}${base}`)
    : `${base}${html}`;
}

/**
 * Fetches the rendered storefront HTML of a theme.
 * Pass themeId for a draft/any theme, or live=true for the published theme.
 */
export function useThemeHtml({ themeId, live = false, refreshKey = 0 }) {
  const [state, setState] = useState({ html: "", loading: true, error: "" });

  useEffect(() => {
    if (!live && !themeId) return undefined;
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) setState((s) => ({ ...s, loading: true, error: "" }));
        return live ? themeApi.renderLiveTheme("/") : themeApi.renderTheme(themeId, "/");
      })
      .then((result) => {
        if (cancelled) return;
        setState({
          html: result?.html || "",
          loading: false,
          error: result?.html ? "" : result?.reason || "Preview is not available",
        });
      })
      .catch((err) => {
        if (!cancelled) setState({ html: "", loading: false, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [themeId, live, refreshKey]);

  return state;
}
