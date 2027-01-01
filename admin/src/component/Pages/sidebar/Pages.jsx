import React, { useEffect, useRef, useState } from "react";

const initialPages = [
  {
    id: 1,
    title: "Your Privacy Choices",
    visible: true,
    content:
      "As described in our Privacy Policy, we collect personal information from your interactions with us and ou…",
    updated: "Sep 18 at 3:53 am",
  },
  { id: 2, title: "Contact", visible: true, content: "", updated: "Sep 18 at 3:53 am" },
];

const Icon = ({ children, className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const btn =
  "rounded-lg border border-neutral-300/70 bg-white shadow-[0_1px_0_rgba(26,26,26,.07)] hover:bg-neutral-50";

export default function Pages() {
  const [pages, setPages] = useState(initialPages);
  const [selected, setSelected] = useState([]);
  const headRef = useRef(null);
  const [menu, setMenu] = useState(null); // { top, right } when open
  const moreRef = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "mousedown" && moreRef.current?.contains(e.target)) return;
      setMenu(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [menu]);

  const toggleMenu = (e) => {
    if (menu) return setMenu(null);
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ top: r.bottom + 6, right: window.innerWidth - r.right });
  };

  const deleteSelected = () => {
    setPages((ps) => ps.filter((p) => !selected.includes(p.id)));
    setSelected([]);
    setMenu(null);
  };

  const count = selected.length;
  const allSelected = count > 0 && count === pages.length;

  useEffect(() => {
    if (headRef.current) headRef.current.indeterminate = count > 0 && !allSelected;
  }, [count, allSelected]);

  const toggleOne = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () => setSelected(allSelected || count > 0 ? [] : pages.map((p) => p.id));
  const setVisibility = (visible) =>
    setPages((ps) => ps.map((p) => (selected.includes(p.id) ? { ...p, visible } : p)));

  const Badge = ({ visible }) => (
    <span
      className={`inline-block rounded-lg px-2 py-0.5 text-[12.5px] font-medium ${
        visible ? "bg-[#affebf] text-[#014b40]" : "bg-[#e3e3e3] text-[#303030]"
      }`}
    >
      {visible ? "Visible" : "Hidden"}
    </span>
  );

  return (
    <div className="min-h-screen bg-[#f1f1f1] font-sans text-[#303030]">
      <div className="mx-auto max-w-[1650px] px-5 pb-10 pt-4">
        {/* Header */}
        <header className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className="h-5 w-5">
              <rect x="3" y="3" width="14" height="10" rx="2" />
              <path d="M6 16h8M8 7.5h.01M12 7.5h.01" />
            </Icon>
            <h1 className="text-[17px] font-semibold">Pages</h1>
          </div>
          <button className="rounded-lg bg-[#303030] px-3 py-1.5 text-[13px] font-semibold text-white shadow-[inset_0_-1px_0_rgba(255,255,255,.15)] hover:bg-black">
            Add page
          </button>
        </header>

        {/* Banner */}
        <section className="mb-4 overflow-hidden rounded-xl bg-white shadow-[0_1px_0_rgba(26,26,26,.07),0_0_0_1px_rgba(0,0,0,.05)]">
          <div className="flex items-center gap-2 bg-[#ffb800] px-4 py-2.5">
            <Icon>
              <path d="M10 3 18 17H2L10 3Z" />
              <path d="M10 8v4M10 14.2h.01" />
            </Icon>
            <span className="text-[13px] font-semibold">Store access is restricted</span>
          </div>
          <div className="px-4 py-3.5">
            <p className="mb-2.5 text-[13px]">Only visitors with the password can access your online store.</p>
            <button className={`${btn} px-3 py-1.5 text-[12.5px] font-medium`}>Manage access</button>
          </div>
        </section>

        {/* Table card */}
        <section className="overflow-hidden rounded-xl bg-white shadow-[0_1px_0_rgba(26,26,26,.07),0_0_0_1px_rgba(0,0,0,.05)]">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-3 py-2.5">
            <div className="flex items-center gap-1">
              <button className="rounded-lg bg-[#e3e3e3] px-3 py-1 text-[13px] font-medium">All</button>
              <button aria-label="Add view" className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100">
                <Icon><path d="M10 4v12M4 10h12" /></Icon>
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button aria-label="Search and filter" className={`${btn} flex h-7 items-center gap-1.5 px-2`}>
                <Icon><circle cx="8.5" cy="8.5" r="4.5" /><path d="m12 12 3.5 3.5" /></Icon>
                <Icon><path d="M4 6h12M6 10h8M8 14h4" /></Icon>
              </button>
              <button aria-label="Sort" className={`${btn} flex h-7 w-8 items-center justify-center`}>
                <Icon><path d="M7 16V4M7 4 4 7M7 4l3 3M13 4v12M13 16l-3-3M13 16l3-3" /></Icon>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-205 border-t border-neutral-200 text-[13px]">
              <thead>
                {count === 0 ? (
                  <tr className="bg-[#f7f7f7] text-[12.5px] font-medium text-[#616161]">
                    <th className="w-10 py-2 pl-3 text-left">
                      <input ref={headRef} type="checkbox" checked={false} onChange={toggleAll} className="h-4 w-4 rounded border-neutral-400 align-middle accent-black" />
                    </th>
                    <th className="w-[30%] py-2 text-left font-medium">
                      <span className="inline-flex items-center gap-1">
                        Title
                        <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m3 4.5 3-3 3 3M3 7.5l3 3 3-3" />
                        </svg>
                      </span>
                    </th>
                    <th className="w-[12%] py-2 text-left font-medium">Visibility</th>
                    <th className="py-2 text-left font-medium">Content</th>
                    <th className="w-35 py-2 pr-3 text-right font-medium">Updated</th>
                  </tr>
                ) : (
                  <tr className="bg-white text-[13px] font-medium">
                    <th className="w-10 py-2 pl-3 text-left">
                      {/* dash (indeterminate) when some rows are selected, tick when all */}
                      <button
                        onClick={toggleAll}
                        aria-label="Clear selection"
                        className="flex h-4 w-4 items-center justify-center rounded bg-[#303030] text-white"
                      >
                        {allSelected ? (
                          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m2.5 6.2 2.4 2.4 4.6-5" /></svg>
                        ) : (
                          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 6h6" /></svg>
                        )}
                      </button>
                    </th>
                    <th colSpan={3} className="py-2 text-left font-medium">{count} selected</th>
                    <th className="py-2 pr-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setVisibility(true)} className={`${btn} px-2.5 py-1 text-[12.5px] font-medium`}>Set as visible</button>
                        <button onClick={() => setVisibility(false)} className={`${btn} px-2.5 py-1 text-[12.5px] font-medium`}>Set as hidden</button>
                        <button
                          ref={moreRef}
                          onClick={toggleMenu}
                          aria-label="More actions"
                          aria-haspopup="menu"
                          aria-expanded={!!menu}
                          className={`${btn} flex h-7 w-8 items-center justify-center ${menu ? "bg-neutral-100" : ""}`}
                        >
                          <Icon><path d="M4.5 10h.01M10 10h.01M15.5 10h.01" strokeWidth="2.6" /></Icon>
                        </button>
                        {menu && (
                          <div
                            role="menu"
                            style={{ position: "fixed", top: menu.top, right: menu.right }}
                            className="z-50 min-w-40 rounded-xl bg-white p-1 shadow-[0_8px_20px_rgba(0,0,0,.18),0_0_0_1px_rgba(0,0,0,.06)]"
                          >
                            <button
                              role="menuitem"
                              onClick={deleteSelected}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#8e0b21] hover:bg-[#fff1f1]"
                            >
                              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 6h12M8 6V4.5h4V6M5.5 6l.7 9.5h7.6l.7-9.5M8.5 9v4M11.5 9v4" />
                              </svg>
                              Delete pages
                            </button>
                          </div>
                        )}
                      </div>
                    </th>
                  </tr>
                )}
              </thead>
              <tbody>
                {pages.map((p) => {
                  const isSel = selected.includes(p.id);
                  return (
                    <tr key={p.id} className={`border-t border-neutral-200 ${isSel ? "bg-[#f1f1f1]" : "hover:bg-neutral-50"}`}>
                      <td className="py-2 pl-3">
                        <input type="checkbox" checked={isSel} onChange={() => toggleOne(p.id)} className="h-4 w-4 rounded border-neutral-400 align-middle accent-black" />
                      </td>
                      <td className="py-2 font-semibold">{p.title}</td>
                      <td className="py-2"><Badge visible={p.visible} /></td>
                      <td className="max-w-0 truncate py-2 pr-6 text-[#616161]">{p.content}</td>
                      <td className="py-2 pr-3 text-right text-[#616161]">{p.updated}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-6 text-center text-[12.5px]">
          Learn more about <a href="#" className="underline underline-offset-2">pages</a>
        </p>
      </div>
    </div>
  );
}