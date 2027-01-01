import mintRefreshing from "../assets/Mint-Refreshing-2_10_jpg.webp";
import macadamiaSerum from "../assets/Macadamia-Serum0_jpg.webp";

const TILES = [
  {
    id: 1,
    image: mintRefreshing,
  },
  {
    id: 2,
    image: macadamiaSerum,
  },
  {
    id: 3,
    image: mintRefreshing,
  },
];

function RoutineTile({ tile }) {
  return (
    <a
      href="#"
      className="group relative block aspect-4/5 overflow-hidden bg-neutral-200"
    >
      <img
        src={tile.image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-black/20" />

      {tile.caption && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center px-6">
          <span className="text-center text-xl font-semibold text-white drop-shadow-md sm:text-2xl">
            {tile.caption}
          </span>
        </div>
      )}
    </a>
  );
}

export default function TheRoutineEdit() {
  return (
    <section className="w-full bg-white py-10">
      <div className="mx-auto max-w-[1900px] px-4 sm:px-8">
        <div className="mb-8 flex flex-col items-center gap-1 text-center">
          <p className="text-[11px] font-semibold tracking-[0.15em] text-neutral-500">
            FIND US ON SOCIALS
          </p>
          <h2 className="text-3xl font-bold text-neutral-900 sm:text-4xl">
            The Routine Edit
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TILES.map((tile) => (
            <RoutineTile key={tile.id} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}
