import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ArrowUp, X } from "lucide-react";
import cardImage from "../../../assets/Card.Svg";
import {
  getStoreOnboardingRequest,
  updateStoreOnboardingRequest,
} from "../../../lib/api";

function CircularProgress({ completed, total }) {
  const pct = total > 0 ? completed / total : 0;
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);

  return (
    <svg width="20" height="20" viewBox="0 0 20 20" className="shrink-0">
      <circle cx="10" cy="10" r={radius} fill="none" stroke="#E5E7EB" strokeWidth="2" />
      <circle
        cx="10"
        cy="10"
        r={radius}
        fill="none"
        stroke="#111827"
        strokeWidth="2"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 10 10)"
      />
    </svg>
  );
}

function BoxSVG({ className }) {
  return (
    <svg viewBox="0 0 180 160" className={className} xmlns="http://www.w3.org/2000/svg">
      <g>
        <polygon points="30,60 95,30 160,60 95,90" fill="#f3f4f6" stroke="#d1d5db" />
        <polygon points="30,60 95,90 95,150 30,120" fill="#e5e7eb" stroke="#d1d5db" />
        <polygon points="160,60 95,90 95,150 160,120" fill="#ffffff" stroke="#d1d5db" />
        <circle cx="60" cy="105" r="12" fill="#dc2626" opacity="0.85" />
        <circle cx="115" cy="115" r="11" fill="#16a34a" opacity="0.85" />
        <rect x="45" y="130" width="30" height="10" rx="2" fill="#111827" opacity="0.8" />
        <rect x="100" y="60" width="28" height="16" rx="2" fill="#fff" stroke="#d1d5db" />
      </g>
    </svg>
  );
}

function MapSVG({ className }) {
  return (
    <svg viewBox="0 0 200 160" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="180" height="140" rx="14" fill="#5eead4" />
      <path
        d="M30 130 Q 80 60 130 80 T 180 40"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4"
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
      <circle cx="170" cy="45" r="6" fill="#0f766e" />
      <polygon points="170,35 178,50 162,50" fill="#0f766e" />
      <rect x="30" y="90" width="30" height="40" rx="4" fill="#0f766e" opacity="0.85" />
      <circle cx="45" cy="130" r="14" fill="#111827" opacity="0.9" />
    </svg>
  );
}

function JacketSVG({ className }) {
  return (
    <svg viewBox="0 0 200 160" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect
        x="20"
        y="20"
        width="110"
        height="130"
        rx="6"
        fill="#f5f5f4"
        stroke="#e7e5e4"
        transform="rotate(-6 75 85)"
      />
      <path d="M110 30 L140 45 L150 60 L135 70 L130 60 L125 150 L85 150 L85 45 Z" fill="#3f2e28" />
      <path d="M85 45 L60 55 L68 75 L85 65 Z" fill="#3f2e28" />
      <circle cx="60" cy="60" r="10" fill="#1c1917" opacity="0.8" />
    </svg>
  );
}

function TaskCard({ children, className = "", taskId, dismissedCards, onDismiss }) {
  if (dismissedCards.includes(taskId)) return null;

  return (
    <div
      className={`group relative bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 flex flex-col justify-between min-h-85 ${className}`}
    >
      <button
        type="button"
        aria-label="Dismiss task card"
        onClick={() => onDismiss(taskId)}
        className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 text-neutral-500 opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto hover:bg-neutral-200"
      >
        <X className="w-4 h-4" />
      </button>
      {children}
    </div>
  );
}

