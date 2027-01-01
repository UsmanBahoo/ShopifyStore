import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Building2, ChevronsUpDown, Globe } from "lucide-react";

const BUSINESS_TYPES = [
  {
    group: "Individual / Sole proprietorship",
    options: [
      {
        label: "Individual / Sole proprietorship",
        description:
          "Pick this if you're operating as an individual or as a sole proprietorship.",
      },
    ],
  },
  {
    group: "Company",
    options: [
      {
        label: "Single Member LLC",
        description:
          'A limited liability company (LLC) with just one owner ("member"), providing personal liability protection and pass-through taxation.',
      },
      {
        label: "Multi-Member LLC",
        description:
          "A limited liability company (LLC) with multiple members, offering limited liability protection and flexible, pass-through tax treatment.",
      },
      {
        label: "Private Partnership",
        description:
          "A business jointly owned and operated by two or more partners, typically with shared management responsibilities, profits, losses, and liability.",
        examples:
          "General Partnership (GP), Limited Partnership (LP), Limited Liability Partnership (LLP)",
      },
      {
        label: "Private Corporation",
        description:
          "A business entity legally separate from its shareholders, privately held (not publicly traded), providing limited liability and structured corporate governance.",
        examples: "C Corporation, S Corporation",
      },
      {
        label: "Public Corporation",
        description:
          "A company with shares traded publicly on a stock exchange, having separate legal personality and subject to public disclosure requirements.",
        examples: "C Corporation",
      },
    ],
  },
];

const CODES =
  "AF AX AL DZ AD AO AI AG AR AM AW AC AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR IO VG BN BG BF BI KH CM CA CV BQ KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MQ MR MU YT MX MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF KP MK NO OM PK PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS KR SS ES LK BL SH KN LC MF PM VC SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TA TN TR TM TC TV UM UG UA AE GB US UY VI UZ VU VA VE VN WF EH YE ZM ZW".split(
    " "
  );

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRIES = CODES.map((code) => ({ code, name: regionNames.of(code) })).sort(
  (a, b) => a.name.localeCompare(b.name)
);

// territories that have no flag image get a globe icon instead
const NO_FLAG = new Set(["AC", "TA"]);

function Flag({ code }) {
  const [broken, setBroken] = useState(false);
  if (NO_FLAG.has(code) || broken) {
    return (
      <span className="w-6 flex justify-center shrink-0">
        <Globe size={17} className="text-gray-900" />
      </span>
    );
  }
  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt=""
      onError={() => setBroken(true)}
      className="w-6 h-4 object-cover rounded-xs shrink-0"
    />
  );
}

