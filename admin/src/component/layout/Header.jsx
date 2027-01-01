import { Eye, ChevronDown, Plus, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import UnsavedCollectionBar from "./UnsavedCollectionBar";
import CreateStoreFlow from "./CreateStoreFlow";
import {
  clearSession,
  createStoreRequest,
  getActiveStoreId,
  getUser,
  listStoresRequest,
  setActiveStoreId,
} from "../../lib/api";

function updateStoreSetupPending(isPending) {
  if (isPending) {
    localStorage.setItem("shopify-admin-needs-store-setup", "true");
  } else {
    localStorage.removeItem("shopify-admin-needs-store-setup");
  }
  window.dispatchEvent(new Event("shopify-admin-store-setup-changed"));
}

export default function ShopifyHeader({
  showUnsavedBar = false,
  onDiscard = () => {},
  onSave = () => {},
  saveDisabled = true,
}) {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [createStoreOpen, setCreateStoreOpen] = useState(false);
  const [stores, setStores] = useState([]);
  const [activeStoreId, setActiveStoreIdState] = useState(getActiveStoreId);
  const [storeLoadError, setStoreLoadError] = useState("");
  const dropdownRef = useRef(null);
  const user = getUser();
  const activeStore = stores.find((store) => store._id === activeStoreId) || {
    name: storeLoadError ? "Store unavailable" : "Loading store...",
  };
  const storeNames = new Set(stores.map((store) => store.name.trim().toLowerCase()));
  let suggestedStoreName = "My Store";
  let storeNumber = 2;
  while (storeNames.has(suggestedStoreName.toLowerCase())) {
    suggestedStoreName = `My Store ${storeNumber}`;
    storeNumber += 1;
  }

  const handleCreateStore = async (name, setupGoals) => {
    try {
      const newStore = await createStoreRequest(name, setupGoals);
      setStores((current) => [...current, newStore]);
      setActiveStoreId(newStore._id);
      setActiveStoreIdState(newStore._id);
      setCreateStoreOpen(false);
      updateStoreSetupPending(false);
      navigate("/home", { replace: true });
      return true;
    } catch (error) {
      console.error("Could not create store:", error);
      return error.message || "Store could not be created. Please try again.";
    }
  };

  const handleLogout = () => {
    clearSession();
    setDropdownOpen(false);
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    let active = true;
    listStoresRequest()
      .then(({ stores: savedStores, activeStoreId: defaultStoreId, needsStoreSetup }) => {
        if (!active) return;
        if (
          needsStoreSetup ||
          localStorage.getItem("shopify-admin-needs-store-setup") === "true"
        ) {
          if (needsStoreSetup) updateStoreSetupPending(true);
          setCreateStoreOpen(true);
        }
        const savedStoreId = getActiveStoreId();
        const selectedStore = savedStores.find(
          (store) => store._id === savedStoreId,
        );
        const selectedId = selectedStore?._id || defaultStoreId;
        setStores(savedStores);
        setActiveStoreIdState(selectedId);
        if (selectedId !== savedStoreId) {
          setActiveStoreId(selectedId);
          if (savedStoreId) window.location.reload();
        }
        setStoreLoadError("");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Could not load stores:", error);
        setStoreLoadError(error.message || "Could not load stores.");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-black flex items-center justify-between px-5 h-13.25 font-sans">
      {/* Left: logo + version */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Shopify logo">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
              <defs>
                <linearGradient
                  id="bagGradient"
                  x1="0"
                  y1="0"
                  x2="26"
                  y2="26"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#4a7fd6" />
                  <stop offset="50%" stopColor="#6fb3d9" />
                  <stop offset="100%" stopColor="#8fd48a" />
                </linearGradient>
              </defs>
              <path
                d="M18.5 8.5c0-2.5-1.8-4.2-4.5-4.2S9.5 6 9.5 8.5v.3H7.5c-.8 0-1.4.6-1.5 1.4L5 20.8c-.1.9.6 1.7 1.5 1.7h13c.9 0 1.6-.8 1.5-1.7l-1-10.6c-.1-.8-.7-1.4-1.5-1.4h-2v-.3z"
                fill="url(#bagGradient)"
              />
              <path
                d="M14 4.3c2.7 0 4.5 1.7 4.5 4.2v.3h-1.3v-.3c0-1.9-1.2-3-3.2-3s-3.2 1.1-3.2 3v.3H9.5v-.3c0-2.5 1.8-4.2 4.5-4.2z"
                fill="none"
                stroke="#4a7fd6"
                strokeWidth="0.4"
              />
              <text
                x="13"
                y="18"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
                fontFamily="Arial, sans-serif"
              >
                S
              </text>
            </svg>
          </button>
          <button type="button" aria-label="Shopify brand">
            <span className="text-white text-[17px] font-bold italic">
              shopify
            </span>
          </button>
        </div>
        <button type="button" aria-label="Season badge">
          <span className="text-white text-[13px] italic border border-[#3a3a3a] rounded-full px-3 py-0.75 hover:bg-zinc-700">
            Spring '26
          </span>
        </button>
      </div>

      {/* Center: search bar, or UnsavedCollectionBar when on an add page */}
      {showUnsavedBar ? (
        <div className="flex-1 flex justify-center px-6">
          <div className="w-full max-w-2xl">
            <UnsavedCollectionBar
              saveDisabled={saveDisabled}
              onDiscard={onDiscard}
              onSave={onSave}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          {/* Search Box */}
          <div className="flex-1 flex justify-center ">
            <div className=" bg-[#282828] rounded-lg px-3.5 py-2 flex items-center gap-2.5">
              <button type="button" aria-label="Search">
                <svg
                  className="text-white"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>

              <input
                type="text"
                placeholder="Search"
                className="bg-transparent text-white text-sm flex-1 outline-none placeholder-white w-100"
              />

              <div className="flex items-center gap-2">
                <span className="bg-[#2f2f2f] border border-[#4a4a4a] text-white text-[11px] font-medium rounded-md px-2 py-1">
                  CTRL
                </span>

                <span className="bg-[#2f2f2f] border border-[#4a4a4a] text-white text-[11px] font-medium rounded-md px-2 py-1">
                  K
                </span>
              </div>
            </div>
          </div>

          {/* View as Button */}
          <div className="flex items-center gap-2.5 cursor-pointer">
            <Link to="/products">
              <button className="flex items-center cursor-pointer gap-2 bg-[#2f2f2f] border border-[#4a4a4a] text-white text-sm rounded-xl px-4 py-2 whitespace-nowrap">
                <Eye size={18} className="text-white" />
                <span>View as</span>
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* Right: icons + avatar */}
      <div className="flex items-center gap-5">
        <div className="text-white flex items-center justify-center cursor-pointer">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <rect x="4" y="5" width="16" height="14" rx="5" />
            <line
              x1="9.5"
              y1="12"
              x2="9.5"
              y2="13"
              strokeLinecap="round"
              strokeWidth="2"
            />
            <line
              x1="14.5"
              y1="12"
              x2="14.5"
              y2="13"
              strokeLinecap="round"
              strokeWidth="2"
            />
            <path d="M9.5 15.5c.8.7 2.7.7 3.5 0" strokeLinecap="round" />
            <line x1="12" y1="5" x2="12" y2="3" strokeLinecap="round" />
          </svg>
        </div>
        <div className="text-white flex items-center justify-center cursor-pointer">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
        </div>

        {/* Avatar + dropdown */}
        <div className="relative" ref={dropdownRef}>
          <div
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-[#51c0ff] text-[#0a3a5c] text-sm font-semibold flex items-center justify-center">
              {activeStore.name.slice(0, 2).toUpperCase()}
            </div>
            <span className="text-white text-sm font-medium">{activeStore.name}</span>
            <ChevronDown
              size={14}
              className={`text-white transition-transform duration-150 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </div>

          {dropdownOpen && (
            <div className="absolute right-0 top-11 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
              {/* Store list */}
              <div className="px-1.5">
                <div className="max-h-48 overflow-y-auto">
                  {stores.map((store) => (
                    <button
                      key={store._id}
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        if (store._id !== activeStoreId) {
                          setActiveStoreId(store._id);
                          window.location.reload();
                        }
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-gray-100 text-left"
                    >
                      <div className="w-6 h-6 rounded-md bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {store.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm text-gray-900">{store.name}</span>
                        <span className="truncate text-[10px] text-gray-500">
                          {store.handle}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
                {storeLoadError && (
                  <p role="alert" className="px-2.5 py-2 text-xs text-red-600">
                    {storeLoadError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    setCreateStoreOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-gray-100 text-left"
                >
                  <div className="w-6 h-6 rounded-md border border-gray-300 flex items-center justify-center">
                    <Plus size={14} className="text-gray-600" />
                  </div>
                  <span className="text-sm text-gray-900">Create store</span>
                </button>
              </div>

              <div className="border-t border-gray-200 my-2" />

              {/* User info + logout */}
              <div className="px-1.5">
                <div className="flex items-center gap-2.5 px-2.5 py-2">
                  <div className="w-6 h-6 rounded-md bg-teal-800 text-white text-[10px] font-bold flex items-center justify-center">
                    {(user?.name?.[0] || "U").toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-900">{user?.name || "Admin"}</span>
                    <span className="text-xs text-gray-500">
                      {user?.email || ""}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-gray-100 text-left"
                >
                  <LogOut size={16} className="text-gray-600" />
                  <span className="text-sm text-gray-900">Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {createStoreOpen && (
        <CreateStoreFlow
          storeCount={stores.length}
          suggestedName={suggestedStoreName}
          onCreateStore={handleCreateStore}
          initialStep="organization"
          onClose={() => {
            setCreateStoreOpen(false);
            updateStoreSetupPending(false);
            navigate("/home", { replace: true });
          }}
        />
      )}
    </div>
  );
}