import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";

const ChevronDown = ({ open }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`text-[#4a4a4a] transition-transform ${open ? "rotate-180" : ""}`}
  >
    <path d="M5 7.5l5 5 5-5" />
  </svg>
);

const AlertIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="#e51c00" />
    <rect x="7.2" y="3.6" width="1.6" height="5.4" rx="0.8" fill="#fff" />
    <circle cx="8" cy="11.4" r="0.95" fill="#fff" />
  </svg>
);

const AppLogo = () => (
  <div
    className="flex h-10 w-10 items-center justify-center rounded-lg"
    style={{
      background:
        "linear-gradient(135deg, #c6f432 0%, #8fe3a0 50%, #6fd0e8 100%)",
    }}
  >
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <rect
        x="4"
        y="3"
        width="16"
        height="19"
        rx="2.5"
        fill="#fff"
        stroke="#111"
        strokeWidth="1.6"
      />
      <path
        d="M10.8 8.4c-.6-.5-1.3-.7-2-.4-.9.4-.8 1.5.1 1.8l1.6.5c.9.3 1 1.4.1 1.8-.7.3-1.5.1-2.1-.4M9.6 7v6.2"
        stroke="#111"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M13.5 9h3.5M13.5 12h3.5M7 16h6" stroke="#111" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="19" cy="19" r="4.5" fill="#fff" stroke="#111" strokeWidth="1.6" />
      <path d="M16.9 19l1.5 1.5 2.7-3" stroke="#111" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

const permissions = [
  {
    title: "View staff and contributor data",
    sections: [
      {
        label: "Store owner",
        text: "Name, email address, phone number, physical address, Social Security Numbers (SSN), Employer Identification Numbers (EIN), bank account and routing numbers, bank account holder information, bank account available balances",
      },
      {
        label: "Staff members",
        text: "Name, email address, phone number",
      },
    ],
  },
  {
    title: "View and edit store data",
    sections: [
      { label: "View staff accounts", text: "Staff accounts" },
      {
        label: "Edit other data",
        text: "Financial KYC information, Shopify Balance account information and all other bank account information linked to the store, third-party money movement",
      },
    ],
  },
];

export default function InstallApp() {
  const [openItems, setOpenItems] = useState([0, 1]);
  const [identityVerified, setIdentityVerified] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/billing/bill-pay")
      .then((result) => {
        if (!active) return;
        setIdentityVerified(Boolean(result.identityVerified));
        setInstalled(Boolean(result.installed));
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Bill Pay status could not be loaded");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const verifyIdentity = async () => {
    setSaving(true);
    setError("");
    try {
      const result = await apiRequest("/billing/bill-pay/verify", { method: "POST" });
      setIdentityVerified(Boolean(result.identityVerified));
    } catch (saveError) {
      setError(saveError.message || "Identity verification could not be completed");
    } finally {
      setSaving(false);
    }
  };

  const installApp = async () => {
    setSaving(true);
    setError("");
    try {
      const result = await apiRequest("/billing/bill-pay/install", { method: "POST" });
      setInstalled(Boolean(result.installed));
    } catch (saveError) {
      setError(saveError.message || "Bill Pay could not be installed");
    } finally {
      setSaving(false);
    }
  };
  const toggle = (i) =>
    setOpenItems((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );

  return (
    <div className="min-h-screen bg-white font-sans text-[#1a1a1a] antialiased">
      <div className="mx-auto w-full max-w-139 px-4 pt-15.5 pb-16">
        <h1 className="mb-4.5 text-[26px] font-medium leading-8 tracking-tight">
          Install app
        </h1>

        {error && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
            {error}
          </p>
        )}

        {/* Identity verification alert */}
        <div className={`mb-4 rounded-2xl px-4 pb-4 pt-4.5 ${
          identityVerified ? "bg-[#e3f9d3]" : "bg-[#ffe5e3]"
        }`}>
          <div className="mb-2 flex items-center gap-2.5">
            <AlertIcon />
            <p className="text-[13px] font-semibold leading-5">
              {identityVerified ? "Identity verified" : "Identity verification required"}
            </p>
          </div>
          <p className="mb-3 text-[13px] leading-5 text-[#8e1f0b]">
            {identityVerified
              ? "Your identity verification is complete. You can install Bill Pay now."
              : "To install third-party apps on a development store, you or the owner of the organization that owns the store needs to verify their identity."}
          </p>
          <button
            type="button"
            onClick={verifyIdentity}
            disabled={identityVerified || loading || saving}
            className="rounded-full bg-[#fbc4c0] px-3 py-1.75 text-[13px] font-medium text-[#6b1405] transition-colors hover:bg-[#f8b0ab] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e1f0b]"
          >
            {identityVerified ? "Verified" : saving ? "Verifying..." : "Verify identity"}
          </button>
        </div>

        {/* App card */}
        <div className="overflow-hidden rounded-2xl border border-[#e3e3e3] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-3 bg-[#f7f7f7] px-4 py-4">
            <AppLogo />
            <div>
              <p className="text-[13px] font-semibold leading-5">Bill Pay</p>
              <p className="text-[13px] leading-5 text-[#616161]">Melio</p>
            </div>
          </div>

          <div className="px-4 pb-4 pt-5">
            <p className="mb-3 text-[13px] font-medium leading-5">
              This app needs access to:
            </p>

            <div className="divide-y divide-[#ebebeb] rounded-xl border border-[#ebebeb]">
              {permissions.map((p, i) => {
                const open = openItems.includes(i);
                return (
                  <div key={p.title}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => toggle(i)}
                      className="flex w-full items-start justify-between gap-3 px-3 pt-3.5 pb-1 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#005bd3]"
                    >
                      <span className="block text-[13px] font-medium leading-5">
                        {p.title}
                      </span>
                      <span className="mt-0.5 shrink-0 pr-2">
                        <ChevronDown open={open} />
                      </span>
                    </button>
                    {open ? (
                      <div className="space-y-3 px-3 pb-3.5 pr-10">
                        {p.sections.map((sec) => (
                          <div key={sec.label}>
                            <p className="text-[13px] leading-5">{sec.label}</p>
                            <p className="text-[13px] leading-5 text-[#4a4a4a]">
                              {sec.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="px-3 pb-3.5 text-[13px] leading-5">
                        {p.sections.map((x) => x.label).join(", ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-[13px] leading-5 text-[#4a4a4a]">
              Why do apps need data access? Check the developer&rsquo;s{" "}
              <a href="#" className="underline underline-offset-2">
                privacy policy
              </a>
              .
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="rounded-full bg-[#ebebeb] px-3.5 py-2.25 text-[13px] font-medium transition-colors hover:bg-[#e0e0e0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={installApp}
            disabled={!identityVerified || installed || loading || saving}
            className={`rounded-full px-3.5 py-2.25 text-[13px] font-medium ${
              identityVerified && !installed
                ? "bg-[#1a1a1a] text-white hover:bg-black"
                : "cursor-not-allowed bg-[#e3e3e3] text-[#b5b5b5]"
            }`}
          >
            {installed ? "Installed" : saving ? "Installing..." : "Install"}
          </button>
        </div>
      </div>
    </div>
  );
}