function ModalContent({ value, country: initialCountry, onSelect, onCountrySelect, onClose }) {
  const [selected, setSelected] = useState(value);
  const [menuOpen, setMenuOpen] = useState(false);
  const [country, setCountry] = useState(
    COUNTRIES.find((item) => item.name === initialCountry)?.code || "PK",
  );
  const [countryOpen, setCountryOpen] = useState(false);
  const [query, setQuery] = useState("");
  const menuRef = useRef(null);
  const countryRef = useRef(null);

  const filtered = COUNTRIES.filter((c) =>
    c.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  // Esc closes the open dropdown first, then the whole screen
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (countryOpen) setCountryOpen(false);
      else if (menuOpen) setMenuOpen(false);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, countryOpen, onClose]);

  // click outside closes whichever dropdown is open
  useEffect(() => {
    const onDown = (e) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (countryOpen && countryRef.current && !countryRef.current.contains(e.target)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen, countryOpen]);

  const choose = (label) => {
    setSelected(label);
    setMenuOpen(false);
    onSelect?.(label);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-business-title"
      className="fixed inset-0 overflow-y-auto bg-black/50 p-4 text-gray-900 font-sans"
      style={{ zIndex: 10000 }}
    >
      <div className="w-full max-w-190 min-h-[80vh] mx-auto my-8 overflow-hidden rounded-2xl bg-[#f0efed] shadow-2xl">
        <div className="px-4 py-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Building2 size={17} strokeWidth={1.75} />
            <h1 id="edit-business-title" className="text-xl font-semibold">
              Edit business details
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-gray-900 bg-gray-200 hover:bg-gray-300 rounded-lg px-3 py-1.5"
          >
            Close
          </button>
        </div>

        {/* About your business */}
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">
            About your business
          </h2>
          <p className="text-sm text-gray-900 mb-1.5">
            What type of business do you have?
          </p>

          <div className="flex items-center gap-1.5">
            {/* Country */}
            <div className="relative" ref={countryRef}>
              <button
                type="button"
                aria-label="Country"
                aria-haspopup="listbox"
                aria-expanded={countryOpen}
                onClick={() => {
                  setCountryOpen((v) => !v);
                  setMenuOpen(false);
                  setQuery("");
                }}
                className="flex items-center gap-1 border border-gray-400 rounded-lg px-2 py-2 bg-[#fdfdfd] hover:bg-gray-50"
              >
                <Flag code={country} />
                <ChevronsUpDown size={14} className="text-gray-700" />
              </button>

              {countryOpen && (
                <div className="absolute left-0 top-full mt-1 w-87.5 bg-white rounded-xl border border-gray-200 shadow-xl z-40">
                  <div className="p-1.5">
                    <input
                      autoFocus
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search countries..."
                      className="w-full rounded-lg border border-gray-400 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div role="listbox" className="max-h-105 overflow-y-auto px-1.5 pb-1.5">
                    {filtered.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        role="option"
                        aria-selected={country === c.code}
                        onClick={() => {
                          setCountry(c.code);
                          onCountrySelect?.(c.name);
                          setCountryOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm text-gray-900 hover:bg-gray-200 ${
                          country === c.code ? "bg-gray-200" : ""
                        }`}
                      >
                        <Flag code={c.code} />
                        {c.name}
                      </button>
                    ))}
                    {filtered.length === 0 && (
                      <div className="px-3 py-6 text-center text-sm text-gray-500">
                        No countries found
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Business type */}
            <div className="relative flex-1" ref={menuRef}>
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setCountryOpen(false);
                }}
                className="w-full flex items-center justify-between border border-gray-400 rounded-lg px-3 py-2 text-sm bg-[#fdfdfd] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-800/30"
              >
                <span className={selected ? "text-gray-900" : "text-gray-700"}>
                  {selected || "Select business type"}
                </span>
                <ChevronsUpDown size={14} className="text-gray-700" />
              </button>

              {menuOpen && (
                <div
                  role="listbox"
                  className="absolute left-0 right-0 top-full mt-1 max-h-125 overflow-y-auto bg-white rounded-xl border border-gray-200 shadow-xl py-2 z-30"
                >
                  {BUSINESS_TYPES.map(({ group, options }) => (
                    <div key={group}>
                      <div className="px-4 pt-1.5 pb-1 text-sm font-semibold text-gray-500">
                        {group}
                      </div>
                      {options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          role="option"
                          aria-selected={selected === opt.label}
                          onClick={() => choose(opt.label)}
                          className={`block w-[calc(100%-1rem)] mx-2 text-left rounded-lg px-2 py-2.5 hover:bg-gray-100 ${
                            selected === opt.label ? "bg-gray-100" : ""
                          }`}
                        >
                          <div className="text-sm font-semibold text-gray-900">
                            {opt.label}
                          </div>
                          <div className="text-sm text-gray-700 mt-0.5 pr-6">
                            {opt.description}
                          </div>
                          {opt.examples && (
                            <div className="text-sm text-gray-500 mt-0.5">
                              {opt.examples}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function EditBusinessDetailsModal({
  open,
  value = "",
  country = "Pakistan",
  onSelect,
  onCountrySelect,
  onClose,
}) {
  if (!open) return null;
  return (
    <ModalContent
      value={value}
      country={country}
      onSelect={onSelect}
      onCountrySelect={onCountrySelect}
      onClose={onClose}
    />
  );
}
