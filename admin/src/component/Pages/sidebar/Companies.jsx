import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  Briefcase,
  Check,
  ChevronLeft,
  ChevronsUpDown,
  Info,
  Mic,
  PanelRight,
  Plus,
  Search,
  X,
} from "lucide-react";

/* ---------- Illustration: storefront + document ---------- */
const B2BIllustration = () => (
  <svg viewBox="0 0 160 150" className="h-37.5 w-40" fill="none">
    <defs>
      <clipPath id="b2bDisc">
        <circle cx="62" cy="75" r="74" />
      </clipPath>
    </defs>

    {/* grey disc */}
    <circle cx="62" cy="75" r="74" fill="#eeeff0" />

    {/* teal storefront panel */}
    <rect x="14" y="18" width="94" height="114" rx="2" fill="#5ab2ab" />
    <rect x="14" y="108" width="94" height="24" fill="#1f948a" />
    <g clipPath="url(#b2bDisc)">
      <polygon points="14,132 14,60 40,132" fill="#1f948a" opacity=".55" />
    </g>

    {/* signboard lines */}
    <rect x="22" y="24" width="86" height="5" fill="#9ea2a6" />
    <rect x="26" y="34" width="82" height="12" fill="#e7e8ea" />
    <rect x="62" y="37" width="46" height="3" fill="#a9adb1" />
    <rect x="22" y="48" width="86" height="5" fill="#9ea2a6" />

    {/* awning + shop */}
    <rect x="28" y="58" width="80" height="8" fill="#e8715e" />
    <rect x="30" y="66" width="78" height="42" fill="#ee7c68" />
    <rect x="46" y="76" width="42" height="32" fill="#c8402f" opacity=".85" />
    <rect x="52" y="82" width="8" height="26" fill="#fff" />
    <rect x="66" y="82" width="10" height="26" fill="#fff" />
    <rect x="82" y="82" width="8" height="26" fill="#f6e3dd" />
    <rect x="22" y="96" width="9" height="12" rx="1" fill="#c8402f" />

    {/* white document panel */}
    <rect x="86" y="18" width="46" height="114" fill="#fff" />
    <rect x="96" y="30" width="34" height="4" rx="2" fill="#ececec" />
    <rect x="96" y="44" width="38" height="3" rx="1.5" fill="#ececec" />
    <rect x="96" y="56" width="38" height="3" rx="1.5" fill="#ececec" />
    <rect x="96" y="86" width="30" height="9" rx="4.5" fill="#0f8460" />
  </svg>
);

