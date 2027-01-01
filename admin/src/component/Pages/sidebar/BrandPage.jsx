import React, { useState, useRef } from "react";

/* ---------- icons ---------- */

const Svg = ({ children, className = "w-4 h-4" }) => (
  <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
const ImageIcon = () => (
  <Svg>
    <path d="M4 4h12a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1zM3.5 14l4-4 3 3 2-2 4 4" />
    <circle cx="7" cy="7.5" r="1" />
  </Svg>
);
const PaintIcon = () => (
  <Svg>
    <path d="M4 10l5-6 6 6-5 6zM4 10h11M16 13c0 1-1 2-1 2s-1-1-1-2a1 1 0 012 0z" />
  </Svg>
);
const TextIcon = () => (
  <Svg>
    <path d="M4 4h12v12H4zM7 8h6M7 11h6M7 14h3" />
  </Svg>
);
const LinkIcon = () => (
  <Svg>
    <path d="M8.5 11.5a3 3 0 004.2 0l2.3-2.3a3 3 0 00-4.2-4.2l-.8.8M11.5 8.5a3 3 0 00-4.2 0L5 10.8a3 3 0 004.2 4.2l.8-.8" />
  </Svg>
);
const EyeIcon = () => (
  <Svg className="w-4 h-4 text-[#005bd3]">
    <path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z" />
    <circle cx="10" cy="10" r="2.2" />
  </Svg>
);
const PlusCircle = () => (
  <Svg className="w-4.5 h-4.5 text-[#005bd3]">
    <circle cx="10" cy="10" r="7.5" />
    <path d="M10 6.5v7M6.5 10h7" />
  </Svg>
);
const Chevron = () => (
  <Svg className="w-3.5 h-3.5">
    <path d="M5 8l5 5 5-5" />
  </Svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor">
    <path d="M6.7 5.3a1 1 0 00-1.4 1.4L8.6 10l-3.3 3.3a1 1 0 101.4 1.4L10 11.4l3.3 3.3a1 1 0 001.4-1.4L11.4 10l3.3-3.3a1 1 0 00-1.4-1.4L10 8.6 6.7 5.3z" />
  </svg>
);

/* ---------- building blocks ---------- */

const Card = ({ children, className = "" }) => (
  <section className={`bg-white rounded-xl overflow-hidden shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.08)] ${className}`}>
    {children}
  </section>
);
const H = ({ children }) => <h2 className="text-[13px] font-semibold text-[#303030] leading-5">{children}</h2>;
const P = ({ children }) => <p className="text-[13px] text-[#616161] leading-5">{children}</p>;

const DashedBox = ({ children, src }) => (
  <span className="w-9 h-9 shrink-0 rounded-lg border border-dashed border-[#8a8a8a] text-[#4a4a4a] flex items-center justify-center overflow-hidden">
    {src ? <img src={src} alt="" className="w-full h-full object-cover" /> : children}
  </span>
);

/* file row: click to choose an image */
const FileRow = ({ icon, title, hint, value, onChange }) => {
  const ref = useRef(null);
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => ref.current?.click()} className="flex items-center gap-3 flex-1 text-left">
        <DashedBox src={value?.url}>{icon}</DashedBox>
        <span className="flex-1 min-w-0">
          <span className="block text-[12px] font-semibold text-[#303030] truncate">{value ? value.name : title}</span>
          {!value && <span className="block text-[11px] text-[#616161]">{hint}</span>}
        </span>
      </button>
      {value ? (
        <button onClick={() => onChange(null)} className="text-[12px] text-[#005bd3] underline">Remove</button>
      ) : (
        <button type="button" onClick={() => ref.current?.click()} aria-label={title}><PlusCircle /></button>
      )}
      <input
        ref={ref}
        type="file"
        accept=".heic,.webp,.svg,.png,.jpg,.jpeg,image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange({ name: f.name, url: URL.createObjectURL(f) });
          e.target.value = "";
        }}
      />
    </div>
  );
};

