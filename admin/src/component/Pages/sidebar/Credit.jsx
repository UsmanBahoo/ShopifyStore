import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";

function ShopifyBag({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M15.3 3.2c-.1 0-.2.1-.3.1l-.9.3c-.3-.9-.8-1.7-1.7-1.7h-.1c-.3-.3-.6-.5-1-.5-2.4 0-3.5 3-3.9 4.5l-1.7.5c-.5.2-.5.2-.6.7L3.8 20.3 15.7 22.5l6.4-1.4S15.4 3.3 15.3 3.2zm-2.5 1.1l-2 .6c.4-1.5 1.1-2.2 1.7-2.5.2.5.3 1.2.3 1.9zm-1.4-2.4c.1 0 .2.1.3.2-.8.4-1.6 1.3-2 3.1l-1.6.5c.4-1.4 1.4-3.8 3.3-3.8zm.5 11.2c-.1-.1-.9-.5-1.9-.4-1.5.1-1.5 1-1.5 1.2.1 1.3 3.5 1.6 3.7 4.6.1 2.4-1.3 4-3.3 4.1-2.4.2-3.7-1.3-3.7-1.3l.5-2.1s1.3 1 2.4.9c.7 0 1-.6.9-1-.1-1.7-2.9-1.6-3.1-4.4-.1-2.3 1.4-4.7 4.8-4.9 1.3-.1 2 .2 2 .2l-.8 3.1z" />
    </svg>
  );
}

function CardIllustration() {
  return (
    <div className="relative h-72.5 w-55 shrink-0 select-none">
      {/* Back card */}
      <div className="absolute left-0 top-0 h-58.5 w-36.75 rounded-xl bg-linear-to-b from-[#a8e6c3] to-[#8fdcae] shadow-sm">
        {/* chip */}
        <div className="absolute left-18 top-7.25 h-5.5 w-6 rounded-sm border border-gray-400/70 bg-gray-200/80">
          <div className="absolute inset-x-0 top-1/2 h-px bg-gray-400/70" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-gray-400/70" />
        </div>
        <ShopifyBag className="absolute bottom-3 left-3 h-5 w-5 text-[#1a1a1a]" />
      </div>

      {/* Front card */}
      <div className="absolute left-13 top-12.5 h-56.75 w-36 overflow-hidden rounded-xl bg-linear-to-b from-[#a8e6c3] to-[#8fdcae] shadow-md">
        {/* mag stripe */}
        <div className="absolute inset-y-0 left-3 w-5.5 bg-[#2b2b2b]" />

        {/* VISA */}
        <div className="absolute right-2.5 top-2.5 text-right leading-none">
          <div className="text-[19px] font-black italic tracking-tight text-white/70">VISA</div>
          <div className="mt-0.5 text-[6px] text-gray-600">Business</div>
        </div>

        {/* name */}
        <div className="absolute left-11 top-12.5 text-[11.5px] leading-4 tracking-wide text-gray-800">
          USMAN
          <br />
          BAHOO
        </div>

        {/* number */}
        <div className="absolute left-11 top-19.5 flex flex-col gap-0.75 font-mono text-[13px] leading-none text-gray-800">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-11 rounded-xs border-b border-r border-gray-700/60 px-0.5 py-0.5"
            >
              5555
            </span>
          ))}
        </div>

        {/* expiry + cvv */}
        <div className="absolute left-11 top-40 flex gap-3.5 text-[6px] leading-2 text-gray-800">
          <div className="text-[4px] font-bold leading-1.25">
            EXP.
            <br />
            DATE
          </div>
          <div>07/24</div>
        </div>
        <div className="absolute left-11 top-42.75 flex gap-3.5 text-[6px] leading-2 text-gray-800">
          <div className="text-[4px] font-bold leading-1.25">
            SECURITY
            <br />
            CODE
          </div>
          <div className="pl-0.5">224</div>
        </div>

        {/* contactless */}
        <svg viewBox="0 0 24 24" className="absolute bottom-2.5 right-2 h-4 w-4 text-gray-800" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 7c2.5 3 2.5 7 0 10" />
          <path d="M11 5c3.5 4.5 3.5 9.5 0 14" />
          <path d="M16 3c4.5 6 4.5 12 0 18" />
        </svg>

        {/* bottom notch */}
        <div className="absolute -bottom-2.5 left-1/2 h-3.5 w-11 -translate-x-1/2 rounded-full bg-white" />
      </div>
    </div>
  );
}

