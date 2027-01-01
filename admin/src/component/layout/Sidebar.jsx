import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  Tag,
  Gem,
  User,
  Sprout,
  BadgePercent,
  Monitor,
  CircleDollarSign,
  BarChart2,
  Store,
  Bot,
  Sparkles,
  Settings,
  ChevronRight,
  CornerDownRight,
  Pencil,
  Eye,
} from "lucide-react";

// Small custom "G" mark for Google & YouTube, since lucide has no brand icon for it
function GoogleMark() {
  return (
    <div className="w-5 h-5 rounded-full bg-[#1a1a1a] flex items-center justify-center shrink-0">
      <span className="text-white text-[11px] font-bold leading-none">G</span>
    </div>
  );
}

function FinanceIcon({ size = 18, strokeWidth = 1.8, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m7.267 2.161-5.195 2.912a.63.63 0 0 0 .309 1.18h11.238a.63.63 0 0 0 .309-1.18l-5.195-2.912a1.5 1.5 0 0 0-1.466 0" />
      <path d="M1.75 14.25h12.5" />
      <path d="M2.25 11.75h11.5" />
      <path d="M4.25 7v4" />
      <path d="M6.75 7v4" />
      <path d="M9.25 7v4" />
      <path d="M11.75 7v4" />
    </svg>
  );
}

