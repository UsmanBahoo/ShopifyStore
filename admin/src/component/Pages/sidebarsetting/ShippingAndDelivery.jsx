import React from "react";
import {
  Truck,
  Package,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Info,
  PlusCircle,
  Store,
  FileText,
  FileBox,
  Tag,
  MapPin,
  Globe,
  X,
} from "lucide-react";

/**
 * Shipping and delivery settings page
 * Single-file JSX + Tailwind replica
 */

function SectionCard({ children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200/80 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

function Row({
  icon: Icon,
  title,
  subtitle,
  right,
  showChevron = false,
  bordered = true,
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 px-4 py-4 ${
        bordered ? "border-b border-gray-100 last:border-b-0" : ""
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <Icon className="w-4 h-4 mt-0.5 text-gray-700 shrink-0" strokeWidth={1.75} />
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 leading-5">{title}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 leading-5 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {right}
        {showChevron && (
          <ChevronRight className="w-4 h-4 text-gray-500" strokeWidth={1.75} />
        )}
      </div>
    </div>
  );
}

function Toggle({ on = false }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
        on ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-500"
      }`}
    >
      {on ? "On" : "Off"}
    </span>
  );
}

export default function ShippingAndDelivery() {
  return (
    <div className="relative min-h-screen bg-gray-50 py-8 px-4">
      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="fixed top-20 right-6 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Page heading */}
        <div className="flex items-center gap-2 px-1">
          <Truck className="w-5 h-5 text-gray-900" strokeWidth={1.75} />
          <h1 className="text-base font-semibold text-gray-900">
            Shipping and delivery
          </h1>
        </div>

        {/* Shipping card */}
        <SectionCard>
          <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-100">
            <Package className="w-4 h-4 text-gray-700" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold text-gray-900">Shipping</h2>
          </div>

          {/* Shipping profiles */}
          <div className="px-4 py-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Shipping profiles
                </p>
                <p className="text-sm text-gray-500 mt-0.5">
                  Manage where you ship and rates for products
                  <Info className="inline w-3.5 h-3.5 ml-1 text-gray-400 align-text-top" />
                </p>
              </div>
              <button className="flex items-center gap-1 text-sm text-blue-600 font-medium hover:underline">
                1 profile
                <ChevronUp className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Profile detail box */}
            <div className="mt-3 border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-200">
                <p className="text-sm font-medium text-gray-900">
                  Store default
                </p>
              </div>

              <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-200 hover:bg-gray-50 cursor-pointer">
                <p className="text-sm font-medium text-blue-600">
                  General profile
                </p>
                <div className="flex items-center gap-6 text-sm text-gray-700">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-gray-500" strokeWidth={1.75} />
                    All products
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-gray-500" strokeWidth={1.75} />
                    1 of 1 location
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-gray-500" strokeWidth={1.75} />
                    1 zone
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-500" strokeWidth={1.75} />
                </div>
              </div>

              <button className="w-full flex items-center gap-2 px-4 py-3.5 text-sm font-medium text-gray-900 hover:bg-gray-50">
                <PlusCircle className="w-4 h-4 text-gray-700" strokeWidth={1.75} />
                Add custom profile
              </button>
            </div>
          </div>

          <Row
            title="Estimated delivery dates"
            subtitle="Show when orders are expected to arrive"
            right={
              <span className="flex items-center gap-1 text-sm text-blue-600 font-medium">
                Off
                <ChevronDown className="w-4 h-4" strokeWidth={2} />
              </span>
            }
          />

          <Row
            title="Shipping labels"
            subtitle={
              <>
                Buy discounted shipping labels and manage preferred carriers
              </>
            }
            right={
              <>
                <button className="flex items-center gap-1.5 border border-gray-300 rounded-md px-3 py-1.5 text-sm font-medium text-gray-900 hover:bg-gray-50">
                  <FileBox className="w-4 h-4" strokeWidth={1.75} />
                  Calculate rates
                </button>
                <ChevronDown className="w-4 h-4 text-gray-500 ml-1" strokeWidth={2} />
              </>
            }
          />

          <Row
            title="Packages"
            subtitle="Set package sizes to get accurate shipping rates"
            right={
              <span className="flex items-center gap-1 text-sm text-gray-700">
                1 box
                <ChevronDown className="w-4 h-4 text-gray-500" strokeWidth={2} />
              </span>
            }
          />

          <Row
            bordered={false}
            title="Carrier accounts"
            subtitle="Connect your existing carrier account to use your own rates"
            right={
              <span className="flex items-center gap-1 text-sm text-gray-700">
                None
                <ChevronDown className="w-4 h-4 text-gray-500" strokeWidth={2} />
              </span>
            }
          />
        </SectionCard>

        {/* Additional delivery methods */}
        <SectionCard>
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              Additional delivery methods
            </h2>
          </div>
          <Row
            icon={Truck}
            title="Local delivery"
            right={<Toggle on={false} />}
            showChevron
          />
          <Row
            icon={Store}
            title="Pickup in store"
            right={<Toggle on={false} />}
            showChevron
            bordered={false}
          />
        </SectionCard>

        {/* Documents */}
        <SectionCard>
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Documents</h2>
          </div>
          <Row
            icon={FileBox}
            title="Sender name on shipping labels"
            showChevron
          />
          <Row
            icon={FileText}
            title="Packing slip template"
            showChevron
            bordered={false}
          />
        </SectionCard>

        {/* Delivery customizations */}
        <SectionCard>
          <div className="px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Delivery customizations
            </h2>
            <p className="text-sm text-gray-500 mt-1 leading-5">
              Customizations control how delivery options appear to buyers at
              checkout. You can hide, reorder, and rename delivery options.
            </p>
          </div>
          <div className="px-4 pb-4">
            <button className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50">
              <PlusCircle className="w-4 h-4" strokeWidth={1.75} />
              Add delivery customization
            </button>
          </div>
        </SectionCard>

        {/* Custom order fulfillment */}
        <SectionCard>
          <div className="px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Custom order fulfillment
            </h2>
            <p className="text-sm text-gray-500 mt-1 leading-5">
              Add an email for a custom fulfillment service that fulfills
              orders for you
            </p>
          </div>
          <div className="px-4 pb-4">
            <button className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50">
              <PlusCircle className="w-4 h-4" strokeWidth={1.75} />
              Add fulfillment service
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
