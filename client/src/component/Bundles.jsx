import { useRef } from "react";
import { ChevronLeft, ChevronRight, Gift } from "lucide-react";
import artboard1 from "../assets/Artboard1_2048x2048.webp";
import artboard1_5 from "../assets/Artboard1_5_2048x2048.webp";
import artboard2 from "../assets/Artboard2_2048x2048.webp";
import artboard2_5 from "../assets/Artboard2_5_2048x2048.webp";
import artboard3 from "../assets/Artboard3_2048x2048.webp";
import artboard3_5 from "../assets/Artboard3_5_2048x2048.webp";
import artboard4 from "../assets/Artboard4_2048x2048.webp";
import artboard5_4 from "../assets/Artboard5_4_2048x2048.webp";

const BUNDLES = [
  {
    id: 1,
    save: "SAVE 5%",
    headline: "Volume Boosting Duo",
    discount: "5%",
    items: ["Coconut Oil Shampoo", "Coconut Oil Conditioner"],
    freeGift: "With Free\nScalp Massager",
    name: "Volume Boosting Duo",
    price: "Rs.4,463.00",
    oldPrice: "Rs.4,698.00",
    accent: "#2f8f7a",
    image: artboard4,
  },
  {
    id: 2,
    save: "SAVE 10%",
    headline: "Complete Thinning Hair System",
    discount: "10%",
    items: [
      "Jalea Real Shampoo (Sulfate-Free)",
      "Jalea Real Conditioner",
      "Jalea Real Mask",
      "Jalea Real Serum",
    ],
    name: "Complete Thinning Hair System",
    price: "Rs.10,076.00",
    oldPrice: "Rs.11,196.00",
    accent: "#8a5a2e",
    image: artboard2_5,
  },
  {
    id: 3,
    save: "SAVE 10%",
    headline: "Volume & Texture Set",
    discount: "10%",
    items: [
      "Sea Salt Shampoo",
      "10-in-1 Leave-In Conditioner",
      "Extreme Smooth Conditioner",
    ],
    freeGift: "With Free\nScalp Massager",
    name: "Volume & Texture Set",
    price: "Rs.8,547.00",
    oldPrice: "Rs.9,497.00",
    accent: "#c96a8f",
    image: artboard5_4,
  },
  {
    id: 4,
    save: "SAVE 5%",
    headline: "Thinning Hair Duo",
    discount: "5%",
    items: ["Jalea Real Shampoo (Sulfate-Free)", "Jalea Real Conditioner"],
    freeGift: "With Free\nScalp Massager",
    name: "Thinning Hair Duo",
    price: "Rs.4,463.00",
    oldPrice: "Rs.4,698.00",
    accent: "#b06a35",
    image: artboard1_5,
  },
  {
    id: 5,
    save: "SAVE 12%",
    headline: "Complete Repair Set",
    discount: "12%",
    items: ["Keratin Shampoo", "Keratin Mask", "Argan Serum"],
    name: "Complete Repair Set",
    price: "Rs.12,300.00",
    oldPrice: "Rs.13,980.00",
    accent: "#5a4a8a",
    image: artboard3_5,
  },
  {
    id: 6,
    save: "SAVE 10%",
    headline: "Complete Hair Care Set",
    discount: "10%",
    items: ["Shampoo", "Conditioner", "Hair Mask"],
    name: "Complete Hair Care Set",
    price: "Rs.9,999.00",
    oldPrice: "Rs.11,110.00",
    accent: "#6a7540",
    image: artboard2,
  },
  {
    id: 7,
    save: "SAVE 5%",
    headline: "Curl Perfecting Duo",
    discount: "5%",
    items: ["Coconut Oil Shampoo", "Curl Defining Cream"],
    name: "Curl Perfecting Duo",
    price: "Rs.4,463.00",
    oldPrice: "Rs.4,698.00",
    accent: "#2f8f7a",
    image: artboard1,
  },
  {
    id: 8,
    save: "SAVE 10%",
    headline: "Curl Nourishing Duo",
    discount: "10%",
    items: ["Jalea Real Shampoo", "Argan Curl Defining Cream"],
    name: "Curl Nourishing Duo",
    price: "Rs.8,547.00",
    oldPrice: "Rs.9,497.00",
    accent: "#c96a8f",
    image: artboard3,
  },
];

function BundlePoster({ bundle }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-neutral-100">
      <img
        src={bundle.image}
        alt={bundle.name}
        className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <span className="absolute left-0 top-0 bg-emerald-800 px-2 py-1 text-[10px] font-semibold tracking-wide text-white">
        {bundle.save}
      </span>
    </div>
  );
}

function BundleCard({ bundle }) {
  return (
    <div
      className="group flex shrink-0 flex-col gap-3"
      style={{ width: "calc((100% - 60px) / 4)" }}
    >
      <div className="aspect-square w-full overflow-hidden rounded-sm">
        <BundlePoster bundle={bundle} />
      </div>
      <div className="flex flex-col gap-1 px-0.5">
        <h4 className="text-[15px] font-semibold text-neutral-900">
          {bundle.name}
        </h4>
        <p className="text-[14px] font-semibold text-neutral-900">
          {bundle.price}{" "}
          <span className="font-normal text-neutral-400 line-through">
            {bundle.oldPrice}
          </span>
        </p>
      </div>
    </div>
  );
}

export default function Bundles() {
  const scrollerRef = useRef(null);

  const scrollNext = () => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: node.clientWidth * 0.8, behavior: "smooth" });
  };

  const scrollPrev = () => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: -node.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="relative w-full bg-white py-14">
      <div className="w-full px-4 sm:px-8">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <h2 className="text-4xl font-bold text-neutral-900 sm:text-[42px]">
            Bundles
          </h2>
          <p className="text-[15px] text-neutral-500">
            Get everything your hair needs, for less.
          </p>
        </div>

        <div className="relative">
          <div
            ref={scrollerRef}
            className="flex gap-5 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
          >
            {BUNDLES.map((bundle) => (
              <BundleCard key={bundle.id} bundle={bundle} />
            ))}
          </div>

          <button
            type="button"
            onClick={scrollPrev}
            aria-label="Previous bundles"
            className="absolute left-2 top-[187.5px] sm:top-50 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-800 shadow-lg ring-1 ring-black/5 transition hover:bg-neutral-50 active:scale-95"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={scrollNext}
            aria-label="Next bundles"
            className="absolute right-2 top-[187.5px] sm:top-50 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-800 shadow-lg ring-1 ring-black/5 transition hover:bg-neutral-50 active:scale-95"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            className="rounded-full bg-neutral-900 px-6 py-3 text-[13px] font-semibold tracking-wide text-white transition hover:bg-neutral-800"
          >
            VIEW ALL
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="Rewards"
        className="fixed right-0 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-l-md bg-neutral-100 px-1.5 py-3 text-[10px] font-medium tracking-wide text-neutral-700 shadow-sm md:flex"
      >
        <Gift className="h-3.5 w-3.5" />
        <span className="[writing-mode:vertical-rl]">Rewards</span>
      </button>
    </section>
  );
}