/* ---------- Floating Sidekick bar ---------- */
function SidekickBar() {
  return (
    <div className="fixed bottom-2 left-1/2 w-94 max-w-[calc(100%-24px)] -translate-x-1/2">
      <div className="flex h-12.5 items-center gap-2.5 rounded-full border border-gray-200 bg-white pl-4 pr-3 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 ring-2 ring-indigo-200">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5">
            <circle cx="6.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <circle cx="13.5" cy="10" r="3" fill="none" stroke="#fff" strokeWidth="1.2" />
            <line x1="9.5" y1="10" x2="10.5" y2="10" stroke="#fff" strokeWidth="1.2" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Work with Sidekick"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
        <button type="button" aria-label="Add" className="text-gray-600 hover:text-gray-900">
          <Plus className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <button type="button" aria-label="Voice" className="text-gray-600 hover:text-gray-900">
          <Mic className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <span className="h-4 w-px bg-gray-200" />
        <button type="button" aria-label="Toggle panel" className="text-gray-600 hover:text-gray-900">
          <PanelRight className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}


/* ---------- Small form building blocks ---------- */
const inputCls =
  "h-8 w-full rounded-lg border border-gray-300 bg-white px-3 text-[13px] text-gray-900 shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none";

const Card = ({ children, className = "" }) => (
  <div className={`rounded-[18px] border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ children }) => (
  <h2 className="mb-3 text-[14px] font-medium text-gray-900">{children}</h2>
);

const Label = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-[12.5px] font-medium text-gray-900">
    {children}
  </label>
);

const Help = ({ children }) => <p className="mt-1.5 text-[11.5px] text-gray-600">{children}</p>;

const Checkbox = ({ id, checked, onChange, children }) => (
  <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-[12.5px] text-gray-900">
    <input id={id} type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
    <span
      className={`flex h-4 w-4 items-center justify-center rounded-sm border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
        checked ? "border-gray-900 bg-gray-900" : "border-gray-300 bg-white"
      }`}
    >
      {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
    </span>
    {children}
  </label>
);

const Radio = ({ id, name, checked, onChange, children, hint }) => (
  <label htmlFor={id} className="flex cursor-pointer items-start gap-2 text-[12.5px] text-gray-900">
    <input id={id} name={name} type="radio" checked={checked} onChange={onChange} className="peer sr-only" />
    <span
      className={`mt-px h-4 w-4 shrink-0 rounded-full border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
        checked ? "border-[5px] border-gray-900 bg-white" : "border-gray-300 bg-white"
      }`}
    />
    <span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-gray-600">{hint}</span>}
    </span>
  </label>
);

const SelectField = ({ id, value, onChange, options }) => (
  <div className="relative">
    <select
      id={id}
      value={value}
      onChange={onChange}
      className="h-8 w-full appearance-none rounded-lg border border-gray-300 bg-white pl-3 pr-9 text-[13px] text-gray-900 shadow-[0_1px_0_rgba(0,0,0,0.04)] focus:border-gray-900 focus:outline-none"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
    <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-700" />
  </div>
);

/* ---------- Page: New company ---------- */
function NewCompany({ onBack, onCreated }) {
  const [sameBilling, setSameBilling] = useState(true);
  const [oneTime, setOneTime] = useState(false);
  const [orderMode, setOrderMode] = useState("auto");
  const [terms, setTerms] = useState("No payment terms");
  const [taxSetting, setTaxSetting] = useState("Collect tax");
  const [name, setName] = useState("");
  const [externalId, setExternalId] = useState("");
  const [contactId, setContactId] = useState("");
  const [address, setAddress] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [locationId, setLocationId] = useState("");
  const [taxId, setTaxId] = useState("");
  const [customers, setCustomers] = useState([]);
  const [contactSearch, setContactSearch] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/customers")
      .then((data) => active && setCustomers(Array.isArray(data) ? data : []))
      .catch((requestError) => active && setError(requestError.message || "Contacts load nahi ho sakay."));
    return () => { active = false; };
  }, []);

  const matchingCustomers = useMemo(() => {
    const query = contactSearch.trim().toLowerCase();
    return query
      ? customers.filter((customer) =>
          `${customer.name} ${customer.email}`.toLowerCase().includes(query)
        )
      : customers;
  }, [customers, contactSearch]);

  const saveCompany = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Company name required hai.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const company = await apiRequest("/companies", {
        method: "POST",
        body: {
          name: name.trim(),
          externalId: externalId.trim(),
          mainContact: contactId || null,
          location: {
            locationId: locationId.trim(),
            shippingAddress: address.trim(),
            billingAddress: sameBilling ? address.trim() : billingAddress.trim(),
          },
          paymentTerms: terms,
          allowOneTimeAddress: oneTime,
          orderSubmission: orderMode,
          taxId: taxId.trim(),
          taxSetting,
        },
      });
      onCreated(company);
      onBack();
    } catch (requestError) {
      setError(requestError.message || "Company save nahi ho saki.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={saveCompany} className="relative min-h-screen bg-white pb-28 font-sans text-gray-900 antialiased">
      {/* top bar */}
      <header className="flex items-center gap-3 px-3 pt-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to companies"
          className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <div className="flex items-center gap-2 text-gray-700">
          <Briefcase className="h-3.75 w-3.75" strokeWidth={1.8} />
          <span className="text-[13px] font-medium">Companies</span>
        </div>
        <button type="submit" disabled={saving} className="ml-auto rounded-full bg-gray-900 px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50">
          {saving ? "Saving..." : "Save company"}
        </button>
      </header>

      <main className="mx-auto mt-5.5 w-full max-w-196.5 px-4">
        <h1 className="mb-3 text-[24px] font-medium tracking-[-0.01em]">New company</h1>
        {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}

        {/* company details */}
        <Card>
          <Label htmlFor="company-name">Company name</Label>
          <input id="company-name" required value={name} onChange={(event) => setName(event.target.value)} type="text" className={inputCls} />
          <Help>This will appear in customer accounts and at checkout.</Help>

          <div className="mt-4">
            <Label htmlFor="company-id">Company ID</Label>
            <input id="company-id" value={externalId} onChange={(event) => setExternalId(event.target.value)} type="text" className={inputCls} />
            <Help>Add an existing external ID or create a unique ID.</Help>
          </div>
        </Card>

        {/* main contact */}
        <div className="mt-8.5">
          <SectionTitle>Main contact</SectionTitle>
          <Card>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-900" />
              <input
                type="search"
                value={contactSearch}
                onChange={(event) => setContactSearch(event.target.value)}
                placeholder="Search contacts"
                aria-label="Search contacts"
                className={`${inputCls} pl-9 placeholder:text-gray-700`}
              />
            </div>
            <select
              value={contactId}
              onChange={(event) => setContactId(event.target.value)}
              aria-label="Main contact"
              className={`${inputCls} mt-3`}
            >
              <option value="">No main contact</option>
              {matchingCustomers.map((customer) => (
                <option key={customer._id} value={customer._id}>
                  {customer.name} ({customer.email})
                </option>
              ))}
            </select>
          </Card>
        </div>

        {/* location */}
        <div className="mt-8.5">
          <SectionTitle>Location</SectionTitle>
          <p className="-mt-1 mb-3 text-[12.5px] leading-5 text-gray-600">
            Add a location to this company. This is where you’ll ship products to. Each location can
            have custom catalogs, checkout settings, and more. You can add more locations later.
          </p>

          <Card>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12.5px] font-medium">Shipping address</span>
              <button type="button" onClick={() => setAddress("")} className="text-[12.5px] text-blue-700 hover:underline">
                Clear
              </button>
            </div>
            <input
              type="text"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Shipping address"
              aria-label="Shipping address"
              className={inputCls}
            />

            <div className="mt-4">
              <Checkbox id="same-billing" checked={sameBilling} onChange={(e) => setSameBilling(e.target.checked)}>
                Billing address same as shipping address
              </Checkbox>
            </div>
            {!sameBilling && (
              <input
                type="text"
                value={billingAddress}
                onChange={(event) => setBillingAddress(event.target.value)}
                placeholder="Billing address"
                aria-label="Billing address"
                className={`${inputCls} mt-3`}
              />
            )}

            <div className="mt-4">
              <Label htmlFor="location-id">Location ID</Label>
              <input id="location-id" value={locationId} onChange={(event) => setLocationId(event.target.value)} type="text" className={inputCls} />
              <Help>Add an existing external ID or create a unique ID.</Help>
            </div>
          </Card>
        </div>

        {/* catalogs */}
        <div className="mt-8.5">
          <SectionTitle>Catalogs</SectionTitle>
          <Card className="py-4.5">
            <p className="text-[12.5px] text-gray-800">
              No catalogs available. Go to Markets to add market catalogs.
            </p>
          </Card>
        </div>

        {/* payment terms */}
        <div className="mt-8.5">
          <SectionTitle>Payment terms</SectionTitle>
          <Card>
            <SelectField
              id="payment-terms"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              options={["No payment terms", "Due on receipt", "Net 7", "Net 15", "Net 30", "Net 45", "Net 60"]}
            />
          </Card>
        </div>

        {/* checkout */}
        <div className="mt-8.5">
          <SectionTitle>Checkout</SectionTitle>
          <Card>
            <p className="mb-2 text-[12.5px] font-medium">Ship to address</p>
            <Checkbox id="one-time" checked={oneTime} onChange={(e) => setOneTime(e.target.checked)}>
              Allow customers to ship to any one-time address
            </Checkbox>

            <p className="mb-2 mt-4 text-[12.5px] font-medium">Order submission</p>
            <div className="space-y-2.5">
              <Radio
                id="order-auto"
                name="order-mode"
                checked={orderMode === "auto"}
                onChange={() => setOrderMode("auto")}
                hint="Orders without shipping addresses will be submitted as draft orders"
              >
                Automatically submit orders
              </Radio>
              <Radio
                id="order-draft"
                name="order-mode"
                checked={orderMode === "draft"}
                onChange={() => setOrderMode("draft")}
              >
                Submit all orders as drafts for review
              </Radio>
            </div>
          </Card>
        </div>

        {/* tax details */}
        <div className="mt-8.5">
          <SectionTitle>Tax details</SectionTitle>
          <Card>
            <Label htmlFor="tax-id">Tax ID</Label>
            <input id="tax-id" value={taxId} onChange={(event) => setTaxId(event.target.value)} type="text" className={inputCls} />

            <div className="mt-4">
              <Label htmlFor="tax-settings">Tax settings</Label>
              <SelectField
                id="tax-settings"
                value={taxSetting}
                onChange={(e) => setTaxSetting(e.target.value)}
                options={["Collect tax", "Don't collect tax", "Collect tax unless exemption applies"]}
              />
            </div>
          </Card>
        </div>
      </main>

      <SidekickBar />
    </form>
  );
}

/* ---------- Page ---------- */
export default function Companies() {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [view, setView] = useState("list");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/companies")
      .then((data) => active && setCompanies(Array.isArray(data) ? data : []))
      .catch((error) => active && setLoadError(error.message || "Companies load nahi ho sakin."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const handleCompanyCreated = (company) => {
    setCompanies((current) => [company, ...current]);
  };

  if (view === "new") {
    return (
      <NewCompany
        onBack={() => setView("list")}
        onCreated={handleCompanyCreated}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-white font-sans text-gray-900 antialiased">
      {/* top bar */}
      <header className="flex items-center gap-2.5 px-5 py-4.5">
        <Briefcase className="h-4.25 w-4.25" strokeWidth={1.8} />
        <h1 className="text-[13px] font-medium">Companies</h1>
        <button
          type="button"
          onClick={() => setView("new")}
          className="ml-auto rounded-full bg-[#1a1a1a] px-3 py-2 text-[12px] font-semibold text-white hover:bg-black"
        >
          Add company
        </button>
      </header>

      <main className="px-4">
        {/* info banner (X appears on hover / keyboard focus) */}
        {bannerOpen && (
          <div className="group relative flex items-center gap-2 rounded-xl bg-[#d3f3fd] px-5 py-4.25">
            <Info className="h-3.75 w-3.75 shrink-0 fill-[#00b4e0] text-white" strokeWidth={2.2} />
            <p className="min-w-0 flex-1 text-[13px] leading-4.5">
              <span className="mr-1.5 font-semibold text-gray-900">App behavior with B2B orders</span>
              <span className="text-[#0b5a6e]">
                Some apps may not attribute B2B orders correctly on your current plan. Check that B2B
                orders are assigned to a company, not just an individual customer. If you notice orders
                are not assigned to a company, contact the app developer.
              </span>
            </p>
            <button
              type="button"
              aria-label="Dismiss banner"
              onClick={() => setBannerOpen(false)}
              className="absolute -right-1 -top-2 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-900 opacity-0 shadow-[0_1px_3px_rgba(0,0,0,0.15)] transition-opacity hover:bg-gray-50 focus-visible:opacity-100 group-hover:opacity-100"
            >
              <X className="h-3 w-3" strokeWidth={2.5} />
            </button>
          </div>
        )}

        {loadError && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{loadError}</p>}
        {loading ? (
          <p role="status" className="py-12 text-center text-sm text-gray-600">Loading companies...</p>
        ) : companies.length > 0 ? (
          <section className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="grid grid-cols-[2fr_2fr_1fr] border-b border-gray-200 bg-gray-50 px-4 py-3 text-xs font-medium text-gray-600">
              <span>Company</span>
              <span>Main contact</span>
              <span>Location</span>
            </div>
            {companies.map((company) => (
              <div key={company._id} className="grid grid-cols-[2fr_2fr_1fr] items-center border-b border-gray-100 px-4 py-3 text-sm last:border-b-0">
                <div>
                  <p className="font-medium">{company.name}</p>
                  {company.externalId && <p className="mt-0.5 text-xs text-gray-500">ID: {company.externalId}</p>}
                </div>
                <span className="text-gray-700">{company.mainContact?.name || "—"}</span>
                <span className="truncate text-gray-700">{company.location?.shippingAddress || "—"}</span>
              </div>
            ))}
          </section>
        ) : (
        <section className={`${bannerOpen ? "mt-4" : "mt-0"} flex h-98 flex-col items-center rounded-3xl border border-gray-200 bg-white pt-9 shadow-[0_1px_4px_rgba(0,0,0,0.04)]`}>
          <B2BIllustration />

          <h2 className="mt-1 text-center text-[15px] font-medium">
            Bring the power of customization to your B2B business
          </h2>
          <p className="mt-2 max-w-95 text-center text-[12px] leading-4.5 text-gray-900">
            Everything you need for B2B in one place. Get started by adding a company and assigning
            custom pricing, net payment terms, and permissions for multiple locations and buyers.
          </p>

          <button
            type="button"
            onClick={() => setView("new")}
            className="mt-4.25 rounded-full bg-[#1a1a1a] px-3 py-2 text-[12px] font-semibold text-white shadow-[inset_0_-1px_0_rgba(255,255,255,0.15)] transition hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            Add company
          </button>
        </section>
        )}

        <p className="mt-6.75 text-center text-[12px] font-medium">
          <a href="#" className="hover:underline">
            Learn more about companies
          </a>
        </p>
      </main>

      <SidekickBar />
    </div>
  );
}