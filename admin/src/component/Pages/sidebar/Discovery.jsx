import React, { useEffect, useState } from "react";
import sybphoneImage from "../../../assets/sybphone.webp";
import superbloomImage from "../../../assets/superbloom.jpg";
import cottonTowelsImage from "../../../assets/cotton towels.jpg";
import fiveMinuteJournalImage from "../../../assets/fiveminutejournal.jpg";
import womanWorkoutImage from "../../../assets/womanworkout.jpg";
import womensLongTshirtImage from "../../../assets/longtshirt.jpg";
import essentialTeeImage from "../../../assets/essentialtee.png";
import braBlackFrontImage from "../../../assets/brablackFront.png";
import heavyweightHoodieImage from "../../../assets/heavyweight hoodie.webp";
import mensTshirtImage from "../../../assets/Men'stshirt.jpg";
import sweatpantsImage from "../../../assets/sweatpants.jpg";
import longSleeveImage from "../../../assets/longsleeve.webp";
import serumImage from "../../../assets/serum.jpg";
import headPatchesImage from "../../../assets/headpatches.webp";
import solawaveImage from "../../../assets/solawave.webp";
import freshFaceCreamImage from "../../../assets/freshfacecream_new.webp";
import tolietImage from "../../../assets/toliet.webp";
import cartowelImage from "../../../assets/cartowel.webp";
import thelonrunImage from "../../../assets/thelonrun.webp";
import trailpackImage from "../../../assets/trailpackhewro.webp";
import joseonImage from "../../../assets/joseon.webp";
import squishylandImage from "../../../assets/squishyland.webp";
import momfannImage from "../../../assets/Momfann.webp";
import artboardImage from "../../../assets/Artboard2.webp";
import fultonAthleticImage from "../../../assets/fulton-atheltic-both-together.webp";
import vesselsImage from "../../../assets/vessels.jpg";
import bahamaImage from "../../../assets/bahama.webp";
import worldMapImage from "../../../assets/worldmapmulticolor.webp";
import mealBoostersImage from "../../../assets/mealboosters.webp";
import merakiImage from "../../../assets/meraki.webp";
import evergladesLogo from "../../../assets/everglades_favicon.webp";
import poppinsLogo from "../../../assets/poppins.jpg";
import sweetsLogo from "../../../assets/Sweets_logo.webp";
import funhouse1Image from "../../../assets/funhouse1.png";
import funhouse2Image from "../../../assets/funhouse2.png";
import funhouse3Image from "../../../assets/funhouse3.png";
import farewah1Image from "../../../assets/farewah1.png";
import farewah2Image from "../../../assets/farewah2.png";
import farewah3Image from "../../../assets/farewah3.png";
import fasheaabe1Image from "../../../assets/fasheaabe1.png";
import fasheabe2Image from "../../../assets/fasheabe2.png";
import fasheabe3Image from "../../../assets/fasheabe3.png";

/* ---------- data ---------- */

// Tiles are positioned by their centre (x = % of width, y = px from top of hero).
// Put your own image URLs in `src`; without one a soft gradient placeholder is shown.
const tiles = [
  { x: 11.4, y: 316, size: 178, rot: 40, from: "#0d0d0d", to: "#e9e9e9", label: "Perfume", src: sybphoneImage },
  { x: 25.7, y: 178, size: 190, rot: -22, from: "#f4f4f4", to: "#f4f4f4", label: "Insoles", src: superbloomImage },
  { x: 41.5, y: 107, size: 200, rot: -8, from: "#f6e6dd", to: "#f6e6dd", label: "Cups", src: cottonTowelsImage },
  { x: 57.9, y: 107, size: 200, rot: 8, from: "#f7f7f7", to: "#f7f7f7", label: "Drink", src: fiveMinuteJournalImage },
  { x: 73.75, y: 178, size: 190, rot: 25, from: "#e7ebef", to: "#c9d0d8", label: "Couple", src: tolietImage },
  { x: 87.9, y: 316, size: 178, rot: 40, from: "#f3f3f3", to: "#e2e2e2", label: "Meal", src: cartowelImage },
];