export default function ShopifyCredit() {
  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/billing/credit")
      .then((result) => {
        if (active) setJoined(Boolean(result.waitlistJoined));
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Credit status could not be loaded");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateWaitlist = async () => {
    setSaving(true);
    setError("");
    try {
      const result = await apiRequest("/billing/credit/waitlist", { method: "POST" });
      setJoined(Boolean(result.waitlistJoined));
    } catch (saveError) {
      setError(saveError.message || "Could not join the Credit waitlist");
    } finally {
      setSaving(false);
    }
  };

  const waitlistText = (
    <p className="text-[13px] leading-5 text-[#303030]">
      Join the waitlist and be notified if your business is eligible to apply. Learn more
      about Shopify Credit{" "}
      <a href="#" className="underline underline-offset-2">
        eligibility requirements
      </a>
      .
    </p>
  );

  return (
    <div className="relative min-h-screen bg-white font-sans text-[#303030] antialiased">
      <div className="mx-auto max-w-196.5 px-4 pb-32 pt-15.5">
        <h1 className="text-[26px] font-medium tracking-tight text-[#1a1a1a]">Shopify Credit</h1>
        {error && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-[13px] text-red-700">
            {error}
          </p>
        )}

        {/* Main card */}
        <section className="mt-7 rounded-[20px] border border-gray-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-between">
            {/* Left */}
            <div className="w-full md:w-75 md:shrink-0">
              <h2 className="text-[22px] font-medium leading-7 tracking-tight text-[#1a1a1a]">
                Up to 3% cashback and two convenient ways to pay
              </h2>
              <p className="mt-5 text-[13px] leading-5 text-[#303030]">
                Pay your full statement balance in 1 month without fees, or pay over 10 months from
                sales for a fee. Earn up to 3% cashback on all eligible marketing, fulfillment, and
                wholesale spend.<sup className="text-[8px]">1</sup>
              </p>

              {joined ? (
                /* Success state */
                <div className="mt-6">
                  {waitlistText}
                  <div
                    role="status"
                    className="mt-4 rounded-2xl bg-[#e3f9d3] px-5 py-3.5 text-[13px] leading-5 text-[#2d5a16]"
                  >
                    <p className="flex items-center gap-2 font-semibold text-[#1a1a1a]">
                      <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" aria-hidden="true">
                        <circle cx="8" cy="8" r="8" fill="#3fb618" />
                        <path
                          d="m4.6 8.3 2.2 2.2 4.6-4.9"
                          fill="none"
                          stroke="#fff"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      You’ve been added to the list
                    </p>
                    <p className="mt-0.5">
                      You’ll be notified if your business becomes eligible to apply.
                    </p>
                  </div>
                </div>
              ) : (
                /* Waitlist box */
                <div className="mt-6 rounded-xl border border-gray-300 bg-white px-6 py-6.5 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  {waitlistText}
                  <button
                    type="button"
                    onClick={updateWaitlist}
                    disabled={loading || saving}
                    className="mt-2.5 h-7 w-full rounded-full bg-linear-to-b from-[#3a3a3a] to-[#1a1a1a] text-[12px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition hover:from-[#2e2e2e] hover:to-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
                  >
                    {saving ? "Joining..." : "Join waitlist"}
                  </button>
                </div>
              )}
            </div>

            {/* Right */}
            <div className="flex flex-1 items-start justify-center md:pl-10 md:pt-6">
              <CardIllustration />
            </div>
          </div>
        </section>

        {/* Footnotes */}
        <div className="mt-3.5 space-y-4.5 px-4 text-[12px] leading-4.5 text-[#4a4a4a]">
          <p>
            <sup className="-ml-2 mr-0.75 text-[8px]">1</sup>
            Shopify Credit is a pay-in-full card. By default, you’re opted in to paying your full
            statement balance by an automatic debit from your designated bank account within 1 month
            to avoid fees. You have the option to switch to daily payments from a percentage of your
            sales or from your payouts by your payment processor and can take up to 10 months to pay
            your full statement balance, for a fee. If your full payment is not received within 10
            months, a 2% monthly late fee will apply to your past-due balance.
          </p>
          <p>
            Shopify partners with Stripe Payments Company and Celtic Bank for Shopify Credit. Card
            products are issued by Celtic Bank and are subject to credit approval. See the{" "}
            <a href="#" className="underline underline-offset-2">
              Issuing Bank Terms
            </a>{" "}
            and{" "}
            <a href="#" className="underline underline-offset-2">
              Shopify Credit Program Terms
            </a>
            .
          </p>
        </div>
      </div>

      {/* Sidekick bar */}
      <div className="fixed bottom-2.5 left-1/2 w-[calc(100%-2rem)] max-w-94 -translate-x-1/2">
        <div className="flex h-13 items-center gap-3 rounded-full border border-gray-200 bg-white px-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-700">
            <div className="h-3 w-4 rounded-full border-2 border-white" />
          </div>
          <span className="flex-1 text-[13px] text-gray-500">Work with Sidekick</span>
          <button type="button" aria-label="Add" className="text-lg leading-none text-gray-600">
            +
          </button>
          <button type="button" aria-label="Voice" className="text-gray-600">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="9" y="3" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0014 0M12 18v3" />
            </svg>
          </button>
          <span className="h-5 w-px bg-gray-300" />
          <button type="button" aria-label="Toggle panel" className="text-gray-700">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="M14 4v16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}