const NAV = [
  { id: "home", label: "Home", Icon: Home },
  { id: "orders", label: "Orders", Icon: Tag,  
    children: [
      { id: "drafts", label: "Drafts" },
      { id: "shipping-labels", label: "Shipping Labels" },
      { id: "abandoned checkouts", label: "Abandoned Checkouts" },  
    ],
  },
  {
    id: "products",
    label: "Products",
    Icon: Gem,
    children: [
      { id: "collections", label: "Collections" },
      { id: "inventory", label: "Inventory" },
      { id: "purchase-orders", label: "Purchase orders" },
      { id: "transfers", label: "Transfers" },
      { id: "gift-cards", label: "Gift cards" },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    Icon: User,
    children: [
      { id: "segments", label: "Segments" },
      { id: "companies", label: "Companies",
        
      },
    ],
  },
  { id: "growth",
     label: "Growth",
      Icon: Sprout ,
      children: [
          { id: "attribution", label: "Attribution" },
          { id: "autopilot", label: "Autopilot" },
          { id: "campaigns", label: "Campaigns" },
        ],
    },
  { id: "discounts", label: "Discounts", Icon: BadgePercent },
  {
    id: "content",
    label: "Content",
    Icon: Monitor,
    children: [
      { id: "metaobjects", label: "Metaobjects" },
      { id: "files", label: "Files" },
      { id: "menus", label: "Menus" },
      { id: "blog-posts", label: "Blog posts" },
    ],
  },
  { id: "markets", label: "Markets", Icon: CircleDollarSign,
    children: [
      { id: "catalogs", label: "Catalogs" },
      { id: "rollouts", label: "Rollouts" },
    ],
  },
  { id: "finance", label: "Finance", Icon: FinanceIcon,
    children: [
      { id: "credit", label: "Credit" },
      { id: "bill pay", label: "Bill Pay" }
    ],
  },
  { id: "analytics", label: "Analytics", Icon: BarChart2,
    children: [
      { id: "reports", label: "Reports" },
      { id: "live view", label: "Live View" },
    ],
   },
];

const CHANNELS = [
  { id: "online-store", label: "Online Store", Icon: Store,
    children: [
      { id: "pages", label: "Pages" },
      { id:"Preferences", label: "Preferences" },
    ],
  },
  { id: "agentic", label: "Agentic", Icon: Bot },
];

const APPS = [{ id: "collective", label: "Collective", Icon: Sparkles,
  children: [
    { id: "discovery", label: "Discovery" },
    { id: "suppliers", label: "Suppliers" },
    { id: "payments", label: "Payments" },
    { id: "settings", label: "Settings" },
  ],
}];

function Sidebar() {
  const navigate = useNavigate();
  // which top-level section is expanded (only one at a time, like real Shopify admin)
  const [expandedId, setExpandedId] = useState(null);
  // whichever single row (parent or child) is currently "active" / selected
  const [activeId, setActiveId] = useState("products");
  const [activeParentId, setActiveParentId] = useState("products");

  const handleParentClick = (item) => {
    const hasChildren = !!item.children;
    if (hasChildren) {
      setExpandedId((prev) => (prev === item.id ? null : item.id));
      setActiveId(item.id);
      setActiveParentId(item.id);
    } else {
      setExpandedId(null);
      setActiveId(item.id);
      setActiveParentId(item.id);
    }

    if (item.id === "products") {
      navigate("/products");
    }

    if (item.id === "home") {
      navigate("/home");
    }

    if (item.id === "orders") {
      navigate("/orders");
    }

    if (item.id === "customers") {
      navigate("/customers");
    }

    if (item.id === "analytics") {
      navigate("/analytics");
    }

    if (item.id === "discounts") {
      navigate("/discounts");
    }

    if (item.id === "markets") {
      navigate("/markets");
    }

    if (item.id === "finance") {
      navigate("/finance");
    }

    if (item.id === "growth") {
      navigate("/growth");
    }

    if (item.id === "settings") {
      navigate("/settings");
    }

    if (item.id === "agentic") {
      navigate("/agentic");
    }

    if (item.id === "online-store") {
      navigate("/online-store/");
    }
  };

  const handleChildClick = (parent, child) => {
    setExpandedId(parent.id);
    setActiveId(child.id);
    setActiveParentId(parent.id);

    if (child.id === "collections") {
      navigate("/collections");
    }

    if (child.id === "shipping-labels") {
      navigate("/shipping-labels");
    }

    if (child.id === "drafts") {
      navigate("/drafts");
    }

    if (child.id === "abandoned checkouts") {
      navigate("/abandoned-checkouts");
    }

    if (child.id === "inventory") {
      navigate("/inventory");
    }

    if (child.id === "purchase-orders") {
      navigate("/purchase-orders");
    }

    if (child.id === "transfers") {
      navigate("/transfers");
    }

    if (child.id === "gift-cards") {
      navigate("/gift-cards");
    }

    if (child.id === "segments") {
      navigate("/segments");
    }

    if (child.id === "companies") {
      navigate("/companies");
    }

    if (child.id === "metaobjects") {
      navigate("/metaobjects");
    }

    if (child.id === "menus") {
      navigate("/menus");
    }

    if (child.id === "files") {
      navigate("/files");
    }

    if (child.id === "campaigns") {
      navigate("/campaigns");
    }

    if (child.id === "attribution") {
      navigate("/attribution");
    }

    if (child.id === "autopilot") {
      navigate("/autopilot");
    }

    if (child.id === "reports") {
      navigate("/reports");
    }

    if (child.id === "live view") {
      navigate("/live-view");
    }

    if (child.id === "blog-posts") {
      navigate("/blogs");
    }

    if (child.id === "catalogs") {
      navigate("/catalogs");
    }

    if (child.id === "rollouts") {
      navigate("/rollouts");
    }

    if (child.id === "credit") {
      navigate("/credit");
    }

    if (child.id === "bill pay") {
      navigate("/bill-pay");
    }

    if (child.id === "pages") {
      navigate("/pages");
    }

    if (child.id === "Preferences") {
      navigate("/online-store/preferences");
    }

    if (child.id === "suppliers") {
      navigate("/suppliers");
    }

    if (child.id === "payments") {
      navigate("/payments");
    }

    if (child.id === "settings") {
      navigate("/collective-settings");
    }

    if (child.id === "discovery") {
      navigate("/discovery");
    }
  };

  const rowBase =
    "flex items-center gap-3 px-3 py-1.5 rounded-lg cursor-pointer text-[14px] font-medium text-[#1a1a1a] transition-colors";

  const renderParentRow = (item) => {
    const { id, label, Icon, badge } = item;
    const isActive = activeId === id;
    return (
      <div
        key={id}
        onClick={() => handleParentClick(item)}
        className={`${rowBase} ${isActive ? "bg-white shadow-sm" : "hover:bg-white/70"}`}
      >
        <Icon size={18} strokeWidth={1.8} className="shrink-0" />
        <span className="flex-1">{label}</span>
        {badge && (
          <span className="text-[12px] font-semibold bg-[#d9d9d9] text-[#1a1a1a] rounded-full px-2 py-0.5">
            {badge}
          </span>
        )}
      </div>
    );
  };

  const renderChannelRow = (item) => {
    const { id, label, Icon, isCustom } = item;
    const isActive = activeId === id;
    return (
      <div
        key={id}
        onClick={() => handleParentClick(item)}
        className={`group ${rowBase} justify-between ${
          isActive ? "bg-white shadow-sm" : "hover:bg-white/70"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon size={isCustom ? undefined : 18} strokeWidth={1.8} className="shrink-0" />
          <span className="truncate">{label}</span>
        </div>
        <div className="hidden group-hover:flex items-center gap-2 shrink-0">
          <Pencil
            size={15}
            strokeWidth={1.8}
            className="text-[#6b6b6b] hover:text-[#1a1a1a]"
          />
          <Eye
            size={15}
            strokeWidth={1.8}
            className="text-[#6b6b6b] hover:text-[#1a1a1a]"
          />
        </div>
      </div>
    );
  };

  const renderChild = (parent, child, depth = 0) => {
    const isActive = activeId === child.id;
    return (
        <div key={child.id}>
          <div
            onClick={() => handleChildClick(parent, child)}
            className={`flex items-center gap-1.5 ${depth > 0 ? "pl-12" : "pl-9"} pr-3 py-1.5 rounded-lg cursor-pointer text-[14px] transition-colors ${
              isActive
                ? "bg-white shadow-sm font-medium text-[#1a1a1a]"
                : "text-[#6b6b6b] hover:bg-white/70"
            }`}
          >
            {isActive && <CornerDownRight size={13} className="shrink-0 -ml-1" />}
            <span>{child.label}</span>
          </div>
          {child.children && isActive && (
            <div className="mt-1 space-y-1">
              {child.children.map((nestedChild) =>
                renderChild(child, nestedChild, depth + 1)
              )}
            </div>
          )}
        </div>
    );
  };

  return (
    <section className="bg-[#ececec] w-64 shrink-0 h-[calc(100vh-3.3125rem)] self-start sticky top-13.25 flex flex-col border-r border-[#dcdcdc] rounded-l-2xl overflow-hidden">
      <div className="px-3 py-6 flex-1 min-h-0 overflow-y-auto">
        <ul className="space-y-1">
          {NAV.map((item) => (
            <li key={item.id}>
              {renderParentRow(item)}
              {item.children && expandedId === item.id && (
                <div className="mt-1 space-y-1">
                  {item.children.map((child) => renderChild(item, child))}
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-5 mb-1 px-3 flex items-center gap-1 text-[12px] font-medium text-[#6b6b6b] cursor-pointer">
          <span>Sales channels</span>
          <ChevronRight size={13} />
        </div>
        <ul className="space-y-1">
          {CHANNELS.map((item) => (
            <li key={item.id}>
              {renderChannelRow(item)}
              {item.children && expandedId === item.id && (
                <div className="mt-1 space-y-1">
                  {item.children.map((child) => renderChild(item, child))}
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-5 mb-1 px-3 flex items-center gap-1 text-[12px] font-medium text-[#6b6b6b] cursor-pointer">
          <span>Apps</span>
          <ChevronRight size={13} />
        </div>
        <ul className="space-y-1">
          {APPS.map((item) => (
            <li key={item.id}>
              {renderParentRow(item)}
              {item.children && expandedId === item.id && (
                <div className="mt-1 space-y-1">
                  {item.children.map((child) => renderChild(item, child))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="px-3 py-4">
        {renderParentRow({ id: "settings", label: "Settings", Icon: Settings })}
      </div>
    </section>
  );
}

export default Sidebar;