const tileImages = [
  sybphoneImage,
  superbloomImage,
  cottonTowelsImage,
  fiveMinuteJournalImage,
  tolietImage,
  cartowelImage,
  thelonrunImage,
  trailpackImage,
  joseonImage,
  squishylandImage,
  momfannImage,
  artboardImage,
  fultonAthleticImage,
  vesselsImage,
  bahamaImage,
  worldMapImage,
  mealBoostersImage,
  merakiImage,
];

const categories = ["Women's clothing", "Men's clothing", "Accessories", "Shoes", "Beauty", "Home"];
const moreCategories = [
  "Baby & toddler",
  "Toys & games",
  "Luggage & bags",
  "Electronics",
  "Sporting goods",
  "Fitness & nutrition",
  "Arts & crafts",
  "Pet supplies",
  "Food & drinks",
];

/* ---------- small pieces ---------- */

const HeartIcon = ({ filled }) => (
  <svg viewBox="0 0 20 20" className="w-4 h-4" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
    <path d="M10 16.5S3 12.3 3 7.6C3 5.4 4.600 4 6.500 4c1.400 0 2.700.8 3.500 2 .8-1.200 2.100-2 3.500-2C15.400 4 17 5.400 17 7.600c0 4.700-7 8.900-7 8.900z" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="9" cy="9" r="5.500" />
    <path d="M13.200 13.200L17 17" />
  </svg>
);
const ChevronDown = () => (
  <svg viewBox="0 0 20 20" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 8l5 5 5-5" />
  </svg>
);

const Tile = ({ t }) => (
  <div
    className="absolute rounded-[22px] overflow-hidden bg-white shadow-[0_6px_18px_rgba(0,0,0,0.12)] ring-1 ring-black/5 hidden sm:block"
    style={{
      left: `${t.x}%`,
      top: t.y,
      width: t.size,
      height: t.size,
      transform: `translate(-50%, -50%) rotate(${t.rot}deg)`,
      background: `linear-gradient(135deg, ${t.from}, ${t.to})`,
    }}
  >
    {t.src ? (
      <img src={t.src} alt={t.label} className="w-full h-full object-cover" />
    ) : (
      t.accent && (
        <>
          <span className="absolute left-[18%] bottom-[16%] w-[38%] h-[46%] rounded-xl opacity-90" style={{ background: t.accent }} />
          <span className="absolute right-[16%] bottom-[22%] w-[26%] h-[34%] rounded-lg bg-white/70" />
        </>
      )
    )}
  </div>
);

/* ---------- discovery sections: data ---------- */
// `src` = your image URL. Without it a soft coloured placeholder is shown.

const suppliers = [
  { name: "Ralphie's Funhouse", rating: 4.8, margin: "5–20%", initial: "R", logoBg: "#f3e9c6", logoText: "#b3261e", logoSrc: evergladesLogo, thumbs: [funhouse1Image, funhouse2Image, funhouse3Image] },
  { name: "Fernweh Editions", rating: 4.5, margin: "30%", initial: "F", logoBg: "#111111", logoText: "#ffffff", logoSrc: poppinsLogo, thumbs: [farewah1Image, farewah2Image, farewah3Image] },
  { name: "Fasheabe", rating: 4.3, margin: "25%", initial: "F", logoBg: "#303030", logoText: "#ffffff", logoSrc: sweetsLogo, thumbs: [fasheaabe1Image, fasheabe2Image, fasheabe3Image] },
];

const p = (supplier, name, rating, reviews, price, margin, bg, src) => ({ supplier, name, rating, reviews, price, margin, bg, src });

