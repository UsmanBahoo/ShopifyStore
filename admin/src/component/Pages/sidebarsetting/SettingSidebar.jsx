import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Search,
  FileText,
  CreditCard,
  Users,
  Wallet,
  ShoppingCart,
  User,
  Truck,
  Landmark,
  MapPin,
  Globe,
  Grid,
  Megaphone,
  Link2,
  PartyPopper,
  Bell,
  Layers,
  Languages,
  Lock,
  ScrollText,
  ChevronDown,
} from "lucide-react";
import GeneralSettings from "./GeneralSettings";
import PlanSettings from "./PlanSettings";
import BillingPage from "./BillingPage";
import PaymentsPage from "./PaymentsPage";
import Checkout from "./Checkout";
import UsersPage from "./UsersPage";
import RolesPage from "./RolesPage";
import SecurityPage from "./SecurityPage";
import CustomerAccountsPage from "./CustomerAccountsPage";
import ShippingAndDelivery from "./ShippingAndDelivery";
import TaxesAndDuties from "./TaxesAndDuties";
import LocationsPage from "./LocationsPage";
import MarketsPage from "../sidebar/MarketsPage";
import AppsPage from "./AppsPage";
import SalesChannelsPage from "./SalesChannelsPage";
import DomainsPage from "./DomainsPage";
import CustomerEventsPage from "./CustomerEventsPage";
import NotificationsPage from "./NotificationsPage";
import MetafieldsPage from "../sidebar/MetafieldsPage";
import LanguagesPage from "./LanguagesPage";
import CustomerPrivacyPage from "./CustomerPrivacyPage";
import PoliciesPage from "./PoliciesPage";
import { getActiveStoreId, listStoresRequest, meRequest } from "../../../lib/api";

const navItems = [
  { icon: Home, label: "General", path: "/settings/general" },
  { icon: FileText, label: "Plan", path: "/settings/plan", active: true },
  { icon: CreditCard, label: "Billing", path: "/settings/billing" },
  {
    icon: Users,
    label: "Users",
    path: "/settings/users",
    children: [
      { label: "Roles", path: "/settings/users/roles" },
      { label: "Security", path: "/settings/users/security" },
    ],
  },
  { icon: Wallet, label: "Payments", path: "/settings/payments" },
  { icon: ShoppingCart, label: "Checkout", path: "/settings/checkout" },
  { icon: User, label: "Customer accounts", path: "/settings/customer-accounts" },
  { icon: Truck, label: "Shipping and delivery", path: "/settings/shipping" },
  { icon: Landmark, label: "Taxes and duties", path: "/settings/taxes" },
  { icon: MapPin, label: "Locations", path: "/settings/locations" },
  { icon: Globe, label: "Markets", path: "/settings/markets" },
  { icon: Grid, label: "Apps", path: "/settings/apps" },
  { icon: Megaphone, label: "Sales channels", path: "/settings/sales-channels" },
  { icon: Link2, label: "Domains", path: "/settings/domains" },
  { icon: PartyPopper, label: "Customer events", path: "/settings/customer-events" },
  { icon: Bell, label: "Notifications", path: "/settings/notifications" },
  { icon: Layers, label: "Metafields and metaobjects", path: "/settings/metafields/manage" },
  { icon: Languages, label: "Languages", path: "/settings/languages" },
  { icon: Lock, label: "Customer privacy", path: "/settings/customer-privacy" },
  { icon: ScrollText, label: "Policies", path: "/settings/policies" },
];