/* color row: opens native color picker */
const ColorRow = ({ title, value, onChange }) => {
  const ref = useRef(null);
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => ref.current?.click()} className="flex items-center gap-3 flex-1 text-left">
        <span
          className="w-9 h-9 shrink-0 rounded-lg border border-dashed border-[#8a8a8a] text-[#4a4a4a] flex items-center justify-center"
          style={value ? { background: value, borderStyle: "solid" } : undefined}
        >
          {!value && <PaintIcon />}
        </span>
        <span className="text-[12px] text-[#303030]">{value ? value.toUpperCase() : title}</span>
      </button>
      {value ? (
        <button onClick={() => onChange("")} className="text-[12px] text-[#005bd3] underline">Remove</button>
      ) : (
        <button type="button" onClick={() => ref.current?.click()} aria-label={title}><PlusCircle /></button>
      )}
      <input ref={ref} type="color" hidden value={value || "#000000"} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
};

/* text row: click to type inline */
const TextRow = ({ icon, title, value, onChange, multiline }) => {
  const [editing, setEditing] = useState(false);
  const cls =
    "w-full rounded-lg border border-[#8a8a8a] bg-[#fdfdfd] px-3 py-2 text-[13px] outline-none focus:border-[#005bd3] focus:ring-2 focus:ring-[#005bd3]/30";
  if (editing)
    return multiline ? (
      <textarea autoFocus rows={3} className={cls} value={value} onChange={(e) => onChange(e.target.value)} onBlur={() => setEditing(false)} />
    ) : (
      <input autoFocus className={cls} value={value} onChange={(e) => onChange(e.target.value)} onBlur={() => setEditing(false)} />
    );
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => setEditing(true)} className="flex items-center gap-3 flex-1 text-left min-w-0">
        <DashedBox>{icon}</DashedBox>
        <span className="text-[12px] font-semibold text-[#303030] truncate">{value || title}</span>
      </button>
      {value ? (
        <button onClick={() => onChange("")} className="text-[12px] text-[#005bd3] underline">Remove</button>
      ) : (
        <button type="button" onClick={() => setEditing(true)} aria-label={title}><PlusCircle /></button>
      )}
    </div>
  );
};

/* ---------- data ---------- */

const channels = [
  { name: "Online Store", color: "bg-[#2a7d3f]", eye: true },
  { name: "Shop", color: "bg-[#5a31f4]" },
  { name: "Point of Sale", color: "bg-[#1e88e5]" },
  { name: "Collective", color: "bg-[#3fb8a8]" },
];
const essential = [
  { icon: <ImageIcon />, label: "Default Logo" },
  { icon: <ImageIcon />, label: "Square Logo" },
  { icon: <PaintIcon />, label: "Colors" },
];
const additional = [
  { icon: <ImageIcon />, label: "Cover Image" },
  { icon: <TextIcon />, label: "Slogan" },
  { icon: <TextIcon />, label: "Short Description" },
  { icon: <LinkIcon />, label: "Social Links" },
];
const networks = ["Facebook", "Instagram", "TikTok", "X (Twitter)", "YouTube", "Pinterest", "Snapchat", "Tumblr", "Vimeo"];

const AssetList = ({ items }) => (
  <ul className="space-y-0.5">
    {items.map((i) => (
      <li key={i.label} className="flex items-center gap-3 py-1.5 text-[12px] text-[#303030]">
        <span className="text-[#4a4a4a]">{i.icon}</span>
        {i.label}
      </li>
    ))}
  </ul>
);

/* ---------- page ---------- */