const sections = [
  {
    title: "Top products",
    subtitle: "Instantly import products to your store without waiting for approval.",
    items: [
      p("Shield Your Body", "SYB Phone Pouch", "4.6", "278", "$25.48", "30%", "#e9e9e9", sybphoneImage),
      p("August Uncommon Tea", "Superbloom - Sweet Lemon Oolong Green Tea", "4.9", "93", "$14.09", "35%", "#2b2b2b", superbloomImage),
      p("Italic", "Umbra Australian Cotton Towels", "4.9", "12", "$31.00", "30%", "#d8d3cc", cottonTowelsImage),
      p("Intelligent Change", "The Five Minute Journal - Original Linen", "4.5", "1,652", "$32.00", "15%", "#e6e6e6", fiveMinuteJournalImage),
    ],
  },
  {
    title: "Top in women's clothing",
    items: [
      p("Goal Five", "Excel Women's Workout Shorts", "4.8", "355", "$59.00", "35%", "#d4d4d4", womanWorkoutImage),
      p("Spun Bamboo", "Women's Bamboo Lounge Long Sleeve T-Shirt", "4.5", "28", "$33.99", "40%", "#cfd8c6", womensLongTshirtImage),
      p("Downeast", "Essential Tee", "4.4", "56", "$20.00", "40%", "#e4e4e8", essentialTeeImage),
      p("Meadow", "Hero Front-Closure Sports Bra - Black", "4.2", "5", "$60.00", "40%", "#d8c3b0", braBlackFrontImage),
    ],
  },
  {
    title: "Top in men's clothing",
    items: [
      p("SpectraUSA", "Heavyweight Hoodie P2016", "5.0", "4", "$28.00", "35%", "#c9ccd0", heavyweightHoodieImage),
      p("Spun Bamboo", "Men's Bamboo Viscose T-Shirt – Organic Cotton, Classic Fit", "4.3", "83", "$33.99", "40%", "#6f97d6", mensTshirtImage),
      p("SCR Sportswear", "All-Day Comfort Athletic Sweatpants - Straight", "5.0", "13", "$78.00", "40%", "#e2e2e6", sweatpantsImage),
      p("White Water Life", "Dockside Performance Long Sleeve", "5.0", "2", "$34.99", "50%", "#3a3a3a", longSleeveImage),
    ],
  },
  {
    title: "Top in beauty",
    items: [
      p("YENSA", "Super Serum Silk Bronzing Drops", "4.8", "8", "$39.00", "30%", "#e6cdb5", serumImage),
      p("Maree", "Anti-Wrinkle Forehead Patches", "4.3", "4", "$12.99", "35%", "#b9a4e0", headPatchesImage),
      p("Solawave", "Pre- & Probiotic Refreshing Jelly Mist", "4.9", "44", "$40.00", "25%", "#e6e2ea", solawaveImage),
      p("Pretty farm girl", "Fresh Face Cream Anti-Aging Tallow Moisturizer", "4.8", "593", "$44.99", "10%", "#c9d3b0", freshFaceCreamImage),
    ],
  },
];

/* ---------- discovery sections: components ---------- */

