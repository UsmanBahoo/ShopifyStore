import { useState } from "react";
import { Grid2x2, ArrowUpDown, MoreHorizontal, X } from "lucide-react";

const APPS = [
  { name: "Vify Order Printer", bg: "bg-orange-500", letter: "V" },
  { name: "Flow", bg: "bg-gradient-to-br from-green-500 to-blue-500", icon: "flow" },
  { name: "Tapita SEO & Speed", bg: "bg-gradient-to-br from-red-500 to-pink-400", letter: "G" },
  { name: "Messaging", bg: "bg-gradient-to-br from-purple-500 to-violet-600", icon: "mail" },
];

function AppIcon({ app }) {
  if (app.icon === "flow") {
    return (
      <div className={`w-8 h-8 rounded-lg ${app.bg} flex items-center justify-center shrink-0`}>
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="6" cy="18" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      </div>
    );
  }
  if (app.icon === "mail") {
    return (
      <div className={`w-8 h-8 rounded-lg ${app.bg} flex items-center justify-center shrink-0`}>
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white" strokeWidth={2}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      </div>
    );
  }
  return (
    <div className={`w-8 h-8 rounded-lg ${app.bg} flex items-center justify-center shrink-0`}>
      <span className="text-white text-sm font-bold">{app.letter}</span>
    </div>
  );
}

export default function AppsPage() {
  const [tab, setTab] = useState("Installed");

  return (
    <div className="relative min-h-screen bg-gray-100 p-6">
      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="fixed top-20 right-6 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Grid2x2 className="w-5 h-5 text-gray-900" />
            <h1 className="text-xl font-semibold text-gray-900">Apps</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm font-medium text-gray-900 bg-gray-200 rounded-full px-4 py-1.5 hover:bg-gray-300 transition-colors">
              Develop apps
            </button>
            <button className="text-sm font-medium text-white bg-gray-900 rounded-full px-4 py-1.5 hover:bg-gray-800 transition-colors">
              Shopify App Store
            </button>
          </div>
        </div>

        {/* Apps card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              {["Installed", "Uninstalled"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`text-sm font-medium px-3 py-1.5 rounded-md transition-colors ${
                    tab === t
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors">
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          {APPS.map((app, i) => (
            <div
              key={app.name}
              className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                i !== APPS.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              <AppIcon app={app} />
              <span className="text-sm font-medium text-blue-600 flex-1">
                {app.name}
              </span>
              <button className="text-gray-400 hover:text-gray-700 transition-colors">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Footer link */}
        <div className="text-center mt-6">
          <a href="#" className="text-sm font-medium text-gray-900 hover:underline">
            Learn more about apps
          </a>
        </div>
      </div>
    </div>
  );
}