function NavItem({ icon: Icon, label, active, hasChildren, expanded, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-sm cursor-pointer ${
        active
          ? "bg-gray-200/70 text-gray-900 font-medium"
          : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      <Icon size={16} className="shrink-0 text-gray-600" strokeWidth={1.75} />
      <span className="flex-1 text-left">{label}</span>
      {hasChildren && (
        <ChevronDown
          size={14}
          strokeWidth={2}
          className={`shrink-0 text-gray-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      )}
    </button>
  );
}

function SubNavItem({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left pl-8.5 pr-3 py-1.5 rounded-md text-sm cursor-pointer ${
        active
          ? "bg-gray-200/70 text-gray-900 font-medium"
          : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      {label}
    </button>
  );
}

export default function ShopifySidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedPage, setSelectedPage] = useState("Plan");
  const [selectedSubPage, setSelectedSubPage] = useState(null);
  const [usersExpanded, setUsersExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeStore, setActiveStore] = useState(null);
  const [activeUser, setActiveUser] = useState(null);
  const [storeLoadError, setStoreLoadError] = useState("");
  const [userLoadError, setUserLoadError] = useState("");

  useEffect(() => {
    const currentPath = location.pathname;
    let matchedPage = "Plan";
    let matchedSubPage = null;

    if (currentPath.startsWith("/settings/metafields")) {
      matchedPage = "Metafields and metaobjects";
    }

    for (const item of navItems) {
      if (item.children) {
        for (const child of item.children) {
          if (currentPath === child.path) {
            matchedPage = item.label;
            matchedSubPage = child.label;
          }
        }
      } else if (currentPath === item.path) {
        matchedPage = item.label;
      }
    }

    setSelectedPage(matchedPage);
    setSelectedSubPage(matchedSubPage);
    setUsersExpanded(matchedSubPage !== null);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const loadSidebarContext = async () => {
      const currentRequestId = ++requestId;
      const [storesResult, userResult] = await Promise.allSettled([
        listStoresRequest(),
        meRequest(),
      ]);
      if (!active || currentRequestId !== requestId) return;

      if (storesResult.status === "fulfilled") {
        const { stores, activeStoreId } = storesResult.value;
        const selectedStoreId = getActiveStoreId() || activeStoreId;
        const store =
          stores.find((item) => item._id === selectedStoreId) ||
          stores.find((item) => item._id === activeStoreId);
        if (store) {
          setActiveStore(store);
          setStoreLoadError("");
        } else {
          setActiveStore(null);
          setStoreLoadError("Active store is unavailable.");
        }
      } else {
        setActiveStore(null);
        setStoreLoadError(storesResult.reason.message || "Could not load active store.");
      }

      if (userResult.status === "fulfilled") {
        setActiveUser(userResult.value);
        setUserLoadError("");
      } else {
        setActiveUser(null);
        setUserLoadError(userResult.reason.message || "Could not load account details.");
      }
    };

    loadSidebarContext();
    window.addEventListener("shopify-admin-store-changed", loadSidebarContext);
    return () => {
      active = false;
      window.removeEventListener("shopify-admin-store-changed", loadSidebarContext);
    };
  }, []);

  const storeName = activeStore?.name || storeLoadError || "Loading store...";
  const storeInitials =
    activeStore?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";
  const storeDomain = activeStore?.handle
    ? `${activeStore.handle}.myshopify.com`
    : storeLoadError
      ? "Store domain unavailable"
      : "Loading domain...";
  const userName = activeUser?.name || userLoadError || "Loading account...";
  const userEmail = activeUser?.email || (userLoadError ? "Account unavailable" : "");
  const userInitials =
    activeUser?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredNavItems = navItems.reduce((items, item) => {
    const matchingChildren = item.children?.filter((child) =>
      child.label.toLowerCase().includes(normalizedSearchTerm)
    );
    const itemMatches = item.label.toLowerCase().includes(normalizedSearchTerm);

    if (!normalizedSearchTerm || itemMatches || matchingChildren?.length) {
      items.push({
        ...item,
        children: normalizedSearchTerm ? matchingChildren : item.children,
      });
    }

    return items;
  }, []);

  const handleNavClick = (item) => {
    if (item.children) {
      const willExpand = !(usersExpanded && selectedPage === item.label);
      setUsersExpanded(willExpand);
      setSelectedPage(item.label);
      setSelectedSubPage(null);
      navigate(item.path);
    } else {
      setSelectedPage(item.label);
      setUsersExpanded(false);
      navigate(item.path);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 p-6">
    <div className="w-full max-w-6xl border border-gray-200 rounded-xl flex flex-row bg-[#f0efed] font-sans shadow-sm">
      <aside className="w-72 shrink-0 flex flex-col h-full">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-4 px-1">
            <div className="w-8 h-8 rounded-md bg-blue-500 text-white flex items-center justify-center text-xs font-semibold">
              {storeInitials}
            </div>
            <div className="leading-tight">
              <div className="text-sm font-medium text-gray-900">{storeName}</div>
              <div className="text-xs text-gray-500">{storeDomain}</div>
            </div>
          </div>

          <div className="relative mb-4">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              placeholder="Search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-800/10"
            />
          </div>

          <nav className="flex flex-col gap-0.5">
            {filteredNavItems.map((item) => (
              <div key={item.label}>
                <NavItem
                  icon={item.icon}
                  label={item.label}
                  active={selectedPage === item.label && !item.children}
                  hasChildren={!!item.children}
                  expanded={usersExpanded && selectedPage === item.label}
                  onClick={() => handleNavClick(item)}
                />
                {item.children &&
                  (usersExpanded ||
                    (normalizedSearchTerm && item.children.length > 0)) && (
                  <div className="flex flex-col gap-0.5 mt-0.5 mb-1">
                    {item.children.map((child) => (
                      <SubNavItem
                        key={child.label}
                        label={child.label}
                        active={selectedSubPage === child.label}
                        onClick={() => {
                          setSelectedPage(item.label);
                          setUsersExpanded(true);
                          setSelectedSubPage(child.label);
                          navigate(child.path);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-gray-200 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-green-500 text-white flex items-center justify-center text-xs font-semibold">
            {userInitials}
          </div>
          <div className="leading-tight">
            <div className="text-sm font-medium text-gray-900">{userName}</div>
            <div className="text-xs text-gray-500">{userEmail}</div>
          </div>
        </div>
      </aside>

      {selectedPage === "General" && (
        <main className="flex-1 min-w-0">
          <GeneralSettings />
        </main>
      )}

      {selectedPage === "Plan" && (
        <main className="flex-1 min-w-0">
          <PlanSettings />
        </main>
      )}

      {selectedPage === "Billing" && (
        <main className="flex-1 min-w-0">
          <BillingPage />
        </main>
      )}

      {selectedPage === "Users" && (
        <main className="flex-1 min-w-0">
          {selectedSubPage === "Roles" ? (
            <RolesPage />
          ) : selectedSubPage === "Security" ? (
            <SecurityPage />
          ) : (
            <UsersPage />
          )}
        </main>
      )}

      {selectedPage === "Payments" && (
        <main className="flex-1 min-w-0">
          <PaymentsPage />
        </main>
      )}

      {selectedPage === "Checkout" && (
        <main className="flex-1 min-w-0">
          <Checkout />
        </main>
      )}

      {selectedPage === "Customer accounts" && (
        <main className="flex-1 min-w-0">
          <CustomerAccountsPage />
        </main>
      )}

      {selectedPage === "Shipping and delivery" && (
        <main className="flex-1 min-w-0">
          <ShippingAndDelivery />
        </main>
      )}

      {selectedPage === "Taxes and duties" && (
        <main className="flex-1 min-w-0">
          <TaxesAndDuties />
        </main>
      )}

      {selectedPage === "Locations" && (
        <main className="flex-1 min-w-0">
          <LocationsPage />
        </main>
      )}

      {selectedPage === "Markets" && (
        <main className="flex-1 min-w-0">
          <MarketsPage />
        </main>
      )}

      {selectedPage === "Apps" && (
        <main className="flex-1 min-w-0">
          <AppsPage />
        </main>
      )}

      {selectedPage === "Sales channels" && (
        <main className="flex-1 min-w-0">
          <SalesChannelsPage />
        </main>
      )}

      {selectedPage === "Domains" && (
        <main className="flex-1 min-w-0">
          <DomainsPage />
        </main>
      )}

      {selectedPage === "Customer events" && (
        <main className="flex-1 min-w-0">
          <CustomerEventsPage />
        </main>
      )}

      {selectedPage === "Notifications" && (
        <main className="flex-1 min-w-0">
          <NotificationsPage />
        </main>
      )}

      {selectedPage === "Metafields and metaobjects" && (
        <main className="flex-1 min-w-0">
          <MetafieldsPage />
        </main>
      )}

      {selectedPage === "Languages" && (
        <main className="flex-1 min-w-0">
          <LanguagesPage />
        </main>
      )}

      {selectedPage === "Customer privacy" && (
        <main className="flex-1 min-w-0">
          <CustomerPrivacyPage />
        </main>
      )}

      {selectedPage === "Policies" && (
        <main className="flex-1 min-w-0">
          <PoliciesPage />
        </main>
      )}
    </div>
    </div>
  );
}