const StarIcon = ({ className = "w-3.5 h-3.5" }) => (
  <svg viewBox="0 0 20 20" className={className} fill="currentColor">
    <path d="M10 1.800l2.400 5.300 5.800.6-4.300 3.900 1.200 5.700L10 14.400 4.900 17.300l1.200-5.700L1.800 7.700l5.800-.6z" />
  </svg>
);
const TrackingIcon = () => (
  <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 text-[#4a4a4a]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h12v12H4zM7 9h5a2 2 0 010 4H9M8.500 7.500L7 9l1.500 1.500" />
  </svg>
);

const SectionHeader = ({ title, subtitle, onViewMore }) => (
  <div className="flex items-start justify-between mb-2 px-0.5">
    <div>
      <h3 className="text-[14px] font-semibold text-[#303030] leading-6">{title}</h3>
      {subtitle && <p className="text-[13px] text-[#616161] leading-5">{subtitle}</p>}
    </div>
    <button onClick={onViewMore} className="text-[13px] font-medium text-[#303030] pr-3 hover:underline">
      View more
    </button>
  </div>
);

const Badge = () => (
  <span className="inline-block rounded-md bg-[#affebf] px-1.5 py-0.5 text-[12px] leading-4 text-[#0c5132]">Instant import</span>
);

const Thumb = ({ bg, src, className = "" }) => (
  <div className={`overflow-hidden bg-cover ${className}`} style={{ background: bg }}>
    {src && <img src={src} alt="" className="w-full h-full object-cover" />}
  </div>
);

const SupplierCard = ({ s, onClick }) => (
  <button onClick={onClick} className="text-left rounded-xl bg-white p-3 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)] hover:shadow-md transition-shadow">
    <div className="flex items-start gap-3">
      <div className="relative shrink-0">
        <span
          className="w-10 h-10 rounded-lg flex items-center justify-center text-[14px] font-semibold"
          style={{ background: s.logoBg, color: s.logoText }}
        >
          {s.logoSrc ? <img src={s.logoSrc} alt={`${s.name} logo`} className="w-full h-full rounded-lg object-cover" /> : s.initial}
        </span>
        <span className="absolute -right-0.5 -bottom-0.5 w-2 h-2 rounded-full bg-[#2a7d4f] ring-2 ring-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] text-[#303030] truncate">{s.name}</span>
          <span className="flex items-center gap-1 text-[12px] text-[#303030]">
            <StarIcon className="w-3.5 h-3.5 text-[#1a1a1a]" /> {s.rating}
          </span>
        </div>
        <p className="text-[12px] text-[#616161]">
          <span className="text-[#0c6e4f]">Instant import</span> • {s.margin} margin
        </p>
        <p className="flex items-center gap-1 text-[12px] text-[#616161]">
          <TrackingIcon /> Verified tracking
        </p>
      </div>
    </div>
    <div className="mt-2 grid grid-cols-3 gap-2">
      {s.thumbs.map((src, i) => (
        <Thumb key={i} src={src} className="aspect-square rounded-lg" />
      ))}
    </div>
  </button>
);

const ProductCard = ({ item, onClick }) => (
  <button onClick={onClick} className="text-left group">
    <Thumb bg={item.bg} src={item.src} className="aspect-square rounded-lg" />
    <div className="px-2 pt-3 pb-2">
      <p className="flex items-center gap-1 text-[12px] text-[#0c6e4f]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#2a7d4f]" /> {item.supplier}
      </p>
      <p className="mt-3 text-[13px] font-medium leading-5 text-[#303030] group-hover:underline">{item.name}</p>
      <p className="flex items-center gap-1 text-[12px] text-[#303030]">
        <StarIcon className="w-3.5 h-3.5 text-[#1a1a1a]" /> {item.rating} ({item.reviews})
      </p>
      <p className="mt-3 text-[12px] text-[#303030]">
        <span className="text-[14px] font-medium">{item.price}</span> retail (excl. tax)
      </p>
      <p className="text-[13px] text-[#616161] leading-5">{item.margin} margin</p>
      <div className="mt-1.5"><Badge /></div>
    </div>
  </button>
);

/* ---------- page ---------- */

export default function CollectiveHome({
  onSearch = () => {},
  onCategory = () => {},
  onViewMore = () => {},
  onOpen = () => {},
}) {
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);
  const [more, setMore] = useState(false);
  const [tilePage, setTilePage] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTilePage((page) => (page + 1) % tileImages.length);
    }, 60000);

    return () => window.clearInterval(interval);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030] antialiased">
      {/* top bar */}
      <header className="flex items-center justify-between h-14 px-5 bg-[#f1f1f1]">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-linear-to-br from-teal-400 to-blue-500 flex items-center justify-center text-[10px] text-white">◆</span>
          <h1 className="text-[17px] font-semibold tracking-tight">Collective</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSaved(!saved)}
            className="flex items-center gap-1.5 rounded-lg bg-[#e3e3e3] hover:bg-[#d9d9d9] px-2.5 py-1.5 text-[12px] font-medium"
          >
            <HeartIcon filled={saved} /> Saved
          </button>
          <button className="text-[#616161] tracking-widest text-lg leading-none px-2" aria-label="More actions">···</button>
        </div>
      </header>

      {/* hero */}
      <section className="relative z-10 h-113.5 bg-[#ebebeb]">
        <div className="absolute inset-0 overflow-hidden">
          {/* soft light wash behind the text */}
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-[#efefef] to-transparent" />

          {tiles.map((t, index) => (
            <Tile
              key={t.label}
              t={{ ...t, src: tileImages[(tilePage + index) % tileImages.length] }}
            />
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-4 pb-4.25">
          <h2 className="text-[17px] sm:text-[18px] font-semibold text-[#303030] text-center">
            Discover millions of products from brands across Shopify
          </h2>

          {/* search */}
          <form
            onSubmit={submit}
            className="mt-6.5 w-full max-w-149.5 h-15 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.1)] flex items-center pl-3 pr-3.5"
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or suppliers"
              className="flex-1 h-full bg-transparent outline-none text-[14px] placeholder:text-[#616161]"
            />
            <button
              type="submit"
              aria-label="Search"
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-white transition-colors ${
                query.trim() ? "bg-[#303030] hover:bg-[#1a1a1a]" : "bg-[#d4d4d4]"
              }`}
            >
              <SearchIcon />
            </button>
          </form>

          {/* categories */}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => onCategory(c)}
                className="rounded-lg bg-white px-3 py-2 text-[13px] font-medium shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:bg-[#f7f7f7]"
              >
                {c}
              </button>
            ))}

            <div className="relative">
              {more && <div className="fixed inset-0 z-10" onClick={() => setMore(false)} />}
              <button
                onClick={() => setMore(!more)}
                aria-expanded={more}
                className={`relative z-20 flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium shadow-[0_1px_3px_rgba(0,0,0,0.12)] ${
                  more ? "bg-[#1a1a1a] text-white" : "bg-white hover:bg-[#f7f7f7]"
                }`}
              >
                More <span className={more ? "rotate-180" : ""}><ChevronDown /></span>
              </button>
              {more && (
                <ul className="absolute right-0 top-full mt-2 z-20 w-33.5 rounded-xl bg-white py-2 shadow-[0_4px_16px_rgba(0,0,0,0.18)] ring-1 ring-black/5">
                  {moreCategories.map((c) => (
                    <li key={c}>
                      <button
                        className="w-full text-left px-2.5 py-2 text-[13px] leading-tight text-[#303030] hover:bg-[#f1f1f1]"
                        onClick={() => {
                          onCategory(c);
                          setMore(false);
                        }}
                      >
                        {c}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* discovery sections */}
      <main className="mx-auto w-full max-w-243.5 px-3 pt-8 pb-10 space-y-8">
        <div>
          <SectionHeader title="Featured suppliers" onViewMore={() => onViewMore("Featured suppliers")} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {suppliers.map((s) => (
              <SupplierCard key={s.name} s={s} onClick={() => onOpen(s)} />
            ))}
          </div>
        </div>

        {sections.map((sec) => (
          <div key={sec.title}>
            <SectionHeader title={sec.title} subtitle={sec.subtitle} onViewMore={() => onViewMore(sec.title)} />
            <div className="rounded-xl bg-white p-2 shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-4">
                {sec.items.map((item) => (
                  <ProductCard key={item.name} item={item} onClick={() => onOpen(item)} />
                ))}
              </div>
            </div>
          </div>
        ))}

        <p className="text-center text-[12px] text-[#303030]">
          Learn more about <a href="#" className="text-[#005bd3] hover:underline">discovery</a>
        </p>
      </main>
    </div>
  );
}
