import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

/* ---------- small building blocks ---------- */

const Card = ({ children, className = "" }) => (
  <section
    className={`bg-white rounded-xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.08)] overflow-hidden ${className}`}
  >
    {children}
  </section>
);

const Title = ({ children }) => (
  <h2 className="text-[13px] font-semibold text-[#303030] leading-5">{children}</h2>
);

const Sub = ({ children }) => (
  <p className="text-[13px] text-[#616161] leading-5">{children}</p>
);

const Btn = ({ children, onClick, primary, disabled, type = "button" }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`px-3 py-1 text-[13px] font-medium rounded-lg border shadow-[0_1px_0_rgba(0,0,0,0.08)] ${
      disabled
        ? "bg-[#e3e3e3] text-[#b5b5b5] border-[#e3e3e3] shadow-none cursor-not-allowed"
        : primary
        ? "bg-[#303030] text-white border-[#303030] hover:bg-[#1a1a1a]"
        : "bg-white text-[#303030] border-[#e3e3e3] hover:bg-[#f7f7f7]"
    }`}
  >
    {children}
  </button>
);

const Modal = ({ title, onClose, onSave, saveDisabled, wide, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
    <div
      className={`w-full ${wide ? "max-w-155" : "max-w-120"} max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-4 py-4 bg-[#f7f7f7] border-b border-[#e3e3e3]">
        <h3 className="text-[14px] font-semibold text-[#303030]">{title}</h3>
        <button onClick={onClose} className="text-[#616161] hover:text-[#303030] px-1" aria-label="Close">
          <svg viewBox="0 0 20 20" className="w-5 h-5" fill="currentColor">
            <path d="M6.7 5.3a1 1 0 00-1.4 1.4L8.6 10l-3.3 3.3a1 1 0 101.4 1.4L10 11.4l3.3 3.3a1 1 0 001.4-1.4L11.4 10l3.3-3.3a1 1 0 00-1.4-1.4L10 8.6 6.7 5.3z" />
          </svg>
        </button>
      </div>
      <div className="p-4">{children}</div>
      <div className="flex justify-end gap-2 px-4 py-4 border-t border-[#e3e3e3]">
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn primary disabled={saveDisabled} onClick={onSave}>Save</Btn>
      </div>
    </div>
  </div>
);

const inputCls =
  "w-full rounded-lg border border-[#8a8a8a] bg-[#fdfdfd] px-3 py-2 text-[13px] text-[#303030] outline-none focus:border-[#005bd3] focus:ring-2 focus:ring-[#005bd3]/30";

const Field = ({ label, children }) => (
  <label className="block">
    <span className="block text-[13px] text-[#303030] mb-1">{label}</span>
    {children}
  </label>
);

const ImagePicker = ({ label, value, onChange }) => (
  <Field label={label}>
    <div className="flex items-center gap-3">
      <div className="w-14 h-14 rounded-lg border border-dashed border-[#8a8a8a] bg-[#f7f7f7] overflow-hidden flex items-center justify-center text-[#8a8a8a] text-xs">
        {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : "None"}
      </div>
      <input
        type="file"
        accept="image/*"
        className="text-[13px]"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange(URL.createObjectURL(f));
        }}
      />
      {value && (
        <button type="button" onClick={() => onChange("")} className="text-[13px] text-[#005bd3] underline">
          Remove
        </button>
      )}
    </div>
  </Field>
);

const DashedCircle = () => (
  <span className="inline-block w-4 h-4 rounded-full border-[1.5px] border-dashed border-[#8a8a8a] shrink-0" />
);

const CheckCircle = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0 text-[#0c6e4f]" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="10" cy="10" r="7.5" />
    <path d="M6.8 10.3l2.2 2.2 4.2-4.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Chevron = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#616161]" fill="currentColor">
    <path d="M7.3 4.7a1 1 0 011.4 0l4.6 4.6a1 1 0 010 1.4l-4.6 4.6a1 1 0 01-1.4-1.4L11.2 10 7.3 6.1a1 1 0 010-1.4z" />
  </svg>
);

const Toggle = ({ checked, onChange }) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative w-9 h-5 rounded-full border transition-colors shrink-0 ${
      checked ? "bg-[#303030] border-[#303030]" : "bg-[#e3e3e3] border-[#d4d4d4]"
    }`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
        checked ? "translate-x-4" : ""
      }`}
    />
  </button>
);

/* simple icons */
const Icon = ({ d, extra }) => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#4a4a4a] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
    {extra}
  </svg>
);
const ImageIcon = () => (
  <Icon d="M4 4h12a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1zM3.5 14l4-4 3 3 2-2 4 4" extra={<circle cx="7" cy="7.5" r="1" />} />
);
const TextIcon = () => <Icon d="M4 4h12v12H4zM7 8h6M7 11h6M7 14h3" />;
const LinkIcon = () => <Icon d="M8.5 11.5a3 3 0 004.2 0l2.3-2.3a3 3 0 00-4.2-4.2l-.8.8M11.5 8.5a3 3 0 00-4.2 0L5 10.8a3 3 0 004.2 4.2l.8-.8" />;
const TagIcon = () => <Icon d="M3 3h6l8 8-6 6-8-8zM7 7h.01" />;
const TruckIcon = () => <Icon d="M2 5h9v8H2zM11 8h4l3 3v2h-7zM5.5 15.5h.01M14.5 15.5h.01" />;
const ReturnIcon = () => <Icon d="M4 4h12v12H4zM7 9h5a2 2 0 010 4H9M8.5 7.5L7 9l1.5 1.5" />;

/* ---------- data ---------- */

const requirements = [
  { done: false, link: "Shopify Payments", rest: " account setup is done and payout bank account connected." },
  { done: false, link: "Payout bank account", rest: " currency is the same as your store currency" },
  { done: true, rest: "Billing address is in a supported country or region" },
  { done: true, rest: "Store currency set to a supported currency" },
  { done: true, rest: "Shopify plan is active" },
  { done: true, rest: "ID verification completed and store is compliant with our trust, safety, and fraud policies" },
];

const policies = [
  { icon: <TagIcon />, title: "Product policies", desc: "Set how your store handles products when suppliers share them" },
  { icon: <TruckIcon />, title: "Shipping policies", desc: "Set how shipping rate names and transit times display at checkout" },
  { icon: <ReturnIcon />, title: "Return policies", desc: "Set how your store handles returns for Collective orders" },
];

/* ---------- page ---------- */

export default function CollectiveSettings() {
  const navigate = useNavigate();
  const [discovery, setDiscovery] = useState(false);
  const [signup, setSignup] = useState(false);

  const [contact, setContact] = useState({
    first: "usman",
    last: "bahoo",
    email: "usmanbahoo381@gmail.com",
    phone: "",
    job: "",
  });
  const [brand, setBrand] = useState({ logo: "", cover: "", description: "", social: "" });
  const [modal, setModal] = useState(null); // "contact" | "brand" | null
  const [draft, setDraft] = useState({});

  const openModal = (type) => {
    setDraft(type === "contact" ? { ...contact } : { ...brand });
    setModal(type);
  };
  const save = () => {
    if (modal === "contact") setContact(draft);
    if (modal === "brand") setBrand(draft);
    setModal(null);
  };

  // Save is disabled until something changed (and required fields are filled)
  const source = modal === "contact" ? contact : brand;
  const changed = JSON.stringify(draft) !== JSON.stringify(source);
  const contactValid = !!(draft.first || "").trim() && /\S+@\S+\.\S+/.test(draft.email || "");
  const saveDisabled = !changed || (modal === "contact" && !contactValid);

  const brandItems = [
    { icon: <ImageIcon />, label: "Square logo", done: !!brand.logo },
    { icon: <ImageIcon />, label: "Cover image", done: !!brand.cover },
    { icon: <TextIcon />, label: "Short description", done: !!brand.description.trim() },
    { icon: <LinkIcon />, label: "Social links", done: !!brand.social.trim() },
  ];

  const completed = requirements.filter((r) => r.done).length;
  const pct = (completed / requirements.length) * 100;

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030] antialiased">
      {/* top bar */}
      <header className="flex items-center justify-between px-5 h-14.25 border-t border-black border-b border-b-[#e3e3e3] bg-[#f1f1f1]">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-md bg-linear-to-br from-teal-400 to-blue-500 flex items-center justify-center text-[10px] text-white">◆</span>
          <span className="text-[#8a8a8a] text-xs">›</span>
          <h1 className="text-[17px] font-semibold text-[#303030]">Settings</h1>
        </div>
        <button className="text-[#616161] tracking-widest text-lg leading-none px-2" aria-label="More actions">···</button>
      </header>

      <main className="max-w-158 mx-auto px-4 py-4 space-y-4 pb-10">
        {/* eligibility */}
        <Card>
          <div className="p-4">
            <div className="flex items-start justify-between">
              <Title>Start selling with Shopify Collective</Title>
              <span className="text-xs font-medium text-[#5e4200] bg-[#ffd79d] rounded-lg px-2 py-0.5">Ineligible</span>
            </div>
            <Sub>Your store must meet the following eligibility requirements</Sub>

            <div className="flex items-center gap-8 mt-3">
              <span className="text-[13px] text-[#616161] whitespace-nowrap">
                {completed} of {requirements.length} complete
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-[#e3e3e3] overflow-hidden">
                <div className="h-full bg-[#0c6e4f]" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <ul className="mt-3 space-y-2.5">
              {requirements.map((r, i) => (
                <li key={i} className="flex items-center gap-3 text-[13px] text-[#303030]">
                  {r.done ? <CheckCircle /> : <DashedCircle />}
                  <span>
                    {r.link && (
                      <a href="#" className="text-[#005bd3] underline">
                        {r.link}
                      </a>
                    )}
                    {r.rest}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-[#f7f7f7] px-4 py-3 text-[13px] text-[#616161]">
            <a href="#" className="text-[#005bd3] underline">Eligibility</a> is checked regularly and you'll receive a
            notification if it changes.
          </div>
        </Card>

        {/* contact */}
        <Card>
          <div className="p-4">
            <Title>Contact details</Title>
            <Sub>Manage the name and email your store uses to send and receive Collective emails</Sub>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-[#e3e3e3] px-3 py-3">
              <div>
                <p className="text-[13px] font-medium text-[#303030]">{`${contact.first} ${contact.last}`.trim()}</p>
                <p className="text-[13px] text-[#616161]">{contact.email}</p>
              </div>
              <Btn onClick={() => openModal("contact")}>Edit</Btn>
            </div>
          </div>
        </Card>

        {/* brand */}
        <Card>
          <div className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <Title>Brand</Title>
                <Sub>Upload brand assets to complete your profile and keep invitations on-brand</Sub>
              </div>
              <Btn onClick={() => navigate("/brand")}>Edit</Btn>
            </div>
            <ul className="mt-3 rounded-lg border border-[#e3e3e3] px-3 py-2 space-y-2.5">
              {brandItems.map((b) => (
                <li key={b.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-3 text-[13px] text-[#303030]">
                    {b.icon}
                    {b.label}
                  </span>
                  {b.done ? <CheckCircle /> : <DashedCircle />}
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* policies */}
        <Card>
          <div className="p-4">
            <Title>Policies</Title>
            <Sub>Edit policy defaults or customize automations for specific suppliers</Sub>
            <ul className="mt-3 rounded-lg border border-[#e3e3e3] divide-y divide-[#ebebeb]">
              {policies.map((p) => (
                <li key={p.title}>
                  <button className="w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-[#fafafa]">
                    <span className="self-start mt-0.5">{p.icon}</span>
                    <span className="flex-1">
                      <span className="block text-[13px] font-medium text-[#303030]">{p.title}</span>
                      <span className="block text-[13px] text-[#616161]">{p.desc}</span>
                    </span>
                    <span className="text-xs text-[#4a4a4a] bg-[#ebebeb] rounded-full min-w-5.5 h-5.5 flex items-center justify-center px-1.5">
                      1
                    </span>
                    <Chevron />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* discovery */}
        <Card>
          <div className="p-4">
            <div className="flex items-start justify-between gap-6">
              <div>
                <Title>Discovery</Title>
                <Sub>Make your brand visible to suppliers looking for retailers to partner with on Collective.</Sub>
              </div>
              <Toggle checked={discovery} onChange={setDiscovery} />
            </div>
            <div className={`mt-3 rounded-lg border border-[#e3e3e3] p-3 flex gap-3 ${discovery ? "" : "opacity-50"}`}>
              <input type="checkbox" defaultChecked disabled={!discovery} className="mt-1 w-4 h-4 accent-[#303030]" />
              <div>
                <p className="text-[13px] text-[#303030]">Get notifications for invites from suppliers (recommended)</p>
                <p className="text-[13px] text-[#616161]">Email notifications are sent when suppliers invite you to sell their products</p>
              </div>
            </div>
          </div>
        </Card>

        {/* signup link */}
        <Card>
          <div className="p-4 flex items-start justify-between gap-6">
            <div>
              <Title>Signup link</Title>
              <Sub>
                Share with eligible suppliers in your country/region who use the same currency to fast-track onboarding
                and product sharing.
              </Sub>
            </div>
            <Toggle checked={signup} onChange={setSignup} />
          </div>
        </Card>

        {/* terms */}
        <Card>
          <div className="p-4">
            <Title>Terms of Service</Title>
            <p className="mt-2 text-[13px] text-[#303030]">
              By using Shopify Collective, you agree to the{" "}
              <a href="#" className="underline">Terms of Service</a>
            </p>
          </div>
        </Card>
      </main>

      {modal === "contact" && (
        <Modal
          wide
          title="Edit contact details"
          onClose={() => setModal(null)}
          onSave={save}
          saveDisabled={saveDisabled}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
            <Field label="First name">
              <input
                className={inputCls}
                value={draft.first || ""}
                onChange={(e) => setDraft({ ...draft, first: e.target.value })}
              />
            </Field>
            <Field label="Last name">
              <input
                className={inputCls}
                value={draft.last || ""}
                onChange={(e) => setDraft({ ...draft, last: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputCls}
                value={draft.email || ""}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              />
            </Field>
            <Field label="Phone (optional)">
              <input
                type="tel"
                className={inputCls}
                value={draft.phone || ""}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              />
            </Field>
            <Field label="Job title (optional)">
              <input
                className={inputCls}
                value={draft.job || ""}
                onChange={(e) => setDraft({ ...draft, job: e.target.value })}
              />
            </Field>
          </div>
        </Modal>
      )}

      {modal === "brand" && (
        <Modal title="Edit brand" onClose={() => setModal(null)} onSave={save} saveDisabled={saveDisabled}>
          <div className="space-y-4">
          <ImagePicker label="Square logo" value={draft.logo} onChange={(v) => setDraft({ ...draft, logo: v })} />
          <ImagePicker label="Cover image" value={draft.cover} onChange={(v) => setDraft({ ...draft, cover: v })} />
          <Field label="Short description">
            <textarea
              rows={3}
              className={inputCls}
              value={draft.description || ""}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </Field>
          <Field label="Social links">
            <input
              className={inputCls}
              placeholder="https://instagram.com/yourstore"
              value={draft.social || ""}
              onChange={(e) => setDraft({ ...draft, social: e.target.value })}
            />
          </Field>
          </div>
        </Modal>
      )}
    </div>
  );
}