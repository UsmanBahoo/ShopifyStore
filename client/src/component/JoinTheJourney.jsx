import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import video1 from "../assets/video1.mp4";
import video2 from "../assets/video2.mp4";
import video3 from "../assets/video3.mp4";
import video4 from "../assets/video4.mp4";
import video5 from "../assets/video5.mp4";
import video6 from "../assets/video6.mp4";
import video7 from "../assets/video7.mp4";
import video8 from "../assets/video8.mp4";
import video9 from "../assets/video9.mp4";
import video10 from "../assets/video10.mp4";

const REELS = [video1, video2, video3, video4, video5, video6, video7, video8, video9, video10].map(
  (src, index) => ({ id: index + 1, src }),
);

function ReelCard({ reel }) {
  return (
    <div className="relative aspect-9/16 w-52.5 shrink-0 overflow-hidden rounded-md bg-neutral-800">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={reel.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={`Journey reel ${reel.id}`}
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/10" />
    </div>
  );
}

export default function JoinTheJourney() {
  const scrollerRef = useRef(null);

  const scrollBy = (dir) => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: dir * node.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <section className="relative w-full bg-white py-10">
      <div className="mx-auto max-w-5xl px-4">
        <h2 className="mb-6 text-center text-2xl font-bold text-neutral-900 sm:text-3xl">
          Join the journey!
        </h2>

        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Previous"
            className="absolute -left-2 z-10 flex h-9 w-9 -translate-x-full items-center justify-center rounded-full bg-neutral-900 text-white shadow-md transition hover:bg-neutral-700 sm:-left-4"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            ref={scrollerRef}
            className="flex gap-1 overflow-x-auto scroll-smooth [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
          >
            {REELS.map((reel) => (
              <ReelCard key={reel.id} reel={reel} />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Next"
            className="absolute -right-2 z-10 flex h-9 w-9 translate-x-full items-center justify-center rounded-full bg-neutral-900 text-white shadow-md transition hover:bg-neutral-700 sm:-right-4"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
