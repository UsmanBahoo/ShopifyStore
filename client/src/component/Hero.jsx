import { Link } from "react-router-dom";
import { toClientPath, useThemeAccent, useThemeSection } from "../lib/themeContext";

const Hero = () => {
  // Text/link/colour edited in the admin theme editor win over the built-in ones.
  const theme = useThemeSection("hero");
  const eyebrow = theme.get("eyebrow", "eyebrow", "text");
  const heading = theme.get("heading", "heading", "text");
  const buttonLabel = theme.get("button_label", "button", "label");
  const buttonLink = toClientPath(theme.get("button_link", "button", "link")) || "/products";
  const accent = useThemeAccent();
  const buttonClass = `inline-flex items-center justify-center px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase rounded-full shadow-lg transition-all duration-300 hover:-translate-y-0.5 ${
    accent ? "text-white hover:opacity-90" : "bg-white text-black hover:bg-neutral-100"
  }`;
  const buttonStyle = accent ? { backgroundColor: accent } : undefined;

  return (
    <section className="relative h-130 w-full overflow-hidden sm:h-150 lg:h-170">
      {/* Background Image */}
      <img
        src="/src/assets/hero.jpeg"
        alt="Luxurious Haircare"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Light overlay */}
      <div className="absolute inset-0 bg-linear-to-r from-black/10 via-transparent to-black/10"></div>
      <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent"></div>

      {/* Button - Left Side */}
      <div className="absolute bottom-8 left-5 z-10 sm:bottom-12 sm:left-10 md:left-16">
        {/^(https?:|mailto:|tel:)/.test(buttonLink) ? (
          <a href={buttonLink} className={buttonClass} style={buttonStyle}>
            {buttonLabel || "Shop"}
          </a>
        ) : (
          <Link to={buttonLink} className={buttonClass} style={buttonStyle}>
            {buttonLabel || "Shop"}
          </Link>
        )}
      </div>

      {/* Text - Right Side */}
      <div className="absolute right-5 top-1/2 z-10 w-[min(82%,520px)] -translate-y-1/2 text-right sm:right-10 md:right-16">
        <div className="ml-auto max-w-xl rounded-2xl bg-white/45 px-5 py-6 backdrop-blur-[2px] sm:px-8 sm:py-8">
          {eyebrow && (
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-800 sm:text-sm">{eyebrow}</p>
          )}
          {heading ? (
            <h1 className="font-serif text-4xl leading-[1.05] text-neutral-900 sm:text-5xl lg:text-6xl">
              {heading}
            </h1>
          ) : (
            <>
              <h1 className="font-serif text-4xl leading-[1.05] text-neutral-900 sm:text-5xl lg:text-6xl">
                The most luxurious haircare experience isn't at a salon.
              </h1>
              <p className="mt-4 font-serif text-4xl leading-tight text-neutral-900 sm:text-5xl lg:text-6xl">
                It's at <span className="font-bold italic">home.</span>
              </p>
            </>
          )}
        </div>
      </div>

      {/* Rewards Tab - Right Edge */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10">
        <button className="bg-white text-black px-2 py-4 text-xs tracking-wide flex flex-col items-center gap-1 rounded-l-md shadow-md">
          <span>🎁</span>
          <span className="[writing-mode:vertical-rl]">Rewards</span>
        </button>
      </div>
    </section>
  );
};

export default Hero;