export default function BrandPage({ onClose = () => {} }) {
  const [logo, setLogo] = useState(null);
  const [square, setSquare] = useState(null);
  const [cover, setCover] = useState(null);
  const [primary, setPrimary] = useState("");
  const [secondary, setSecondary] = useState("");
  const [slogan, setSlogan] = useState("");
  const [desc, setDesc] = useState("");
  const [socials, setSocials] = useState([]); // [{network, url}]
  const [menu, setMenu] = useState(false);

  const available = networks.filter((n) => !socials.some((s) => s.network === n));

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030] antialiased">
      {/* top bar */}
      <header className="flex items-center justify-between px-3 pt-4 pb-2 border-t border-black">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#303030]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 8l1.5-4h11L17 8M3 8v8h14V8M3 8c0 1.5 1.3 2 2.3 2S7.7 9.500 8 8c.3 1.500 1.300 2 2 2s1.700-.5 2-2c.3 1.500 1.300 2 2.300 2S17 9.500 17 8M8 16v-4h4v4" />
          </svg>
          <span className="text-[#8a8a8a] text-xs">›</span>
          <h1 className="text-[15px] font-semibold">Brand</h1>
        </div>
        <button onClick={onClose} aria-label="Close" className="w-7 h-7 rounded-lg bg-[#e3e3e3] hover:bg-[#d4d4d4] text-[#4a4a4a] flex items-center justify-center">
          <CloseIcon />
        </button>
      </header>

      <main className="w-full max-w-170 mx-auto px-3 py-3 space-y-3 pb-10">
        {/* intro card */}
        <Card>
          <div className="relative h-58 bg-linear-to-b from-white to-[#f1f1f1] overflow-hidden">
            {/* browser mock */}
            <div className="absolute left-1/2 top-7.5 -ml-22.5 w-48.5 h-40.5 rounded-lg bg-white border border-[#dcdcdc] shadow-sm">
              <div className="h-4 bg-[#ececec] rounded-t-lg flex items-center gap-0.75 px-2">
                {[0, 1, 2].map((i) => <span key={i} className="w-1.25 h-1.25 rounded-full bg-[#b5b5b5]" />)}
              </div>
              <div className="flex items-center justify-between px-2 py-2">
                <span className="w-17.5 h-5 rounded bg-[#e3e3e3]" />
                <span className="w-13 h-4.5 rounded-full bg-[#e3e3e3]" />
              </div>
              <div className="h-3 bg-[#ececec]" />
              <div className="m-2 h-16 rounded bg-[#f1f1f1]" />
            </div>
            {/* profile mock */}
            <div className="absolute left-1/2 top-22 -ml-46.5 w-39 h-37.5 rounded-lg bg-white border border-[#dcdcdc] shadow-sm overflow-hidden">
              <div className="absolute bottom-0 inset-x-0 h-6.5 bg-[#f1f1f1]" />
              <span className="absolute left-2 bottom-2 w-10.5 h-10.5 rounded-full bg-[#e3e3e3] border-2 border-white" />
              <span className="absolute right-14.5 bottom-2 w-8 h-3 rounded-full bg-white border border-[#dcdcdc]" />
              <span className="absolute right-3.5 bottom-2 w-8 h-3 rounded-full bg-[#e3e3e3]" />
            </div>
          </div>

          <div className="px-3 pb-4">
            <H>Compatible with these channels</H>
            <P>
              Your brand assets may be displayed differently by channel.{" "}
              <a href="#" className="underline text-[#303030]">Learn more</a>
            </P>
            <ul className="mt-3 space-y-2.5">
              {channels.map((c) => (
                <li key={c.name} className="flex items-center gap-3">
                  <span className={`w-4 h-4 rounded-sm ${c.color}`} />
                  <span className="flex-1 text-[12px] font-semibold text-[#303030]">{c.name}</span>
                  {c.eye && <EyeIcon />}
                </li>
              ))}
            </ul>

            <h3 className="mt-5 text-[13px] font-semibold text-[#303030]">What should you add?</h3>
            <p className="mt-3 text-[12px] font-semibold text-[#303030] tracking-wide">ESSENTIAL</p>
            <P>Common brand assets used across apps and channels</P>
            <div className="mt-1"><AssetList items={essential} /></div>
            <p className="mt-2 text-[12px] font-semibold text-[#303030] tracking-wide">ADDITIONAL</p>
            <P>Used by some apps and social media channels</P>
            <div className="mt-1"><AssetList items={additional} /></div>
          </div>
        </Card>

        {/* logos */}
        <Card>
          <div className="p-3 space-y-4">
            <H>Logos</H>
            <div className="space-y-3">
              <div>
                <h3 className="text-[13px] font-semibold">Default</h3>
                <P>Used for most common logo applications</P>
              </div>
              <FileRow icon={<ImageIcon />} title="Add a default logo" hint="HEIC, WEBP, SVG, PNG, or JPG. Recommended width: 512 pixels minimum." value={logo} onChange={setLogo} />
            </div>
            <div className="space-y-3">
              <div>
                <h3 className="text-[13px] font-semibold">Square</h3>
                <P>Used by some social media channels. May be cropped into a circle.</P>
              </div>
              <FileRow icon={<ImageIcon />} title="Add a square logo" hint="HEIC, WEBP, SVG, PNG, or JPG. Recommended: 512×512 pixels minimum." value={square} onChange={setSquare} />
            </div>
          </div>
          <div className="bg-[#f7f7f7] px-3 py-3 text-[12px]">
            <a href="#" className="text-[#005bd3] hover:underline">No logo? Create one with Shopify Logo Maker</a>
          </div>
        </Card>

        {/* colors */}
        <Card>
          <div className="p-3 space-y-4">
            <H>Colors</H>
            <div className="space-y-3">
              <div>
                <h3 className="text-[13px] font-semibold">Primary</h3>
                <P>The brand colors that appear on your store, social media, and more</P>
              </div>
              <ColorRow title="Add a primary color" value={primary} onChange={setPrimary} />
            </div>
            <div className="space-y-3">
              <div>
                <h3 className="text-[13px] font-semibold">Secondary</h3>
                <P>Supporting colors used for accents and additional detail</P>
              </div>
              <ColorRow title="Add a secondary color" value={secondary} onChange={setSecondary} />
            </div>
          </div>
        </Card>

        {/* cover */}
        <Card>
          <div className="p-3 space-y-3">
            <div>
              <H>Cover Image</H>
              <P>Key image that shows off your brand in profile pages and apps</P>
            </div>
            <FileRow icon={<ImageIcon />} title="Add a cover image" hint="HEIC, WEBP, SVG, PNG, or JPG. Recommended: 1920×1080 pixels minimum." value={cover} onChange={setCover} />
          </div>
        </Card>

        {/* slogan */}
        <Card>
          <div className="p-3 space-y-3">
            <div>
              <H>Slogan</H>
              <P>Brand statement or tagline often used along with your logo</P>
            </div>
            <TextRow icon={<TextIcon />} title="Add a slogan" value={slogan} onChange={setSlogan} />
          </div>
        </Card>

        {/* short description */}
        <Card>
          <div className="p-3 space-y-3">
            <div>
              <H>Short description</H>
              <P>Description of your business often used in bios and listings</P>
            </div>
            <TextRow multiline icon={<TextIcon />} title="Add a short description" value={desc} onChange={setDesc} />
          </div>
        </Card>

        {/* social links */}
        <Card>
          <div className="p-3">
            <H>Social links</H>
            <P>Social links for your business, often used in the theme footer</P>

            {socials.length > 0 && (
              <ul className="mt-3 space-y-2">
                {socials.map((s) => (
                  <li key={s.network} className="flex items-center gap-2">
                    <span className="w-24 text-[12px] font-semibold">{s.network}</span>
                    <input
                      className="flex-1 rounded-lg border border-[#8a8a8a] bg-[#fdfdfd] px-3 py-1.5 text-[13px] outline-none focus:border-[#005bd3] focus:ring-2 focus:ring-[#005bd3]/30"
                      placeholder={`https://${s.network.split(" ")[0].toLowerCase()}.com/yourstore`}
                      value={s.url}
                      onChange={(e) => setSocials(socials.map((x) => (x.network === s.network ? { ...x, url: e.target.value } : x)))}
                    />
                    <button onClick={() => setSocials(socials.filter((x) => x.network !== s.network))} className="text-[#616161] hover:text-[#303030]" aria-label="Remove">
                      <CloseIcon />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {available.length > 0 && (
              <div className="relative mt-2 inline-block">
                <button
                  onClick={() => setMenu(!menu)}
                  className="flex items-center gap-1 rounded-lg border border-[#e3e3e3] bg-white px-2.5 py-1 text-[12px] font-medium shadow-[0_1px_0_rgba(0,0,0,0.08)] hover:bg-[#f7f7f7]"
                >
                  Add social link <Chevron />
                </button>
                {menu && (
                  <ul className="absolute left-0 top-full mt-1 z-10 w-44 rounded-lg bg-white py-1 shadow-lg ring-1 ring-black/10">
                    {available.map((n) => (
                      <li key={n}>
                        <button
                          className="w-full text-left px-3 py-1.5 text-[13px] hover:bg-[#f1f1f1]"
                          onClick={() => {
                            setSocials([...socials, { network: n, url: "" }]);
                            setMenu(false);
                          }}
                        >
                          {n}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </Card>

        <p className="pt-2 text-center text-[11px] text-[#303030]">
          Learn more about <a href="#" className="underline">managing your brand settings</a>
        </p>
      </main>
    </div>
  );
}
