import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, Search, ShoppingBag, X, Plus } from "lucide-react";
import { readStorage, writeStorage } from "../lib/storage";

export default function Header() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [note, setNote] = useState("");

  const loadCart = () => {
    try {
      setCartItems(JSON.parse(readStorage("shopify-cart") || "[]"));
    } catch {
      setCartItems([]);
    }
  };

  useEffect(() => {
    loadCart();
    window.addEventListener("shopify-cart-updated", loadCart);
    return () => window.removeEventListener("shopify-cart-updated", loadCart);
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setIsMenuOpen(false);
        setIsCartOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    setIsSearchOpen(false);
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
  };

  const updateQuantity = (index, change) => {
    const updatedCart = cartItems
      .map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      );
    writeStorage("shopify-cart", JSON.stringify(updatedCart));
    setCartItems(updatedCart);
  };

  const removeItem = (index) => {
    const updatedCart = cartItems.filter((_, itemIndex) => itemIndex !== index);
    writeStorage("shopify-cart", JSON.stringify(updatedCart));
    setCartItems(updatedCart);
  };

  const subtotal = cartItems.reduce(
    (total, item) => total + Number(item.price || 0) * item.quantity,
    0
  );

  const menuItems = [
    { label: "Home", href: "/" },
    { label: "All products", href: "/products" },
    { label: "Shop By Concern", href: "#", hasSubmenu: true },
    { label: "Shop By Category", href: "#", hasSubmenu: true },
    { label: "Shop By Range", href: "#", hasSubmenu: true },
    { label: "Collections", href: "/collections" },
    { label: "Blog", href: "/blogs" },
    { label: "Track Your Order", href: "/pages/track-order" },
  ];

  return (
    <>
      {/* ========== HEADER ========== */}
      <header className="relative z-40 w-full border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6">
          
          {/* Left - Hamburger */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-black hover:bg-neutral-100"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          </button>

          {/* Center - Logo */}
          <a href="/" className="absolute left-1/2 -translate-x-1/2">
            <div className="flex flex-col items-center leading-none">
              <div className="flex items-center gap-1">
                <span className="text-[22px] font-light tracking-wide text-black">
                  argan
                </span>
                <svg
                  width="14"
                  height="16"
                  viewBox="0 0 14 16"
                  fill="none"
                  className="mb-0.5"
                >
                  <path
                    d="M7 0C7 0 3 4.5 3 8C3 10.5 4.5 12 7 12C9.5 12 11 10.5 11 8C11 4.5 7 0 7 0Z"
                    fill="black"
                  />
                  <path
                    d="M7 12V16"
                    stroke="black"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="text-[22px] font-light tracking-wide text-black">
                  deluxe
                </span>
              </div>
              <span className="mt-0.5 text-[9px] font-medium tracking-[0.25em] text-black">
                PROFESSIONAL
              </span>
            </div>
          </a>

          {/* Right - Search + Cart */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-black hover:bg-neutral-100"
              aria-label="Search"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex h-10 w-10 items-center justify-center text-black hover:opacity-70"
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              {cartItems.length > 0 && (
                <span className="absolute ml-7 -mt-5 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[9px] text-white">
                  {cartItems.reduce((total, item) => total + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {isSearchOpen && (
        <div className="fixed inset-0 z-70 bg-black/35 px-4 pt-20 backdrop-blur-sm" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setIsSearchOpen(false)}
            className="absolute inset-0 h-full w-full"
          />
          <form
            onSubmit={submitSearch}
            className="relative mx-auto flex w-full max-w-2xl items-center rounded-2xl bg-white p-3 shadow-2xl"
          >
            <Search className="ml-2 h-5 w-5 shrink-0 text-neutral-500" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search products"
              className="h-12 min-w-0 flex-1 px-4 text-base outline-none"
            />
            <button
              type="submit"
              className="h-10 rounded-full bg-neutral-900 px-5 text-sm font-semibold text-white hover:bg-neutral-700"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* ========== MOBILE MENU ========== */}
      {/* Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Menu Panel */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-full max-w-md transform bg-white transition-transform duration-300 ease-in-out ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          
          {/* Top - Logo + Close */}
          <div className="flex items-center justify-between px-5 py-5">
            <a href="/" className="flex flex-col items-start leading-none">
              <div className="flex items-center gap-1">
                <span className="text-[20px] font-light tracking-wide text-black">
                  argan
                </span>
                <svg
                  width="13"
                  height="15"
                  viewBox="0 0 14 16"
                  fill="none"
                  className="mb-0.5"
                >
                  <path
                    d="M7 0C7 0 3 4.5 3 8C3 10.5 4.5 12 7 12C9.5 12 11 10.5 11 8C11 4.5 7 0 7 0Z"
                    fill="black"
                  />
                  <path
                    d="M7 12V16"
                    stroke="black"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="text-[20px] font-light tracking-wide text-black">
                  deluxe
                </span>
              </div>

              <span className="mt-0.5 text-[8px] font-medium tracking-[0.25em] text-black">
                PROFESSIONAL
              </span>
            </a>

            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              className="flex h-9 w-9 items-center justify-center text-black hover:opacity-70"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col px-5 pt-2">
            {menuItems.map((item) =>
              item.href === "#" ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between border-b border-transparent py-3.5 text-[17px] font-medium text-black hover:opacity-70"
                >
                  <span>{item.label}</span>
                  {item.hasSubmenu && (
                    <Plus className="h-4 w-4 text-black" strokeWidth={1.5} />
                  )}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between border-b border-transparent py-3.5 text-[17px] font-medium text-black hover:opacity-70"
                >
                  <span>{item.label}</span>
                </Link>
              )
            )}
          </nav>

          {/* Bottom Links */}
          <div className="mt-auto px-5 pb-8 pt-10">
            <div className="flex flex-col gap-3.5">
              <a
                href="/account/login"
                className="text-[15px] text-gray-500 hover:text-black"
              >
                Log in
              </a>
              <a
                href="/account/register"
                className="text-[15px] text-gray-500 hover:text-black"
              >
                Create account
              </a>
              <a
                href="/search"
                className="text-[15px] text-gray-500 hover:text-black"
              >
                Search
              </a>
            </div>
          </div>
        </div>
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 z-60">
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/30"
          />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
              <h2 className="font-serif text-3xl text-gray-900">Your Cart</h2>
              <button type="button" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
                <X className="h-6 w-6" strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              {cartItems.length === 0 ? (
                <div className="pt-2 text-center text-[#555]">
                  <p className="font-serif text-[30px] leading-tight text-[#333]">Your Cart</p>
                  <p className="mt-4 text-sm">Your cart is currently empty.</p>
                  <Link to="/products" onClick={() => setIsCartOpen(false)} className="text-sm underline underline-offset-2 hover:text-black">
                    Click here to continue shopping.
                  </Link>
                </div>
              ) : (
                cartItems.map((item, index) => (
                  <div key={`${item.id}-${item.option}`} className="border-b border-gray-200 py-5">
                    <div className="flex gap-4">
                      <div className="h-28 w-28 shrink-0 bg-gray-100">
                        {item.image && <img src={item.image} alt={item.title} className="h-full w-full object-contain" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900">{item.title}</p>
                        {item.option && <p className="mt-2 text-xs uppercase tracking-wider text-gray-500">{item.option}</p>}
                        <p className="mt-2 text-sm text-gray-500">Rs.{item.price.toLocaleString()}.00</p>
                        <div className="mt-3 flex items-center">
                          <button type="button" onClick={() => updateQuantity(index, -1)} className="h-9 w-9 border border-gray-300 text-lg">−</button>
                          <span className="flex h-9 w-9 items-center justify-center border-y border-gray-300 text-sm">{item.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(index, 1)} className="h-9 w-9 border border-gray-300 text-lg">+</button>
                        </div>
                        <button type="button" onClick={() => removeItem(index)} className="mt-2 border-b border-gray-700 text-xs uppercase tracking-wider text-gray-600">Remove</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
              {cartItems.length > 0 && <div className="py-5 text-center">
                <label htmlFor="cart-note" className="text-xs uppercase tracking-wider text-gray-600">Leave a note with your order</label>
                <textarea id="cart-note" value={note} onChange={(event) => setNote(event.target.value)} className="mt-3 h-20 w-full resize-none border border-gray-200 p-3 text-sm outline-none focus:border-black" />
              </div>}
            </div>
            {cartItems.length > 0 && <div className="border-t border-gray-200 px-6 py-5">
              <div className="flex items-center justify-between text-lg font-semibold">
                <span>Subtotal:</span>
                <span>Rs.{subtotal.toLocaleString()}.00 PKR</span>
              </div>
              <p className="mt-1 text-center text-xs text-gray-500">Shipping calculated at checkout</p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate("/checkout");
                }}
                className="mt-4 w-full rounded bg-[#333] py-3 text-sm uppercase tracking-wider text-white hover:bg-black"
              >
                Checkout
              </button>
            </div>}
          </aside>
        </div>
      )}
    </>
  );
}
