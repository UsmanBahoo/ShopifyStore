import React from "react";

const Svg = ({ children, className = "h-4 w-4", sw = 1.6 }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const card =
  "rounded-2xl bg-white shadow-[0_1px_0_rgba(26,26,26,.07),0_0_0_1px_rgba(0,0,0,.05)]";

// column layout shared by header + rows
const cols = "grid grid-cols-[304px_144px_191px_157px_1fr] px-3";

// swap this for real data; empty array shows the "No results" state
const payments = [];
const total = 0;

export default function Payments() {
  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030]">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-[#e3e3e3] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-gradient-to-br from-[#5fd3b0] to-[#6f8cf0] text-white">
            <Svg className="h-3.5 w-3.5" sw={1.8}>
              <path d="M6 4 3.5 6.5 5.5 8.5 7 7.5V15h6V7.5l1.5 1 2-2L14 4l-2 1.5h-4L6 4Z" />
            </Svg>
          </span>
          <h1 className="text-[17px] font-semibold">Collective</h1>
        </div>
        <button aria-label="More" className="text-neutral-400 hover:text-neutral-600">
          <Svg sw={2.6}><path d="M4.5 10h.01M10 10h.01M15.5 10h.01" /></Svg>
        </button>
      </header>

      <main className="mx-auto max-w-[950px] px-4 pb-10 pt-8">
        <h2 className="mb-8 text-[20px] font-semibold tracking-tight">Payments</h2>

        {/* Reports */}
        <section className="mb-10 grid gap-4 md:grid-cols-[327px_1fr] md:gap-0">
          <div className="pr-8">
            <h3 className="mb-2 text-[13px] font-semibold">Reports</h3>
            <p className="text-[13px] leading-5 text-[#616161]">
              Create reports for Collective orders, to get a deeper understanding of the status of your supplier payments.
            </p>
          </div>

          <div className={`${card} p-4`}>
            <p className="text-[13px]">Collective reports are available to Standard and Advanced plan users.</p>
            <button className="my-3 rounded-lg border border-neutral-300/70 bg-white px-3 py-1.5 text-[12.5px] font-medium shadow-[0_1px_0_rgba(26,26,26,.07)] hover:bg-neutral-50">
              Compare plans
            </button>
            <p className="mt-2 text-[13px]">
              Learn more about{" "}
              <a href="#" className="text-[#005bd3] underline underline-offset-2">reports</a>
            </p>
          </div>
        </section>

        {/* Order payments */}
        <h3 className="mb-3 text-[13px] font-semibold">Order payments</h3>
        <section className={`${card} overflow-hidden`}>
          <div className="overflow-x-auto">
            <div className="min-w-[900px]">
              {/* Total */}
              <div className="flex items-center justify-between px-3 py-3.5 text-[13px] font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)} USD</span>
              </div>

              {/* Column headers */}
              <div className={`${cols} border-b border-[#e3e3e3] bg-[#f7f7f7] py-2.5 text-[12px] font-medium text-[#616161]`}>
                <span>Payment date</span>
                <span>Order</span>
                <span>Supplier</span>
                <span>Status</span>
                <span>Total</span>
              </div>

              {/* Rows */}
              {payments.length === 0 ? (
                <div className="py-3.5 text-center text-[13px] text-[#4a4a4a]">No results</div>
              ) : (
                payments.map((p) => (
                  <div key={p.id} className={`${cols} border-b border-[#ebebeb] py-3 text-[13px]`}>
                    <span>{p.date}</span>
                    <span>{p.order}</span>
                    <span>{p.supplier}</span>
                    <span>{p.status}</span>
                    <span>{p.total}</span>
                  </div>
                ))
              )}

              {/* Footer */}
              <div className="border-t border-[#e3e3e3] bg-[#f7f7f7] py-2.5 text-center text-[13px] text-[#616161]">
                Showing {payments.length} of {payments.length} results
              </div>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-[12.5px]">
          Learn more about{" "}
          <a href="#" className="text-[#005bd3] underline underline-offset-2">payments</a>
        </p>
      </main>
    </div>
  );
}
