// Bridge between the admin "theme editor" and this hand-built website.
//
// The server publishes the live theme as JSON (/api/themes/live/data). Each
// section lists which values the admin actually EDITED. A component asks for a
// value; if the admin edited it we show it, otherwise the component keeps its
// own built-in text/design.  (The component that loads/refreshes the data is
// ThemeDataProvider.jsx.)

import { createContext, useContext, useMemo } from "react";

export const ThemeDataContext = createContext(null);

/** Link written in the theme editor -> a route that exists on this website */
export function toClientPath(link) {
  if (typeof link !== "string" || !link.trim()) return undefined;
  const value = link.trim();
  if (/^https?:\/\//i.test(value) || value.startsWith("mailto:") || value.startsWith("tel:")) return value;
  if (value === "/collections/all") return "/products";
  return value.startsWith("/") ? value : `/${value}`;
}

/**
 * const hero = useThemeSection("hero");
 * hero.get("heading", "heading", "text")
 *      ^ setting id   ^ block type  ^ setting id inside the block
 * Returns the admin's edited value, or undefined when the admin did not edit it.
 */
export function useThemeSection(type) {
  const data = useContext(ThemeDataContext);
  return useMemo(() => {
    const id = data?.order?.find((sectionId) => data.sections[sectionId]?.type === type);
    const section = id ? data.sections[id] : null;
    return {
      found: Boolean(section),
      get(settingKey, blockType, blockKey = settingKey) {
        if (!section) return undefined;
        if (blockType) {
          const block = section.blocks.find((item) => item.type === blockType);
          if (block) {
            // sections that use blocks show the block's value, not the section setting
            return block.changed.includes(blockKey) ? block.settings[blockKey] : undefined;
          }
        }
        return section.changed.includes(settingKey) ? section.settings[settingKey] : undefined;
      },
    };
  }, [data, type]);
}

/** Accent colour chosen in the admin (Theme settings > Colors), or undefined if not changed. */
export function useThemeAccent() {
  const data = useContext(ThemeDataContext);
  return data?.settingsChanged?.includes("accent_color") ? data.settings.accent_color : undefined;
}

/** Changes whenever the admin saves/publishes the live theme (null when no theme is published). */
export function useThemeVersion() {
  const data = useContext(ThemeDataContext);
  return data?.version ?? null;
}
