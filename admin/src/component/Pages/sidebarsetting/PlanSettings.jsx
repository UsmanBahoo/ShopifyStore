import { useEffect, useState } from "react";
import {
  clearSession,
  deleteStoreRequest,
  getActiveStoreId,
  listStoresRequest,
  setActiveStoreId,
} from "../../../lib/api";
import { useNavigate } from "react-router-dom";

const PlusIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M10 4v12M4 10h12" />
  </svg>
);

const MicIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="7.5" y="2.5" width="5" height="9" rx="2.5" />
    <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" />
  </svg>
);

const WaveIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M4 8v4M7 5v10M10 7v6M13 4v12M16 8v4" />
  </svg>
);

const PanelIcon = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <rect x="3" y="3.5" width="14" height="13" rx="3" />
    <path d="M12 3.5v13" />
  </svg>
);

export default function PlanPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [storeId, setStoreId] = useState(getActiveStoreId);
  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(true);
  const [planError, setPlanError] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    listStoresRequest()
      .then(({ stores, activeStoreId }) => {
        if (!active) return;
        const selectedStoreId = getActiveStoreId() || activeStoreId;
        const store =
          stores.find((item) => item._id === selectedStoreId) ||
          stores.find((item) => item._id === activeStoreId);
        if (!store?.plan?.name || !store.plan.status) {
          throw new Error("Plan details are unavailable for this store.");
        }
        setStoreId(store?._id || activeStoreId);
        setPlan(store.plan);
      })
      .catch((requestError) => {
        if (active) setPlanError(requestError.message || "Could not load plan details.");
      })
      .finally(() => {
        if (active) setPlanLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const closeModal = () => {
    setOpen(false);
    setReviewed(false);
    setError("");
  };

  const handleDelete = async () => {
    if (!storeId || deleting) return;
    setDeleting(true);
    setError("");
    try {
      const result = await deleteStoreRequest(storeId);
      if (result.accountDeleted) {
        clearSession();
        navigate("/signup", { replace: true });
      } else {
        setActiveStoreId(result.activeStoreId);
        window.location.reload();
      }
    } catch (requestError) {
      setError(requestError.message || "Could not delete store.");
      setDeleting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-white text-neutral-900">
      <main className="mx-auto w-full max-w-196.25 px-4 pt-12">
        <h1 className="text-[26px] font-medium tracking-tight">Plan</h1>

        {/* Plan details header */}
        <div className="mt-10 flex items-center justify-between">
          <h2 className="text-[15px] font-medium">Plan details</h2>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-full bg-red-100 px-3 py-1.5 text-[13px] font-medium text-red-900 transition hover:bg-red-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            Delete store
          </button>
        </div>

        {/* Plan card */}
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-4 py-4 shadow-sm">
          {plan ? (
            <>
              <span className="text-[15px] font-medium">{plan.name}</span>
              <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[13px] text-neutral-700">
                {plan.status === "development" ? "Development store" : plan.status}
              </span>
            </>
          ) : (
            <span role={planError ? "alert" : undefined} className="text-sm text-neutral-600">
              {planError || (planLoading ? "Loading plan details..." : "Plan details unavailable.")}
            </span>
          )}
        </div>

        <p className="mt-8 text-center text-[13px] text-neutral-600">
          View{" "}
          <a href="#" className="underline underline-offset-2 hover:text-neutral-900">
            terms of service
          </a>{" "}
          and{" "}
          <a href="#" className="underline underline-offset-2 hover:text-neutral-900">
            privacy policy
          </a>
        </p>
      </main>

      {/* Bottom floating Sidekick bar */}
      <div className="fixed bottom-2 left-1/2 w-94 max-w-[calc(100%-1rem)] -translate-x-1/2">
        <div className="flex h-12.5 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-3 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
          <div className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-indigo-700 text-[11px] text-white">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="6.5" cy="10" r="2.5" />
              <circle cx="13.5" cy="10" r="2.5" />
              <path d="M9 10h2" />
            </svg>
          </div>

          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Work with Sidekick"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
          />

          <div className="flex items-center gap-3 text-neutral-700">
            <button type="button" aria-label="Add" className="hover:text-black"><PlusIcon /></button>
            <button type="button" aria-label="Dictate" className="hover:text-black"><MicIcon /></button>
            <button type="button" aria-label="Voice" className="hover:text-black"><WaveIcon /></button>
            <span className="h-4 w-px bg-neutral-300" />
            <button type="button" aria-label="Toggle panel" className="hover:text-black"><PanelIcon /></button>
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-155 rounded-2xl bg-white p-4 shadow-xl"
          >
            <div className="flex items-center justify-between px-1 py-1">
              <h3 id="delete-title" className="text-[15px] font-semibold">
                Review before deleting store
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 hover:bg-neutral-100"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </div>

            <p className="mt-5 px-1 text-[14px] font-bold leading-5">
              Deleting this store will immediately remove your access to this store. This action
              cannot be undone.
            </p>

            {error && <p role="alert" className="mt-3 px-1 text-sm text-red-600">{error}</p>}

            <div className="mt-6 flex items-center justify-between gap-3 px-1">
              <label className="flex cursor-pointer items-center gap-2 text-[14px]">
                <input
                  type="checkbox"
                  checked={reviewed}
                  onChange={(e) => setReviewed(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-400 accent-neutral-900"
                />
                I've reviewed the information above
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-[13px] font-medium shadow-sm hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!reviewed || deleting || !storeId}
                  onClick={handleDelete}
                  className="rounded-full bg-red-600 px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-white"
                >
                  {deleting ? "Deleting..." : "Delete store"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}