/* eslint-disable react-refresh/only-export-components */
/* =========================================================
   Icons
   ========================================================= */
const Svg = ({ size = 18, children, ...p }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...p}
  >
    {children}
  </svg>
);

export const Icon = {
  Dots: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="4" cy="10" r="1.6" />
      <circle cx="10" cy="10" r="1.6" />
      <circle cx="16" cy="10" r="1.6" />
    </svg>
  ),
  Chevron: () => (
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  ),
  Search: () => (
    <Svg>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Svg>
  ),
  User: () => (
    <Svg>
      <circle cx="12" cy="8" r="3.8" />
      <path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4" />
    </Svg>
  ),
  Bag: () => (
    <Svg>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </Svg>
  ),
  Plus: () => (
    <Svg size={16}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  ),
  Mic: () => (
    <Svg size={16}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </Svg>
  ),
  Panel: () => (
    <Svg size={16}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M14.5 4v16" />
    </Svg>
  ),
  Logo: () => (
    <svg width="16" height="20" viewBox="0 0 16 20" aria-hidden="true">
      <path
        d="M2 3c3-3 8-2 9 1 1 3-1 5-3 8l-2 4-4-9c-1-2-1-3 0-4Z"
        fill="#5e8e3e"
      />
    </svg>
  ),
  Sparkle: () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#7c5cf0"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z" />
      <path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z" />
    </svg>
  ),
  Avatar: () => (
    <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#5b2fc9" />
      <path
        d="M6 14c1-6 6-9 10-9s9 3 10 9c-4-3-16-3-20 0z"
        fill="#2a1470"
      />
      <circle cx="16" cy="18" r="8" fill="#f1d9c4" />
      <g fill="none" stroke="#2a1470" strokeWidth="1.6">
        <circle cx="12.5" cy="17.5" r="2.6" />
        <circle cx="19.5" cy="17.5" r="2.6" />
        <path d="M15.1 17.5h1.8" />
      </g>
    </svg>
  ),
};
