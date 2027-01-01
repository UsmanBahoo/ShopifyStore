import React from "react";

const Svg = ({ children, className = "h-4 w-4", sw = 1.6 }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const card =
  "rounded-2xl bg-white shadow-[0_1px_0_rgba(26,26,26,.07),0_0_0_1px_rgba(0,0,0,.05)]";

const SuppliersIllustration = () => (
  <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
    <defs>
      <clipPath id="photo">
        <rect x="14" y="18" width="80" height="112" rx="2" />
      </clipPath>
    </defs>
    {/* background circle */}
    <circle cx="75" cy="75" r="75" fill="#efefef" />
    {/* card body */}
    <rect x="14" y="18" width="130" height="112" rx="2" fill="#fff" />
    <rect x="94" y="18" width="50" height="112" fill="#fff" />
    {/* lines + green pill */}
    <g fill="#e3e3e3">
      <rect x="108" y="42" width="34" height="5" rx="2.5" />
      <rect x="108" y="56" width="38" height="4" rx="2" />
      <rect x="108" y="69" width="38" height="4" rx="2" />
    </g>
    <rect x="108" y="100" width="30" height="10" rx="5" fill="#0c7a5b" />
    {/* photo area */}
    <g clipPath="url(#photo)">
      <rect x="14" y="18" width="80" height="112" fill="#e0674f" />
      <circle cx="54" cy="66" r="40" fill="#f08b74" />
      {/* shirt */}
      <path d="M14 130V112c8-14 22-20 40-20l14 22v16Z" fill="#0c7a5b" />
      {/* neck */}
      <path d="M40 84h20l4 14-10 8-14-8Z" fill="#a4674f" />
      {/* face */}
      <path d="M36 56c2-10 12-16 22-12 6 2 10 8 10 14l7 8-6 3 1 6-5 2v9c-6 6-16 4-22-2-6-6-10-16-7-28Z" fill="#b06f55" />
      {/* hair */}
      <path d="M32 62c-4-18 8-30 26-28 8 1 14 6 14 12-6-4-14-4-20 0-6 4-8 12-6 20l-4 10c-6-2-10-8-10-14Z" fill="#1c1c1c" />
      {/* glasses */}
      <rect x="59" y="59" width="10" height="7" rx="2" fill="none" stroke="#1c1c1c" strokeWidth="1.5" />
      <path d="M59 62h-9" stroke="#1c1c1c" strokeWidth="1.5" />
      {/* beard */}
      <path d="M66 82c4 0 6 3 4 8l-3 4c-3-2-4-6-3-9Z" fill="#1c1c1c" />
    </g>
  </svg>
);

export default function Suppliers() {
  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030]">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-[#e3e3e3] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-linear-to-br from-[#5fd3b0] to-[#6f8cf0] text-white">
            <Svg className="h-3.5 w-3.5" sw={1.8}>
              <path d="M6 4 3.5 6.5 5.5 8.5 7 7.5V15h6V7.5l1.5 1 2-2L14 4l-2 1.5h-4L6 4Z" />
            </Svg>
          </span>
          <Svg className="h-3 w-3 text-[#8a8a8a]" sw={1.8}><path d="m8 6 4 4-4 4" /></Svg>
          <h1 className="text-[17px] font-semibold">Suppliers</h1>
        </div>
        <button aria-label="More" className="text-neutral-400 hover:text-neutral-600">
          <Svg sw={2.6}><path d="M4.5 10h.01M10 10h.01M15.5 10h.01" /></Svg>
        </button>
      </header>

      <main className="px-5 pb-10 pt-4">
        {/* Banner */}
        <section className={`${card} mb-4 flex items-center gap-2.5 px-3 py-2`}>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ffb800]">
            <Svg className="h-4 w-4 text-[#303030]">
              <path d="M10 3 18 17H2L10 3Z" />
              <path d="M10 8v4M10 14.2h.01" />
            </Svg>
          </span>
          <p className="text-[13px]">
            Your store must meet the{" "}
            <a href="#" className="underline underline-offset-2">eligibility requirements</a> to invite and manage suppliers
          </p>
        </section>

        {/* Empty state */}
        <section className={`${card} flex flex-col items-center px-4 pb-16 pt-14 text-center`}>
          <SuppliersIllustration />
          <h2 className="mt-11 text-[14px] font-semibold">Invite suppliers to sell with you</h2>
          <p className="mt-2 max-w-87.5 text-[12.5px] leading-4">
            This is where you’ll see your suppliers once your stores are connected.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button className="rounded-lg border border-neutral-300/70 bg-white px-3 py-1.5 text-[12.5px] font-medium shadow-[0_1px_0_rgba(26,26,26,.07)] hover:bg-neutral-50">
              Discover suppliers
            </button>
            <button
              disabled
              className="cursor-not-allowed rounded-lg bg-[#d4d4d4] px-3 py-1.5 text-[12.5px] font-semibold text-white"
            >
              Invite supplier
            </button>
          </div>
        </section>

        <p className="mt-6 text-center text-[12.5px]">
          Learn more about{" "}
          <a href="#" className="text-[#005bd3] underline underline-offset-2">suppliers</a>
        </p>
      </main>
    </div>
  );
}
