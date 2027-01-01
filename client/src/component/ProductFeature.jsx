import { useState } from "react";
import seaSaltLifestyle from "../assets/sea-salt-shampoo-16_jpg.webp";
import seaSaltProduct from "../assets/Sea_Salt_Shampoo_2048x2048.jpg";

const PRODUCTS = [
  { id: 1, name: "Sea Salt Shampoo" },
  { id: 2, name: "Instant Shine Hydrating Spray" },
  { id: 3, name: "Curl Defining Cream" },
];

const BULLETS = [
  "Detoxifies scalp and removes oil + build-up.",
  "Adds natural lift and texture for airy volume.",
  "Strengthens and revitalizes strands for a silky finish.",
];

export default function ProductFeature() {
  const [activeId, setActiveId] = useState(1);

  return (
    <section className="w-full bg-white py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col justify-center">
          <span className="text-[11px] font-semibold tracking-[0.15em] text-neutral-500">
            EFFECTIVE HAIRCARE ESSENTIALS
          </span>

          <div className="mt-3 flex flex-col gap-1">
            {PRODUCTS.map((product) => {
              const isActive = product.id === activeId;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setActiveId(product.id)}
                  className={`w-fit text-left text-2xl font-bold transition sm:text-[28px] ${
                    isActive
                      ? "text-neutral-900 underline decoration-2 underline-offset-4"
                      : "text-neutral-300 hover:text-neutral-400"
                  }`}
                >
                  {product.name}
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-baseline gap-3">
            <h3 className="text-base font-semibold text-neutral-900">
              Sea Salt Detox Shampoo
            </h3>
            <span className="text-base font-semibold text-neutral-900">
              Rs.3,499.00
            </span>
          </div>

          <p className="mt-2 text-sm font-medium text-neutral-800">
            Infused with pure sea salt, biotin and silk amino acids, this
            revitalizing shampoo:
          </p>

          <ul className="mt-3 space-y-2">
            {BULLETS.map((bullet) => (
              <li key={bullet} className="flex gap-2 text-sm text-neutral-700">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-neutral-700" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="mt-8 w-fit rounded-full bg-neutral-900 px-6 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-neutral-800"
          >
            VIEW PRODUCT
          </button>
        </div>

        <div className="relative">
          <div
            className="aspect-4/5 w-full max-w-md overflow-hidden rounded-sm"
          >
            <img
              src={seaSaltLifestyle}
              alt="Sea Salt Shampoo"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="absolute bottom-50 -right-4 flex aspect-square w-40 items-center justify-center overflow-hidden rounded-sm bg-white shadow-xl sm:w-48">
            <img
              src={seaSaltProduct}
              alt="Sea Salt Shampoo product"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
