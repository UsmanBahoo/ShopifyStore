// Loads the live theme data from the server and keeps it fresh: it re-checks
// every few seconds and whenever the browser tab gets focus again, so an admin
// "Save" shows up on the website without a manual reload.

import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { API_BASE, getStoreHandle } from "./api";
import { ThemeDataContext } from "./themeContext";

const POLL_MS = 8000;

export default function ThemeDataProvider({ children }) {
  const [data, setData] = useState(null);
  const version = useRef(null);
  const { search } = useLocation();
  const storeHandle = getStoreHandle(search);

  useEffect(() => {
    let stopped = false;
    const controller = new AbortController();

    async function load() {
      try {
        const query = storeHandle ? `?store=${encodeURIComponent(storeHandle)}` : "";
        const response = await fetch(`${API_BASE}/themes/live/data${query}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const next = await response.json();
        const nextVersion = `${storeHandle || "default"}:${next.published ? next.version : "none"}`;
        if (stopped || nextVersion === version.current) return;
        version.current = nextVersion;
        setData(next.published ? next : null);
      } catch {
        // Server offline or request aborted: keep what we have; the website
        // simply shows its built-in content.
      }
    }

    const reload = () => {
      if (document.visibilityState !== "hidden") load();
    };
    load();
    const timer = setInterval(reload, POLL_MS);
    window.addEventListener("focus", reload);
    document.addEventListener("visibilitychange", reload);
    return () => {
      stopped = true;
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", reload);
      document.removeEventListener("visibilitychange", reload);
    };
  }, [storeHandle]);

  // Theme colour -> CSS variable (--theme-accent), only once the admin changed it.
  useEffect(() => {
    const root = document.documentElement;
    const accent = data?.settingsChanged?.includes("accent_color") ? data.settings.accent_color : "";
    if (accent) root.style.setProperty("--theme-accent", accent);
    else root.style.removeProperty("--theme-accent");
  }, [data]);

  return <ThemeDataContext.Provider value={data}>{children}</ThemeDataContext.Provider>;
}