function TaskCardsRow({ dismissedCards, completedTasks, onDismiss, onComplete, navigate }) {
  const openCard = (taskId, path) => {
    onComplete(taskId);
    navigate(path);
  };

  return (
    <div className="w-full pb-16 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1 */}
        <TaskCard taskId="shipping-rates" dismissedCards={dismissedCards} onDismiss={onDismiss}>
          <div>
            <h3 className="text-lg font-semibold text-neutral-900">
              Review shipping rates
            </h3>
            <p className="text-sm text-neutral-500 mt-1">
              Look over the defaults set up for you based on your location.
            </p>
          </div>

          <div className="flex-1 flex items-center justify-center py-4">
            <BoxSVG className="w-40 h-36" />
          </div>

          <button
            type="button"
            onClick={() => openCard("shipping-rates", "/settings")}
            className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit"
          >
            Review rates
          </button>
        </TaskCard>

        {/* Card 2 */}
        <TaskCard taskId="b2b" dismissedCards={dismissedCards} onDismiss={onDismiss}>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CircularProgress
                completed={completedTasks.includes("b2b") ? 8 : 4}
                total={8}
              />
              <span className="text-sm text-neutral-600">
                {completedTasks.includes("b2b") ? "8" : "4"} of 8 tasks completed
              </span>
            </div>
            <h3 className="text-lg font-semibold text-neutral-900">
              Sell B2B and DTC, in one place
            </h3>
            <p className="text-sm text-neutral-500 mt-1">
              Next task: Sell B2B and DTC, all in one place
            </p>
          </div>

          <div className="flex-1 flex items-center justify-center py-4">
            <MapSVG className="w-40 h-36 rounded-xl" />
          </div>

          <button
            type="button"
            onClick={() => openCard("b2b", "/collective-settings")}
            className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit"
          >
            Resume
          </button>
        </TaskCard>

        {/* Card 3 */}
        <TaskCard taskId="collective" dismissedCards={dismissedCards} onDismiss={onDismiss}>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CircularProgress
                completed={completedTasks.includes("collective") ? 1 : 0}
                total={1}
              />
              <span className="text-sm text-neutral-600">
                {completedTasks.includes("collective") ? "1" : "0"} tasks completed
              </span>
            </div>
            <h3 className="text-lg font-semibold text-neutral-900">
              Start dropshipping with Shopify Collective
            </h3>
            <p className="text-sm text-neutral-500 mt-1">
              Source products from suppliers and sell without managing stock.
            </p>
          </div>

          <div className="flex-1 flex items-center justify-center py-4">
            <JacketSVG className="w-40 h-36" />
          </div>

          <button
            type="button"
            onClick={() => openCard("collective", "/suppliers")}
            className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit"
          >
            Resume
          </button>
        </TaskCard>
      </div>
    </div>
  );
}

