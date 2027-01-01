import React, { useState } from "react";

/* ---------- small helpers ---------- */
const Svg = ({ children, className = "h-4 w-4", sw = 1.6 }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const InfoIcon = () => (
  <Svg className="h-4 w-4 text-[#303030]">
    <circle cx="10" cy="10" r="7" />
    <path d="M10 9v4.5M10 6.6h.01" />
  </Svg>
);

const Toggle = ({ checked, onChange, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange?.(!checked)}
    className={`relative h-5 w-8 shrink-0 rounded-full border transition-colors ${
      disabled
        ? "cursor-not-allowed border-[#e3e3e3] bg-[#ebebeb]"
        : checked
        ? "border-[#303030] bg-[#303030]"
        : "border-[#b5b5b5] bg-[#e3e3e3]"
    }`}
  >
    <span
      className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all ${
        checked ? "left-3.5 bg-white" : "left-0.5 bg-[#8a8a8a]"
      } ${disabled ? "bg-[#f7f7f7]!" : ""}`}
    />
  </button>
);

const Card = ({ children }) => (
  <section className="rounded-2xl bg-white p-4 shadow-[0_1px_0_rgba(26,26,26,.07),0_0_0_1px_rgba(0,0,0,.05)]">
    {children}
  </section>
);

const Box = ({ children, className = "" }) => (
  <div className={`rounded-lg border border-[#e3e3e3] ${className}`}>{children}</div>
);

const Row = ({ icon, title, desc, right, info, divider }) => (
  <div className={`flex items-center gap-3 px-3 py-3 ${divider ? "border-t border-[#ebebeb]" : ""}`}>
    <span className="text-[#4a4a4a]">{icon}</span>
    <div className="min-w-0 flex-1 text-[13px] leading-5">
      <div className="flex items-center gap-2">
        {title}
        {info && <InfoIcon />}
      </div>
      {desc && <div className="text-[#616161]">{desc}</div>}
    </div>
    {right}
  </div>
);

const Outline = ({ children, className = "" }) => (
  <button
    className={`rounded-lg border border-neutral-300/70 bg-white px-3 py-1 text-[12.5px] font-medium shadow-[0_1px_0_rgba(26,26,26,.07)] hover:bg-neutral-50 ${className}`}
  >
    {children}
  </button>
);

const inputCls =
  "w-full rounded-lg border border-[#8a8a8a] bg-white px-3 py-1.5 text-[13px] text-[#303030] placeholder-[#616161] outline-none focus:border-[#303030] focus:ring-2 focus:ring-[#005bd3]/40";

/* ---------- icons used in rows ---------- */
const Lock = () => (
  <Svg><rect x="4.5" y="9" width="11" height="7.5" rx="2" /><path d="M7 9V7a3 3 0 0 1 6 0v2" /></Svg>
);
const Briefcase = () => (
  <Svg><rect x="3.5" y="6.5" width="13" height="9.5" rx="2" /><path d="M7.5 6.5V5h5v1.5M3.5 10h13" /></Svg>
);
const Globe = () => (
  <Svg><circle cx="10" cy="10" r="7" /><path d="M3 10h14M10 3c2 2 3 4.5 3 7s-1 5-3 7c-2-2-3-4.5-3-7s1-5 3-7Z" /></Svg>
);
const Lang = () => (
  <Svg><path d="M3 5h7M6.5 3.5V5M4.5 5c.5 2.5 2 4.5 4 5.5M8.5 5c-.5 2.5-2 4.5-4 5.5M11 16l3-7 3 7M12 14h4" /></Svg>
);
const Chat = () => (
  <Svg><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5v-6Z" /><path d="M7 7.5h6M7 10h4" /></Svg>
);
const Person = () => (
  <Svg><circle cx="10" cy="7" r="3" /><path d="M4.5 16.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5H4.5Z" /></Svg>
);

/* ---------- page ---------- */
const initial = {
  password: "rtowch",
  title: "",
  meta: "",
  hreflang: true,
  country: true,
  language: false,
  b2b: false,
  spamContact: true,
  spamLogin: true,
};

export default function OnlineStorePreferences() {
  const [saved, setSaved] = useState(initial);
  const [f, setF] = useState(initial);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  const [tab, setTab] = useState("All");

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030]">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-[#e3e3e3] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#4a9a2f] text-[11px] font-bold text-white">
            ⌂
          </span>
          <h1 className="text-[17px] font-semibold">Online Store</h1>
        </div>
        <button aria-label="More" className="text-neutral-400 hover:text-neutral-600">
          <Svg sw={2.6}><path d="M4.5 10h.01M10 10h.01M15.5 10h.01" /></Svg>
        </button>
      </header>

      <main className="mx-auto flex max-w-242 flex-col gap-4 px-4 pb-10 pt-5">
        {/* ---- Store access ---- */}
        <Card>
          <h2 className="mb-2.5 text-[13px] font-semibold">Store access</h2>
          <Box>
            <Row
              icon={<Lock />}
              title={<span className="font-medium">Password protection</span>}
              info
              desc="Restrict access to visitors with the password"
              right={<Toggle checked disabled />}
            />
            <div className="mx-3 mb-3 flex items-center gap-2 rounded-lg bg-[#eaf4ff] px-3 py-2.5 text-[13px] text-[#00527c]">
              <Svg className="h-4 w-4 shrink-0"><circle cx="10" cy="10" r="7" /><path d="M10 9v4.5M10 6.6h.01" /></Svg>
              <span>
                Your online store is in development. To let visitors access your store, give them the password.{" "}
                <a href="#" className="underline">Learn more</a>
              </span>
            </div>

            <div className="mx-3 mb-3 rounded-lg bg-[#f7f7f7] p-3">
              <label className="mb-1.5 block text-[13px] font-medium">Password</label>
              <input
                className={inputCls}
                value={f.password}
                maxLength={100}
                onChange={(e) => set("password")(e.target.value)}
              />
              <p className="mt-1.5 text-[12px] text-[#616161]">{f.password.length} of 100 characters used</p>

              <label className="mb-1.5 mt-4 block text-[13px] font-medium text-[#b5b5b5]">Message to your visitors</label>
              <textarea disabled className="h-22.5 w-full resize-none rounded-lg bg-[#e8e8e8] p-3" />
              <p className="mt-1.5 text-[12px] text-[#b5b5b5]">0 of 5,000 characters used</p>
            </div>

            <Row
              divider
              icon={<Briefcase />}
              title={<span className="font-medium">Restrict access to B2B customers only</span>}
              info
              desc={<>B2B customers will need to log in and verify their account to access your store. <a href="#" className="underline">Manage companies</a></>}
              right={<Toggle checked={f.b2b} onChange={set("b2b")} />}
            />
          </Box>
        </Card>

        {/* ---- Social sharing image and SEO ---- */}
        <Card>
          <h2 className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold">
            Social sharing image and SEO <InfoIcon />
          </h2>
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="h-fit w-full shrink-0 overflow-hidden rounded-lg border border-[#e3e3e3] md:w-83.75">
              <button className="flex h-35 w-full flex-col items-center justify-center gap-4 bg-[#f1f1f1] text-[13px] hover:bg-[#ebebeb]">
                <span className="font-medium">Add image</span>
                <span className="text-[#4a4a4a]">Recommended: 1200 x 628 px</span>
              </button>
              <div className="px-2.5 py-2 text-[12px]">
                <div className="uppercase tracking-wide text-[#4a4a4a]">google-pixel-7d0mrfuw.myshopify.com</div>
                <div className="my-0.5 text-[14px] font-semibold">google-pixel-7d0mrfuw.myshopify.com</div>
                <div className="text-[#616161]">Google Pixel</div>
              </div>
            </div>

            <div className="flex-1">
              <label className="mb-1.5 block text-[13px] font-medium">Home page title</label>
              <input
                className={inputCls}
                placeholder="google-pixel-7d0mrfuw.myshopify.com"
                maxLength={70}
                value={f.title}
                onChange={(e) => set("title")(e.target.value)}
              />
              <p className="mb-3 mt-1.5 text-[12px] text-[#616161]">{f.title.length} of 70 characters used</p>

              <label className="mb-1.5 block text-[13px] font-medium">Meta description</label>
              <textarea
                className={`${inputCls} h-22.5 resize-none`}
                placeholder="Enter a description to be shown on search engines like Google"
                maxLength={320}
                value={f.meta}
                onChange={(e) => set("meta")(e.target.value)}
              />
              <p className="mt-1.5 text-[12px] text-[#616161]">{f.meta.length} of 320 characters used</p>
            </div>
          </div>

          <Box className="mt-4">
            <Row
              icon={<Globe />}
              title={<span className="font-medium">Automatic hreflang tags</span>}
              info
              desc="Shopify adds hreflang tags to your store’s HTML so search engines can show buyers the right region or language version"
              right={<Toggle checked={f.hreflang} onChange={set("hreflang")} />}
            />
          </Box>
        </Card>

        {/* ---- Automatic redirection ---- */}
        <Card>
          <h2 className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold">
            Automatic redirection <InfoIcon />
          </h2>
          <Box>
            <Row
              icon={<Globe />}
              title={<span className="font-medium">Country/region</span>}
              desc="Displays the storefront that matches a visitor’s location"
              right={<Toggle checked={f.country} onChange={set("country")} />}
            />
            <Row
              divider
              icon={<Lang />}
              title={<span className="font-medium">Language</span>}
              desc="Displays the language that matches a visitor’s browser, when available"
              right={<Toggle checked={f.language} onChange={set("language")} />}
            />
          </Box>
        </Card>

        {/* ---- Spam protection ---- */}
        <Card>
          <h2 className="text-[13px] font-semibold">Spam protection</h2>
          <p className="mb-2.5 mt-1 text-[13px] text-[#616161]">
            Enabling hCaptcha can protect your store from spam. Some customers may need to complete the hCaptcha task.
          </p>
          <Box>
            <Row
              icon={<Chat />}
              title="Enable on contact and comment forms"
              right={<Toggle checked={f.spamContact} onChange={set("spamContact")} />}
            />
            <Row
              divider
              icon={<Person />}
              title="Enable on login, create account and password recovery pages"
              right={<Toggle checked={f.spamLogin} onChange={set("spamLogin")} />}
            />
          </Box>
        </Card>

        {/* ---- Crawler access ---- */}
        <Card>
          <div className="mb-2.5 flex items-start justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-[13px] font-semibold">Crawler access <InfoIcon /></h2>
              <p className="mt-1 max-w-195 text-[13px] text-[#616161]">
                Authorize external tools to crawl your store. Copy the full values for Signature, Signature-Input, and
                Signature-Agent, then paste them into your HTTP crawler requests.
              </p>
            </div>
            <Outline className="shrink-0 px-3! py-1.5!">Create signature</Outline>
          </div>

          <Box>
            <div className="flex items-center gap-1 border-b border-[#e3e3e3] px-3 py-2">
              {["All", "Active", "Expired"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`rounded-lg px-3 py-1 text-[13px] font-medium ${tab === t ? "bg-[#e3e3e3]" : "text-[#4a4a4a] hover:bg-neutral-100"}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex flex-col items-center px-4 pb-16 pt-14 text-center">
              <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
                <circle cx="75" cy="75" r="75" fill="#efefef" />
                <rect x="24" y="12" width="104" height="136" rx="3" fill="#dcdcdc" opacity=".5" />
                <rect x="20" y="10" width="104" height="130" rx="3" fill="#fff" stroke="#e3e3e3" />
                <rect x="34" y="24" width="32" height="32" fill="#e59f3a" />
                <g fill="#dcdcdc">
                  <rect x="34" y="68" width="80" height="3" />
                  <rect x="34" y="80" width="80" height="3" />
                  <rect x="34" y="92" width="80" height="3" />
                  <rect x="34" y="104" width="80" height="3" />
                  <rect x="34" y="116" width="32" height="3" />
                </g>
              </svg>
              {tab === "Expired" ? (
                <>
                  <h3 className="mt-6 text-[14px] font-semibold">No signatures found</h3>
                  <p className="mt-2 text-[12.5px]">Try changing the filters</p>
                </>
              ) : (
                <>
                  <h3 className="mt-6 text-[14px] font-semibold">Manage crawler access</h3>
                  <p className="mt-2 text-[12.5px]">Create signatures that allow trusted tools to crawl your store</p>
                  <button className="mt-3 rounded-lg bg-[#303030] px-3 py-1.5 text-[12.5px] font-semibold text-white shadow-[inset_0_-1px_0_rgba(255,255,255,.15)] hover:bg-black">
                    Create signature
                  </button>
                </>
              )}
            </div>
          </Box>
        </Card>

        {/* ---- Save ---- */}
        <div className="flex justify-end">
          <button
            disabled={!dirty}
            onClick={() => setSaved(f)}
            className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold text-white ${
              dirty ? "bg-[#303030] hover:bg-black" : "cursor-not-allowed bg-[#c9c9c9]"
            }`}
          >
            Save
          </button>
        </div>
      </main>
    </div>
  );
}