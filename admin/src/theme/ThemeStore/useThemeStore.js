import { useCallback, useEffect, useRef, useState } from "react";
import themeApi from "../../services/themeApi";
import { THEMES } from "./themeStoreData";

/* ---------- helpers: API document -> UI shape ---------- */
function formatAdded(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = d
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(/\u202f/g, " ")
    .toLowerCase();
  return `Added: ${date} at ${time}`;
}

const normalizeTheme = (t) => ({
  ...t,
  id: t._id,
  added: formatAdded(t.createdAt),
  // stable light/dark thumbnail per theme
  style: [...t.name].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 ? "dark" : "light",
});

// Horizon card picture ships with the admin app (public/themes), so it shows even before re-seeding the DB.
const HORIZON_PREVIEW_FALLBACK = {
  horizon: "/themes/horizon-preview.jpg",
  tinker: "/themes/tinker-preview.jpg",
  dwell: "/themes/dwell-preview.jpg",
  savor: "/themes/savor-preview.jpg",
  atelier: "/themes/atelier-preview.jpg",
};

const normalizeListing = (l) => ({
  id: l._id,
  slug: l.slug,
  previewImage: l.previewImage || HORIZON_PREVIEW_FALLBACK[l.slug] || "",
  name: l.name,
  by: l.by || "Shopify",
  hero: l.heroColor || "#3b4a5a",
  heroText: l.heroText || l.name,
  serif: !!l.serif,
  cols: l.cols || 4,
  tiles: l.tiles?.length ? l.tiles : ["#ddd", "#ccc", "#bbb", "#aaa"],
});

/**
 * Loads drafts + gallery from the API and exposes actions.
 * Falls back to the static demo data in themeStoreData.js if the API is
 * unreachable (offline = true), so the UI never renders empty.
 */
export function useThemeStore() {
  const [themes, setThemes] = useState([]);
  const [gallery, setGallery] = useState(THEMES.gallery);
  const [status, setStatus] = useState("loading"); // loading | ready | offline
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const alive = useRef(true);

  const load = useCallback(async () => {
    const [draftResult, galleryResult] = await Promise.allSettled([
      themeApi.listDrafts(),
      themeApi.listGallery(),
    ]);
    if (!alive.current) return;

    if (draftResult.status === "rejected") {
      if (!alive.current) return;
      setThemes(THEMES.drafts.map((d) => ({ ...d, status: "draft" })));
      setStatus("offline");
      setError(
        `Server se connect nahi ho paya (${draftResult.reason.message}). Demo data dikh raha hai.`,
      );
      return;
    }

    setThemes(draftResult.value.map(normalizeTheme));
    setStatus("ready");
    if (galleryResult.status === "fulfilled") {
      if (galleryResult.value.length) {
        setGallery(galleryResult.value.map(normalizeListing));
      }
      setError("");
      return;
    }

    setError(`Theme gallery load nahi ho saki (${galleryResult.reason.message}).`);
  }, []);

  useEffect(() => {
    alive.current = true;
    Promise.resolve().then(load);
    return () => {
      alive.current = false;
    };
  }, [load]);

  /** Run an action: set busy key, surface errors, refresh list afterwards */
  const run = useCallback(
    async (key, fn) => {
      setBusy(key);
      setError("");
      try {
        const result = await fn();
        await load();
        return result;
      } catch (err) {
        if (alive.current) setError(err.message);
        return null;
      } finally {
        if (alive.current) setBusy(null);
      }
    },
    [load]
  );

  const needsServer = (item) => {
    if (status === "offline") {
      setError("Server offline hai – pehle backend start karo.");
      return true;
    }
    if (!item?.id) {
      setError("Gallery empty hai – server folder me `npm run seed:themes` chalao.");
      return true;
    }
    return false;
  };

  const actions = {
    publish: (t) => !needsServer(t) && run(`publish:${t.id}`, () => themeApi.publishTheme(t.id)),
    remove: (t) => {
      if (needsServer(t)) return;
      if (!window.confirm(`Delete "${t.name}"? Ye wapas nahi aayega.`)) return;
      return run(`delete:${t.id}`, () => themeApi.deleteTheme(t.id));
    },
    add: (l) => !needsServer(l) && run(`add:${l.id}`, () => themeApi.addFromGallery(l.id)),
    importTheme: (file) =>
      status === "offline"
        ? setError("Server offline hai – pehle backend start karo.")
        : run("import", () => themeApi.importTheme(file)),
    create: (name) =>
      status === "offline"
        ? setError("Server offline hai – pehle backend start karo.")
        : run("create", () => themeApi.createTheme({ name })),
    generate: (prompt) =>
      status === "offline"
        ? setError("Server offline hai – pehle backend start karo.")
        : run("generate", () => themeApi.generateThemes(prompt)),
  };

  return {
    live: themes.find((t) => t.status === "published") || null,
    drafts: themes.filter((t) => t.status !== "published"),
    gallery,
    status,
    error,
    busy,
    actions,
    reload: load,
  };
}
