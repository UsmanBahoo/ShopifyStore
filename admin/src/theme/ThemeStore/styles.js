/* Shared class helpers (kept out of ThemeStore.jsx to avoid circular imports).
   Only arbitrary values + [color:var(--x)] are used so everything works on
   Tailwind v3 AND v4. */
export const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500";

export const pill = `rounded-full bg-black/[.06] dark:bg-white/10 px-3.5 py-1.5 text-[13px] font-medium hover:bg-black/10 dark:hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const card =
  "rounded-[22px] border border-[color:var(--line)] bg-[color:var(--bg)]";
