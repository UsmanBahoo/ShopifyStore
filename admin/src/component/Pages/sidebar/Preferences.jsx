import { useState } from "react";
import onlineStoreImage from "../../../assets/onlinestore.webp";

/* ---------- small helpers ---------- */

const InfoIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 20 20"
    className={`h-4 w-4 text-gray-800 ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="8" />
    <path d="M10 9v5" strokeLinecap="round" />
    <circle cx="10" cy="6.2" r=".6" fill="currentColor" />
  </svg>
);

const GlobeIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <path d="M2 10h16M10 2c2.5 2.2 3.5 5 3.5 8s-1 5.8-3.5 8c-2.5-2.2-3.5-5-3.5-8S7.5 4.2 10 2Z" />
  </svg>
);

const LanguageIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M3 5h8M7 3v2M4.5 5c.5 3 2.5 5 5 6M9.5 5c-.5 3-2.5 5-5.5 6.5" strokeLinecap="round" />
    <path d="m11 17 3.5-8L18 17M12.2 14.5h4.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChatIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M4 4h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="10" cy="7" r="3.2" />
    <path d="M3.5 17c.6-3 3.2-4.7 6.5-4.7s5.9 1.7 6.5 4.7" strokeLinecap="round" />
  </svg>
);

const Toggle = ({ checked, onChange, disabled = false, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange?.(!checked)}
    className={[
      "relative inline-flex h-5 w-8 shrink-0 items-center rounded-full transition-colors",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900",
      checked ? "bg-gray-900" : "bg-gray-500",
      disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
    ].join(" ")}
  >
    <span
      className={[
        "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
        checked ? "translate-x-3.5" : "translate-x-0.5",
      ].join(" ")}
    />
  </button>
);

const Card = ({ children }) => (
  <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">{children}</div>
);

const InnerCard = ({ children, className = "" }) => (
  <div className={`rounded-2xl border border-gray-200 bg-white ${className}`}>{children}</div>
);

const SectionTitle = ({ children, info = false }) => (
  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
    {children}
    {info && <InfoIcon />}
  </h2>
);

const PrimaryButton = ({ children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-xl bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-900"
  >
    {children}
  </button>
);

/* ---------- main component ---------- */

export default function Preferences() {
  const initial = {
    password: "rtowchl",
    visitorMessage: "",
    b2bOnly: false,
    seoTitle: "google-pixel-7d0mrfuw.myshopify.com",
    metaDescription: "",
    hreflang: true,
    redirectCountry: true,
    redirectLanguage: false,
    captchaForms: true,
    captchaAccounts: true,
  };

  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [crawlerTab, setCrawlerTab] = useState("All");
  const [signatures, setSignatures] = useState([]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const dirty = JSON.stringify(saved) !== JSON.stringify(form);

  const handleSave = () => setSaved(form);
  const handleDiscard = () => setForm(saved);

  const createSignature = () =>
    setSignatures((s) => [
      ...s,
      { id: Date.now(), createdAt: new Date().toLocaleDateString(), status: "Active" },
    ]);

  const visibleSignatures = signatures.filter(
    (s) => crawlerTab === "All" || s.status === crawlerTab
  );

  const inputBase =
    "w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-500 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900";

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-gray-900">
      {/* Top bar */}
      <header className="relative flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Back"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m12 4-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <img
            src={onlineStoreImage}
            alt="Online Store"
            className="h-6 w-6 rounded-md object-cover"
          />
          <span className="text-gray-300">/</span>
          <span className="text-sm font-medium">Preferences</span>
        </div>

        {dirty && (
          <div className="absolute left-1/2 top-2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-gray-900 py-1 pl-4 pr-1 text-sm text-white shadow-lg">
            <span className="font-medium">Unsaved changes</span>
            <button
              type="button"
              onClick={handleDiscard}
              className="rounded-full bg-gray-700 px-3 py-1.5 font-semibold hover:bg-gray-600"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-full bg-white px-3 py-1.5 font-semibold text-gray-900 hover:bg-gray-100"
            >
              Save
            </button>
          </div>
        )}

        <button
          type="button"
          aria-label="More actions"
          className="flex h-8 w-10 items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <circle cx="4" cy="10" r="1.3" />
            <circle cx="10" cy="10" r="1.3" />
            <circle cx="16" cy="10" r="1.3" />
          </svg>
        </button>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 pb-32">
        {/* ---------- Store access ---------- */}
        <section>
          <SectionTitle>Store access</SectionTitle>
          <Card>
            <InnerCard className="p-3">
              {/* Private mode */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium">
                    Private mode <InfoIcon />
                  </div>
                  <p className="mt-2 text-xs text-gray-700">
                    Displays a{" "}
                    <a href="#landing-page" className="underline">
                      landing page
                    </a>{" "}
                    that requires a password to enter your store
                  </p>
                </div>
                <Toggle checked disabled label="Private mode" />
              </div>

              {/* Info banner */}
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-cyan-100 px-4 py-3 text-xs text-gray-900">
                <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-cyan-600" fill="currentColor" aria-hidden="true">
                  <circle cx="10" cy="10" r="9" />
                  <rect x="9" y="8.5" width="2" height="6" rx="1" fill="white" />
                  <circle cx="10" cy="5.8" r="1.1" fill="white" />
                </svg>
                <p>
                  Your online store is in development. To let visitors access your store, give them
                  the password.{" "}
                  <a href="#learn-more" className="underline">
                    Learn more
                  </a>
                </p>
              </div>

              {/* Password + message */}
              <div className="mt-4 rounded-2xl bg-gray-100 p-3">
                <label htmlFor="store-password" className="mb-2 block text-xs font-semibold">
                  Password
                </label>
                <input
                  id="store-password"
                  type="text"
                  maxLength={100}
                  value={form.password}
                  onChange={(e) => set("password")(e.target.value)}
                  className={inputBase}
                />
                <p className="mt-2 text-xs text-gray-600">
                  {form.password.length} of 100 characters used
                </p>

                <label
                  htmlFor="visitor-message"
                  className="mb-2 mt-4 block text-xs font-medium text-gray-500"
                >
                  Message to your visitors
                </label>
                <textarea
                  id="visitor-message"
                  rows={5}
                  maxLength={5000}
                  value={form.visitorMessage}
                  onChange={(e) => set("visitorMessage")(e.target.value)}
                  className={`${inputBase} resize-none`}
                />
                <p className="mt-2 text-xs text-gray-500">
                  {form.visitorMessage.length} of 5,000 characters used
                </p>
              </div>

              {/* B2B */}
              <div className="mt-3 flex items-start justify-between border-t border-gray-200 pt-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium">
                    Restrict access to B2B customers only <InfoIcon />
                  </div>
                  <p className="mt-2 text-xs text-gray-700">
                    B2B customers will need to log in and verify their account to access your store.{" "}
                    <a href="#manage-companies" className="underline">
                      Manage companies
                    </a>
                  </p>
                </div>
                <Toggle
                  checked={form.b2bOnly}
                  onChange={set("b2bOnly")}
                  label="Restrict access to B2B customers only"
                />
              </div>
            </InnerCard>
          </Card>
        </section>

        {/* ---------- Social sharing image and SEO ---------- */}
        <section>
          <SectionTitle info>Social sharing image and SEO</SectionTitle>
          <Card>
            <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
              {/* Preview */}
              <div className="overflow-hidden rounded-2xl border border-gray-200">
                <div className="flex h-36 flex-col items-center justify-center gap-3 bg-gray-100 text-xs">
                  <button type="button" className="font-semibold hover:underline">
                    Add image
                  </button>
                  <span className="text-gray-700">Recommended: 1200 x 628 px</span>
                </div>
                <div className="space-y-1 p-3">
                  <p className="truncate text-[10px] uppercase text-gray-600">
                    {form.seoTitle}
                  </p>
                  <p className="truncate text-sm font-semibold">{form.seoTitle}</p>
                  <p className="text-xs text-gray-600">Google Pixel</p>
                </div>
              </div>

              {/* Fields */}
              <div>
                <label htmlFor="seo-title" className="mb-2 block text-xs font-semibold">
                  Home page title
                </label>
                <input
                  id="seo-title"
                  type="text"
                  maxLength={70}
                  value={form.seoTitle}
                  onChange={(e) => set("seoTitle")(e.target.value)}
                  className={inputBase}
                />
                <p className="mt-2 text-xs text-gray-600">
                  {form.seoTitle.length} of 70 characters used
                </p>

                <label htmlFor="meta-description" className="mb-2 mt-4 block text-xs font-semibold">
                  Meta description
                </label>
                <textarea
                  id="meta-description"
                  rows={4}
                  maxLength={320}
                  placeholder="Enter a description to be shown on search engines like Google"
                  value={form.metaDescription}
                  onChange={(e) => set("metaDescription")(e.target.value)}
                  className={`${inputBase} resize-none`}
                />
                <p className="mt-2 text-xs text-gray-600">
                  {form.metaDescription.length} of 320 characters used
                </p>
              </div>
            </div>

            <InnerCard className="mt-4 flex items-center justify-between p-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5">
                  <GlobeIcon />
                </span>
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium">
                    Automatic hreflang tags <InfoIcon className="h-3.5 w-3.5" />
                  </div>
                  <p className="mt-1 text-xs text-gray-700">
                    Shopify adds hreflang tags to your store's HTML so search engines can show
                    buyers the right region or language version
                  </p>
                </div>
              </div>
              <Toggle
                checked={form.hreflang}
                onChange={set("hreflang")}
                label="Automatic hreflang tags"
              />
            </InnerCard>
          </Card>
        </section>

        {/* ---------- Automatic redirection ---------- */}
        <section>
          <SectionTitle info>Automatic redirection</SectionTitle>
          <Card>
            <InnerCard className="divide-y divide-gray-200 px-3">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5">
                    <GlobeIcon />
                  </span>
                  <div>
                    <p className="text-xs font-medium">Country/region</p>
                    <p className="mt-0.5 text-xs text-gray-700">
                      Displays the storefront that matches a visitor's location
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={form.redirectCountry}
                  onChange={set("redirectCountry")}
                  label="Redirect by country or region"
                />
              </div>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5">
                    <LanguageIcon />
                  </span>
                  <div>
                    <p className="text-xs font-medium">Language</p>
                    <p className="mt-0.5 text-xs text-gray-700">
                      Displays the language that matches a visitor's browser, when available
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={form.redirectLanguage}
                  onChange={set("redirectLanguage")}
                  label="Redirect by language"
                />
              </div>
            </InnerCard>
          </Card>
        </section>

        {/* ---------- Spam protection ---------- */}
        <section>
          <SectionTitle>Spam protection</SectionTitle>
          <p className="-mt-2 mb-3 text-xs text-gray-700">
            Enabling hCaptcha can protect your store from spam. Some customers may need to complete
            the hCaptcha task.
          </p>
          <Card>
            <InnerCard className="divide-y divide-gray-200 px-3">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3 text-xs">
                  <ChatIcon />
                  Enable on contact and comment forms
                </div>
                <Toggle
                  checked={form.captchaForms}
                  onChange={set("captchaForms")}
                  label="Enable hCaptcha on contact and comment forms"
                />
              </div>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3 text-xs">
                  <UserIcon />
                  Enable on login, create account and password recovery pages
                </div>
                <Toggle
                  checked={form.captchaAccounts}
                  onChange={set("captchaAccounts")}
                  label="Enable hCaptcha on login, create account and password recovery pages"
                />
              </div>
            </InnerCard>
          </Card>

          <div className="mt-5 flex justify-end">
            <PrimaryButton onClick={handleSave}>Save</PrimaryButton>
          </div>
        </section>

        <hr className="border-gray-200" />

        {/* ---------- Crawler access ---------- */}
        <section>
          <div className="mb-3 flex items-start justify-between gap-6">
            <div>
              <SectionTitle info>Crawler access</SectionTitle>
              <p className="-mt-1 max-w-2xl text-xs text-gray-700">
                Authorize external tools to crawl your store. Copy the full values for Signature,
                Signature-Input, and Signature-Agent, then paste them into your HTTP crawler
                requests.
              </p>
            </div>
            <button
              type="button"
              onClick={createSignature}
              className="shrink-0 rounded-xl bg-gray-200 px-3 py-1.5 text-xs font-semibold hover:bg-gray-300"
            >
              Create signature
            </button>
          </div>

          <Card>
            <InnerCard>
              {/* Tabs */}
              <div className="flex gap-1 border-b border-gray-200 px-2 py-2" role="tablist">
                {["All", "Active", "Expired"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={crawlerTab === tab}
                    onClick={() => setCrawlerTab(tab)}
                    className={[
                      "rounded-lg px-3 py-1.5 text-xs font-medium",
                      crawlerTab === tab
                        ? "bg-gray-200 text-gray-900"
                        : "text-gray-600 hover:bg-gray-100",
                    ].join(" ")}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {visibleSignatures.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <div className="relative mb-10 flex h-32 w-32 items-end justify-center overflow-hidden rounded-full bg-gray-100">
                    <div className="mb-0 h-28 w-24 translate-y-3 rounded-t-md bg-white p-3 shadow">
                      <div className="mb-3 h-8 w-8 bg-amber-500/80" />
                      <div className="space-y-1.5">
                        <div className="h-1 w-full rounded bg-gray-200" />
                        <div className="h-1 w-full rounded bg-gray-200" />
                        <div className="h-1 w-full rounded bg-gray-200" />
                        <div className="h-1 w-2/3 rounded bg-gray-200" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold">Manage crawler access</h3>
                  <p className="mt-2 text-xs text-gray-700">
                    Create signatures that allow trusted tools to crawl your store
                  </p>
                  <div className="mt-4">
                    <PrimaryButton onClick={createSignature}>Create signature</PrimaryButton>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {visibleSignatures.map((s) => (
                    <li key={s.id} className="flex items-center justify-between px-4 py-3 text-xs">
                      <span>Signature created {s.createdAt}</span>
                      <span className="rounded-full bg-green-100 px-2 py-0.5 font-medium text-green-800">
                        {s.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </InnerCard>
          </Card>
        </section>
      </main>

      {/* Floating assistant bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center">
        <div className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-full border border-gray-200 bg-white px-3 py-2 shadow-lg">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-900 text-xs text-white">
            S
          </div>
          <input
            type="text"
            placeholder="Work with Sidekick"
            className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-500 focus:outline-none"
          />
          <button type="button" aria-label="Add" className="text-gray-600 hover:text-gray-900">
            +
          </button>
          <button type="button" aria-label="Voice input" className="text-gray-600 hover:text-gray-900">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="7.5" y="2.5" width="5" height="9" rx="2.5" />
              <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
