import { Gift, MessageCircle } from "lucide-react";
import damagedHair from "../assets/damangehair.png";
import volume from "../assets/volume.png";
import hairfallAndDandruff from "../assets/hairfallanddendraff.png";
import dryAndDull from "../assets/dryanddell.png";
import colorProtection from "../assets/colorprotection.png";
import frizzyHair from "../assets/hairfrizzy.png";

const CONCERNS = [
  { id: 1, label: "Damaged Hair", image: damagedHair },
  { id: 2, label: "Volume", image: volume },
  { id: 3, label: "Hairfall and Dandruff", image: hairfallAndDandruff },
  { id: 4, label: "Dry & Dull Hair", image: dryAndDull },
  { id: 5, label: "Color Protection", image: colorProtection },
  { id: 6, label: "Frizzy Hair", image: frizzyHair },
];

function ConcernCard({ concern }) {
  return (
    <a
      href="#"
      className="group relative block aspect-4/3 overflow-hidden rounded-2xl bg-neutral-100 shadow-sm sm:aspect-square"
    >
      <img
        src={concern.image}
        alt={concern.label}
        className="absolute inset-0 h-full w-full rounded-2xl object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 rounded-2xl bg-linear-to-t from-black/55 via-black/10 to-transparent transition-colors duration-300" />
      <span className="absolute bottom-6 left-6 right-6 text-center text-xl font-semibold tracking-tight text-white drop-shadow-md sm:text-2xl">
        {concern.label}
      </span>
    </a>
  );
}

export default function ShopByHairConcerns() {
  return (
    <section className="relative w-full bg-white py-10">
      <div className="mx-auto max-w-[1800px] px-4 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-center text-3xl font-bold text-neutral-900 sm:text-4xl">
          Shop by Hair Concerns
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {CONCERNS.map((concern) => (
            <ConcernCard key={concern.id} concern={concern} />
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

      <button
        type="button"
        aria-label="Chat"
        className="fixed bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-white shadow-lg"
      >
        <MessageCircle className="h-5 w-5" />
      </button>
    </section>
  );
}
