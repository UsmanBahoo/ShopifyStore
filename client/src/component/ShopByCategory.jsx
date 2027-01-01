import { Gift } from "lucide-react";
import shampoo from "../assets/shampoo.png";
import conditioners from "../assets/conditioners.png";
import mask from "../assets/mask.png";
import serumAndLeave from "../assets/serem&leave.png";
import styling from "../assets/styling.png";
import treatments from "../assets/Treatments.png";

const CATEGORIES = [
  {
    id: 1,
    label: "Shampoos",
    image: shampoo,
  },
  {
    id: 2,
    label: "Conditioners",
    image: conditioners,
  },
  {
    id: 3,
    label: "Masks",
    image: mask,
  },
  {
    id: 4,
    label: "Serums & Leave-Ins",
    image: serumAndLeave,
  },
  {
    id: 5,
    label: "Styling",
    image: styling,
  },
  {
    id: 6,
    label: "Treatments",
    image: treatments,
  },
];

function CategoryCard({ category }) {
  return (
    <a href="#" className="group flex flex-col">
      <div className="h-[clamp(220px,34vw,480px)] w-full overflow-hidden rounded-xl bg-neutral-100 shadow-sm">
        <img
          src={category.image}
          alt={category.label}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
            category.id === 3 ? "scale-y-105" : ""
          }`}
        />
      </div>
      <span className="mt-4 text-center text-sm font-semibold tracking-tight text-neutral-900">
        {category.label}
      </span>
    </a>
  );
}

export default function ShopByCategory() {
  return (
    <section className="relative w-full bg-white py-10">
      <div className="w-full px-4 sm:px-6">
        <h2 className="mb-8 text-center text-3xl font-bold text-neutral-900 sm:text-4xl">
          Shop by Category
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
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
