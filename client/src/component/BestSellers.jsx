import { useRef } from "react";
import { ChevronRight, ChevronLeft, Gift } from "lucide-react";
import curlDefiningCream from "../assets/Curl-Defining-Cream_2048x2048.jpg";
import hairlossShampoo from "../assets/Hairloss-Shampoo_jpg_2048x2048.webp";
import keratinHairMask from "../assets/Keratin_Enrichment_Hair_Mask.webp";
import keratinColorShampoo from "../assets/Keratin-hair-Color-Shampoo-Natural-Brown_2048x2048.jpg";
import keratinShampoo from "../assets/Keratin-Shampoo_2048x2048.webp";

const PRODUCTS = [
  {
    id: 1,
    name: "Hair Loss Control Shampoo",
    tagline: "For weak roots, hair fall & slow growth",
    price: "From Rs.2,299.00",
    image: hairlossShampoo,
  },
  {
    id: 2,
    name: "Curl Defining Cream",
    tagline: "Advanced Curl Memory Technology for defined, frizz-free & bouncy curls",
    price: "Rs.2,499.00",
    image: curlDefiningCream,
  },
  {
    id: 3,
    name: "Keratin Enrichment Shampoo",
    tagline: "For weak, breakage-prone & damaged hair",
    price: "From Rs.2,299.00",
    image: keratinShampoo,
  },
  {
    id: 4,
    name: "Keratin Enrichment Hair Mask",
    tagline: "For severely damaged hair with an instant sleekening effect",
    price: "Rs.2,999.00",
    image: keratinHairMask,
    save: "SAVE 15%",
  },
  {
    id: 5,
    name: "Keratin Hair Color Shampoo",
    tagline: "Natural brown color for refreshed, radiant hair",
    price: "Rs.3,199.00",
    image: keratinColorShampoo,
    save: "SAVE 10%",
  },
];

function ProductImage({ product }) {
  return (
    <div className="relative h-full w-full bg-neutral-100">
      <img src={product.image} alt={product.name} className="h-full w-full object-contain" />
      {product.save && (
        <span className="absolute right-0 top-0 rounded-bl-md bg-neutral-900 px-2 py-1 text-[9px] font-semibold tracking-wide text-white">
          {product.save}
        </span>
      )}
    </div>
  );
}

function ProductCard({ product }) {
  return (
    <div className="flex w-70 shrink-0 flex-col gap-3 sm:w-75">
      <div className="aspect-4/5 w-full overflow-hidden rounded-sm bg-neutral-100">
        <ProductImage product={product} />
      </div>
      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="text-[15px] font-semibold text-neutral-900">
          {product.name}
        </h3>
        <p className="text-[13px] italic text-neutral-500">{product.tagline}</p>
        <p className="mt-1 text-[14px] font-semibold text-neutral-900">
          {product.price}
        </p>
      </div>
    </div>
  );
}

export default function BestSellers() {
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
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-10 flex flex-col items-center gap-2 text-center">
          <h2 className="text-4xl font-bold text-neutral-900 sm:text-[42px]">
            Best Sellers
          </h2>
          <p className="text-[15px] text-neutral-500">
            Our universally agreed, most-loved products.
          </p>
        </div>

        <div className="relative">
          <div
            ref={scrollerRef}
            className="flex gap-5 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
          >
            {PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <button
            type="button"
            onClick={scrollPrev}
            aria-label="Previous products"
            className="absolute left-2 top-43.75 sm:top-47 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-800 shadow-lg ring-1 ring-black/5 transition hover:bg-neutral-50 active:scale-95"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={scrollNext}
            aria-label="Next products"
            className="absolute right-2 top-43.75 sm:top-47 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neutral-800 shadow-lg ring-1 ring-black/5 transition hover:bg-neutral-50 active:scale-95"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Rewards"
            className="absolute -right-1 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-l-md bg-neutral-100 px-1.5 py-3 text-[10px] font-medium tracking-wide text-neutral-700 shadow-sm md:flex"
          >
            <Gift className="h-3.5 w-3.5" />
            <span className="[writing-mode:vertical-rl]">Rewards</span>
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
    </section>
  );
}
