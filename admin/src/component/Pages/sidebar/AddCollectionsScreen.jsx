import React from "react";
import { useNavigate } from "react-router-dom";

// Exact colours from the reference screenshot
const COLORS = {
  page: "#f1f1f1",
  border: "#e3e3e3",
  text: "#303030",
};

// Polaris-style primary button bevel
const BUTTON_SHADOW = [
  "0 1px 0 0 rgba(26,26,26,0.07)",
  "inset 0 -1px 0 1px rgba(0,0,0,0.8)",
  "inset 0 0 0 1px #303030",
  "inset 0 0.5px 0 1.5px rgba(255,255,255,0.25)",
].join(", ");

function TagIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M3.75 10.4V6.1c0-1.3 1.05-2.35 2.35-2.35h4.3c.62 0 1.22.25 1.66.69l4.55 4.55a2.35 2.35 0 0 1 0 3.32l-4.3 4.3a2.35 2.35 0 0 1-3.32 0L4.44 12.06a2.35 2.35 0 0 1-.69-1.66Z"
        stroke={COLORS.text}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="7.4" cy="7.4" r="1.1" fill={COLORS.text} />
    </svg>
  );
}

function Illustration() {
  return (
    <svg
      viewBox="750 125 170 170"
      width="170"
      height="170"
      role="img"
      aria-label="Products grouped into a collection"
    >
      <defs>
        <filter id="lift" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.6" floodColor="#000" floodOpacity="0.16" />
        </filter>
      </defs>

      <circle cx="833" cy="205" r="75" fill={COLORS.page} />

      {/* Bottle card */}
      <rect x="778" y="141" width="44" height="44" rx="4" fill="#fff" filter="url(#lift)" />
      <rect x="796" y="148" width="8" height="10" rx="1.5" fill="#007f5f" />
      <path
        d="M793 159.5c0-1.4 1.1-2.5 2.5-2.5h9c1.4 0 2.5 1.1 2.5 2.5V174c0 1.7-1.3 3-3 3h-8c-1.7 0-3-1.3-3-3v-14.5Z"
        fill="#007f5f"
      />

      {/* Teal card */}
      <rect x="840" y="149" width="67" height="68" rx="4" fill="#fff" filter="url(#lift)" />
      <polygon points="866,161 893,161 899,169 864,169" fill="#7cc0c9" />
      <polygon points="864,169 899,169 890,182 872,182" fill="#5fb0bb" />
      <path d="M853 181h31v13c0 3-2 5-5 5h-21c-3 0-5-2-5-5v-13Z" fill="#6cb8c2" />
      <polygon points="872,182 884,182 880,199 871,199" fill="#3f8f9c" />
      <path d="M853 181h19l-2 18h-12c-3 0-5-2-5-5v-13Z" fill="#7cc4cd" />

      {/* Coral card */}
      <rect x="764" y="200" width="88" height="87" rx="4" fill="#fff" filter="url(#lift)" />
      <polygon points="780,231 806,231 808,273 786,273" fill="#e0694f" />
      <polygon points="806,231 837,231 829,273 808,273" fill="#e5735b" />
      <polygon points="807,214 832,214 837,231 806,231" fill="#ee8a75" />
      <polygon points="805,231 819,231 813,273 808,273" fill="#c9503f" />
    </svg>
  );
}

export default function Collections({ onAddCollection = () => {} }) {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen w-full p-4 antialiased"
      style={{
        backgroundColor: COLORS.page,
        color: COLORS.text,
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "San Francisco", "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
      }}
    >
      {/* Page header */}
      <div className="flex items-center gap-1 h-7 mb-3">
        <TagIcon />
        <h1 className="m-0 text-lg leading-7 font-semibold">Collections</h1>
      </div>

      {/* Empty state card */}
      <section
        className="flex flex-col items-center text-center bg-white border rounded-xl pt-16 pb-20 px-4"
        style={{ borderColor: COLORS.border }}
      >
        <div className="mt-1 mb-6">
          <Illustration />
        </div>

        <h2 className="m-0 text-sm leading-5 font-semibold">
          Group your products into collections
        </h2>
        <p className="mt-1 mb-0 text-xs leading-4">
          Use collections to organize your products for your online store.
        </p>

        <button
          type="button"
          onClick={() => {
            onAddCollection();
            navigate("/collections/add");
          }}
          className="mt-4 h-7 px-3 rounded-lg text-white text-xs font-semibold cursor-pointer border-0 hover:bg-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          style={{ backgroundColor: COLORS.text, boxShadow: BUTTON_SHADOW }}
        >
          Add collection
        </button>
      </section>

      {/* Footer link */}
      <div className="mt-6 text-center text-xs leading-5">
        <a href="#" className="no-underline hover:underline" style={{ color: COLORS.text }}>
          Learn more about collections
        </a>
      </div>
    </div>
  );
}