export default function HomeWithOnboarding() {
  const navigate = useNavigate();
  const [store, setStore] = useState({ name: "Your store", handle: "your-store" });
  const [dismissedCards, setDismissedCards] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [needsStoreSetup, setNeedsStoreSetup] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getStoreOnboardingRequest()
      .then((data) => {
        if (!active) return;
        setStore(data.store || { name: "Your store", handle: "your-store" });
        setDismissedCards(data.dismissedCards || []);
        setCompletedTasks(data.completedTasks || []);
        setNeedsStoreSetup(Boolean(data.needsStoreSetup));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const saveOnboarding = async (nextDismissed, nextCompleted) => {
    if (needsStoreSetup) return;
    setSaving(true);
    try {
      const data = await updateStoreOnboardingRequest({
        dismissedCards: nextDismissed,
        completedTasks: nextCompleted,
      });
      setStore(data.store || store);
      setDismissedCards(data.dismissedCards || nextDismissed);
      setCompletedTasks(data.completedTasks || nextCompleted);
    } catch (error) {
      console.error("Could not save onboarding state:", error);
    } finally {
      setSaving(false);
    }
  };

  const dismissCard = (taskId) => {
    if (dismissedCards.includes(taskId)) return;
    const next = [...dismissedCards, taskId];
    setDismissedCards(next);
    saveOnboarding(next, completedTasks);
  };

  const completeTask = (taskId) => {
    if (completedTasks.includes(taskId)) return;
    const next = [...completedTasks, taskId];
    setCompletedTasks(next);
    saveOnboarding(dismissedCards, next);
  };

  const openTask = (taskId, path) => {
    completeTask(taskId);
    navigate(path);
  };

  const submitPrompt = () => {
    const query = prompt.trim().toLowerCase();
    if (!query) return;
    if (query.includes("payment")) openTask("payments", "/payments");
    else if (query.includes("domain")) openTask("custom-domain", "/settings");
    else if (query.includes("ship")) openTask("shipping-rates", "/settings");
    else openTask("store-design", "/online-store");
  };

  return (
    <div className="min-h-screen w-full bg-neutral-50 flex flex-col">
      {/* Top banner */}
      <div className="flex justify-end p-6">
        <div className="flex items-center bg-neutral-900 text-white rounded-full overflow-hidden text-sm">
          <div className="flex items-center gap-2 px-4 py-2">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span>Get 3 months for $1/month</span>
          </div>
          <button
            type="button"
            onClick={() => navigate("/settings")}
            className="px-4 py-2 font-semibold hover:bg-neutral-800 transition-colors"
          >
            Select a plan
          </button>
        </div>
      </div>

      {/* Hero section */}
      <div className="flex flex-col items-center justify-center px-4 pt-6 pb-16">
        {/* Dashed icon box */}
        {/* Hero section */}
      <section className="relative mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
        <div className="relative z-10 flex items-center gap-2 border-b border-gray-800 bg-black px-3 py-2">
          {/* Title and URL Bar */}
          <div className="mx-1 flex min-w-0 flex-1 items-center justify-start gap-2">
            <div className="flex min-w-35 items-center gap-2 rounded-full border border-gray-300 bg-white px-3 py-1 text-xs text-gray-600">
              {store.name}
            </div>
            <div className="w-full max-w-md truncate rounded-full border border-gray-300 bg-white px-3 py-1 text-xs text-gray-600">
              {store.handle}.myshopify.com
            </div>
          </div>
        </div>

        <div className="relative min-h-50 overflow-hidden">
          <img
            className="absolute inset-0 h-full w-full object-cover object-left"
            src={cardImage}
            alt=""
          />
          <div className="relative z-10 flex min-h-50 items-center p-4">
            <div className="max-w-xs rounded-xl border border-gray-100 bg-white p-4 shadow-md">
              <h1 className="text-xl font-bold text-gray-900 mb-1.5">
                Generated test data
              </h1>
              <p className="text-xs text-gray-600 leading-relaxed mb-3">
                A theme and populated test store by Shopify to help you test commerce primitives.
              </p>
              <button className="bg-black text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-800 transition-colors">
                Shop products
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-10 border-t border-gray-300 bg-gray-200 px-4 py-3">
          <h2 className="text-base font-semibold text-gray-800">
            Featured products
          </h2>
        </div>
      </section>

        {/* Heading */}
        <div className="text-center mb-6 py-5">
          <p className="text-xl text-neutral-500">Your online store is starting to take shape</p>
          <p className="text-2xl font-semibold text-neutral-900">
            What do you want to work on next?
          </p>
        </div>

        {/* Input bar */}
        <div className="w-full max-w-xl flex items-center bg-white rounded-full border border-neutral-200 shadow-sm px-4 py-3">
          <span className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center mr-3 text-xs">
            😊
          </span>
          <input
            type="text"
            placeholder="Help me choose a theme"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") submitPrompt();
            }}
            className="flex-1 bg-transparent outline-none text-neutral-500 placeholder-neutral-400"
          />
          <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-neutral-100 transition-colors mr-1">
            <Plus className="w-4 h-4 text-neutral-500" />
          </button>
          <button
            type="button"
            onClick={submitPrompt}
            disabled={saving}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 disabled:opacity-50"
          >
            <ArrowUp className="w-4 h-4 text-neutral-400" />
          </button>
        </div>
      </div>

      {/* Onboarding cards grid */}
      <div className="w-full pb-16 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Choose your store design */}
          <div className={`group relative bg-white rounded-2xl shadow-sm p-6 flex flex-col justify-between min-h-85 overflow-hidden ${dismissedCards.includes("store-design") ? "hidden" : ""}`}>
            <button
              type="button"
              aria-label="Dismiss store design card"
              onClick={() => dismissCard("store-design")}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 text-neutral-500 opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto hover:bg-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Choose your store design
              </h3>
              <p className="text-sm text-neutral-500 mt-1">
                Pick a theme that fits your brand, then customize from there.
              </p>
            </div>

            <div className="relative h-40 flex items-center justify-center my-4">
              {/* left photo card */}
              <div className="absolute left-8 w-28 h-36 rounded-xl overflow-hidden rotate-[-8deg] shadow-md bg-linear-to-b from-sky-200 to-amber-100" />
              {/* right red card */}
              <div className="absolute right-8 w-28 h-36 rounded-xl overflow-hidden rotate-[8deg] shadow-md bg-orange-600 flex items-center justify-center">
                <span className="text-white text-3xl font-black italic">CH</span>
              </div>
              {/* center theme editor card */}
              <div className="relative w-32 h-36 rounded-xl bg-white border border-dashed border-neutral-300 shadow-lg flex flex-col items-center justify-center gap-2">
                <div className="flex flex-col gap-1.5">
                  <span className="w-6 h-1.5 rounded bg-neutral-300" />
                  <span className="w-6 h-1.5 rounded bg-neutral-300" />
                  <span className="w-6 h-1.5 rounded bg-neutral-300" />
                </div>
                <div className="w-10 h-10 rounded-lg bg-neutral-800 text-white flex items-center justify-center text-sm font-semibold">
                  Aa
                </div>
              </div>
            </div>

            <button type="button" onClick={() => openTask("store-design", "/online-store")} className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit">
              Choose theme
            </button>
          </div>

          {/* Set up payments */}
          <div className={`group relative bg-white rounded-2xl shadow-sm p-6 flex flex-col justify-between min-h-85 overflow-hidden ${dismissedCards.includes("payments") ? "hidden" : ""}`}>
            <button
              type="button"
              aria-label="Dismiss payments card"
              onClick={() => dismissCard("payments")}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 text-neutral-500 opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto hover:bg-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Set up payments
              </h3>
              <p className="text-sm text-neutral-500 mt-1">
                Choose a payment provider to let customers pay by card or
                digital wallet.
              </p>
            </div>

            <div className="relative h-40 flex items-center justify-center my-4">
              <div className="absolute left-10 w-24 h-16 rounded-lg bg-white border border-neutral-200 shadow-md -rotate-6 flex items-center justify-center gap-0.5 px-2">
                <span className="text-blue-600 font-black text-sm">P</span>
                <span className="text-blue-500 font-bold text-sm">Pay</span>
                <span className="text-sky-400 font-bold text-sm">Pal</span>
              </div>
              <div className="absolute w-28 h-16 rounded-lg bg-blue-700 shadow-lg flex items-center justify-center">
                <span className="text-white font-black italic text-lg tracking-wide">
                  VISA
                </span>
              </div>
              <div className="absolute right-6 w-24 h-16 rounded-lg bg-neutral-900 shadow-md rotate-6 flex items-center justify-center gap-[-4px]">
                <span className="w-6 h-6 rounded-full bg-red-500 -mr-2" />
                <span className="w-6 h-6 rounded-full bg-orange-400 opacity-90" />
              </div>
            </div>

            <button type="button" onClick={() => openTask("payments", "/payments")} className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit">
              Activate payments
            </button>
          </div>

          {/* Name your store */}
          <div className={`group relative bg-white rounded-2xl shadow-sm p-6 flex flex-col justify-between min-h-75 overflow-hidden ${dismissedCards.includes("store-name") ? "hidden" : ""}`}>
            <button
              type="button"
              aria-label="Dismiss store name card"
              onClick={() => dismissCard("store-name")}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 text-neutral-500 opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto hover:bg-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Name your store
              </h3>
              <p className="text-sm text-neutral-500 mt-1">
                Customers will see this across your storefront, emails, and
                checkout.
              </p>
            </div>

            <div className="flex items-center justify-center my-4">
              <div className="w-52 h-28 rounded-xl bg-neutral-900 shadow-lg -rotate-3 flex flex-col items-center justify-center relative overflow-hidden">
                <span className="text-white font-black text-2xl tracking-wide">
                  HELLO
                </span>
                <span className="text-white text-[10px] tracking-widest mt-0.5">
                  MY NAME IS
                </span>
                <div className="absolute bottom-0 w-full h-9 bg-linear-to-r from-sky-200 via-fuchsia-200 to-amber-100 opacity-70" />
              </div>
            </div>

            <button type="button" onClick={() => openTask("store-name", "/settings")} className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit">
              Add name
            </button>
          </div>

          {/* Get a custom domain */}
          <div className={`group relative bg-white rounded-2xl shadow-sm p-6 flex flex-col justify-between min-h-75 overflow-hidden ${dismissedCards.includes("custom-domain") ? "hidden" : ""}`}>
            <button
              type="button"
              aria-label="Dismiss custom domain card"
              onClick={() => dismissCard("custom-domain")}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 text-neutral-500 opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto hover:bg-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <p className="text-xs text-neutral-400">Get $20 back</p>
              <h3 className="text-lg font-semibold text-neutral-900 mt-1">
                Get a custom domain
              </h3>
              <p className="text-sm text-neutral-500 mt-1">
                Give your store a branded URL that's easy to find, trust, and
                remember.
              </p>
            </div>

            <div className="relative h-28 my-4 flex items-center justify-center">
              <div
                className="w-full h-24 rounded-lg border border-neutral-200 bg-white shadow-sm"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #f1f1f1 1px, transparent 1px), linear-gradient(to bottom, #f1f1f1 1px, transparent 1px)",
                  backgroundSize: "10px 10px",
                }}
              >
                <div className="mx-4 mt-3 flex items-center bg-white border border-neutral-200 rounded-full px-3 py-1.5 shadow-sm w-40 text-xs text-neutral-400">
                  <span className="w-16 h-1.5 bg-neutral-200 rounded mr-1" />
                  .myshopify.com
                </div>
              </div>
              <svg
                className="absolute bottom-0 right-4 w-8 h-8 text-neutral-800"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M3 2l18 8-8 2-2 8-8-18z" />
              </svg>
            </div>

            <button type="button" onClick={() => openTask("custom-domain", "/settings")} className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit">
              Set up domain
            </button>
          </div>

          {/* Review shipping rates */}
          <div className={`group relative bg-white rounded-2xl shadow-sm p-6 flex flex-col justify-between min-h-75 overflow-hidden ${dismissedCards.includes("shipping-rates") ? "hidden" : ""}`}>
            <button
              type="button"
              aria-label="Dismiss shipping rates card"
              onClick={() => dismissCard("shipping-rates")}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 text-neutral-500 opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto hover:bg-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">
                Review shipping rates
              </h3>
              <p className="text-sm text-neutral-500 mt-1">
                Look over the defaults set up for you based on your location.
              </p>
            </div>

            <div className="flex items-center justify-center my-4">
              <div className="relative w-28 h-24">
                <div className="absolute inset-0 bg-neutral-200 rounded-md rotate-3" />
                <div className="absolute inset-0 bg-white border border-neutral-300 rounded-md shadow-md -rotate-2 flex flex-wrap items-center justify-center gap-1 p-2">
                  <span className="w-6 h-6 rounded-full bg-lime-300 text-[7px] flex items-center justify-center font-bold">
                    ★
                  </span>
                  <span className="w-6 h-6 rounded-full bg-neutral-800 text-[7px]" />
                  <span className="w-8 h-3 bg-neutral-800" />
                  <span className="w-6 h-6 rounded-full bg-white border border-neutral-300" />
                </div>
              </div>
            </div>

            <button type="button" onClick={() => openTask("shipping-rates", "/settings")} className="self-start bg-neutral-100 hover:bg-neutral-200 transition-colors text-neutral-900 text-sm font-medium rounded-full px-4 py-2 w-fit">
              Review rates
            </button>
          </div>
        </div>
      </div>

      {/* Task cards row (added) */}
      <TaskCardsRow
        dismissedCards={dismissedCards}
        completedTasks={completedTasks}
        onDismiss={dismissCard}
        onComplete={completeTask}
        navigate={navigate}
      />
    </div>
  );
}