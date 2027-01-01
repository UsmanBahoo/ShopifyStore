import {
  Bell,
  CreditCard,
  FileText,
  Globe,
  Home,
  Languages,
  Layers,
  Link2,
  Lock,
  MapPin,
  Megaphone,
  PartyPopper,
  ScrollText,
  ShoppingCart,
  Truck,
  User,
  Users,
  Wallet,
} from "lucide-react";

const settingsNavItems = [
  [Home, "General"],
  [FileText, "Plan"],
  [CreditCard, "Billing"],
  [Users, "Users"],
  [Wallet, "Payments"],
  [ShoppingCart, "Checkout"],
  [User, "Customer accounts"],
  [Truck, "Shipping and delivery"],
  [MapPin, "Locations"],
  [Globe, "Markets"],
  [Megaphone, "Sales channels"],
  [Link2, "Domains"],
  [PartyPopper, "Customer events"],
  [Bell, "Notifications"],
  [Layers, "Metafields and metaobjects"],
  [Languages, "Languages"],
  [Lock, "Customer privacy"],
  [ScrollText, "Policies"],
];

export default function SettingSidebar() {
  return (
    <div className="min-h-screen bg-[#f0efed] flex text-gray-900">
      <aside className="w-72 shrink-0 border-r border-gray-200 p-4">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 rounded-md bg-blue-500 text-white flex items-center justify-center text-xs font-semibold">
            AD
          </div>
          <div>
            <div className="text-sm font-medium">Argen Delux</div>
            <div className="text-xs text-gray-500">argendelux.com.pk</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {settingsNavItems.map(([Icon, label], index) => (
            <button
              key={label}
              type="button"
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-left text-sm ${
                index === 0
                  ? "bg-gray-200/70 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Icon size={16} className="text-gray-600" strokeWidth={1.75} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-8">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2.5 mb-6">
            <Home size={20} />
            <h1 className="text-xl font-semibold">General</h1>
          </div>
          <section className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold mb-1">Business details</h2>
            <p className="text-sm text-gray-500">
              Manage your store business details, contact information, and default settings.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
