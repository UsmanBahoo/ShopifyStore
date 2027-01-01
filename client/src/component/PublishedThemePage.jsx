import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../lib/api";

function storefrontDocument(html) {
  const assetOrigin = API_BASE.replace(/\/api\/?$/, "");
  const clientOrigin = window.location.origin;
  const baseTag = `<base href="${clientOrigin}/">`;
  const navigationScript = `<script>
    document.addEventListener("submit", function (event) {
      event.preventDefault();
    }, true);
    document.addEventListener("click", function (event) {
      const link = event.target.closest("a[href]");
      if (!link || link.target === "_blank" || event.defaultPrevented) return;
      const url = new URL(link.href);
      if (url.origin !== ${JSON.stringify(clientOrigin)} || url.pathname.startsWith("/api/")) return;
      event.preventDefault();
      window.parent.postMessage({
        type: "shop-storefront:navigate",
        pathname: url.pathname,
        search: url.search,
        hash: url.hash
      }, "*");
    });
  </script>`;

  let documentHtml = html.replace(/<base\b[^>]*>/gi, "");
  documentHtml = documentHtml.replace(
    /(["'(=\s])\/api\/themes\//g,
    `$1${assetOrigin}/api/themes/`,
  );
  if (/<head\b[^>]*>/i.test(documentHtml)) {
    documentHtml = documentHtml.replace(/<head\b[^>]*>/i, (head) => `${head}${baseTag}`);
  } else {
    documentHtml = `<!doctype html><html><head>${baseTag}</head><body>${documentHtml}</body></html>`;
  }
  return documentHtml.replace(/<\/body\s*>/i, `${navigationScript}</body>`);
}

export default function PublishedThemePage({ html }) {
  const frame = useRef(null);
  const navigate = useNavigate();
  const srcDoc = useMemo(() => storefrontDocument(html), [html]);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type !== "shop-storefront:navigate") return;
      const { pathname, search = "", hash = "" } = event.data;
      if (
        typeof pathname !== "string" ||
        !pathname.startsWith("/") ||
        pathname.startsWith("//")
      ) {
        return;
      }
      navigate(`${pathname}${search}${hash}`);
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [navigate]);

  return (
    <iframe
      ref={frame}
      title="Published storefront theme"
      className="block h-screen min-h-150 w-full border-0 bg-white"
      srcDoc={srcDoc}
      sandbox="allow-scripts allow-forms allow-popups"
      referrerPolicy="no-referrer"
    />
  );
}
