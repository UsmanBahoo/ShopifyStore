import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../../lib/api";

const formatMoney = (value) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
  }).format(Number(value) || 0);

export default function CreateOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [channel, setChannel] = useState("Online");
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [items, setItems] = useState([]);
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/customers"),
      apiRequest("/products?status=Active&limit=100"),
    ])
      .then(([customerResult, productResult]) => {
        if (!active) return;
        setCustomers(Array.isArray(customerResult) ? customerResult : []);
        setProducts(Array.isArray(productResult?.products) ? productResult.products : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Customers aur products load nahi ho sake.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const total = useMemo(
    () =>
      items.reduce((sum, item) => {
        const product = products.find((candidate) => candidate._id === item.product);
        return sum + Number(product?.price || 0) * Number(item.quantity || 0);
      }, 0),
    [items, products],
  );

  const addItem = () => {
    setItems((current) => [...current, { product: "", quantity: 1 }]);
  };

  const updateItem = (index, changes) => {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...changes } : item,
      ),
    );
  };

  const createOrder = async (event) => {
    event.preventDefault();
    setError("");
    if (!items.length || items.some((item) => !item.product)) {
      setError("Order mein kam az kam ek product select karein.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/order", {
        method: "POST",
        body: {
          customer: customerId,
          channel: [channel],
          currency: "PKR",
          paymentStatus,
          fulfillmentStatus: "Pending",
          tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          items: items.map((item) => ({
            product: item.product,
            quantity: Number(item.quantity),
          })),
        },
      });
      navigate("/orders");
    } catch (createError) {
      setError(createError.message || "Order create nahi ho saka.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f1f0] p-5 text-[13px] text-neutral-900 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="mb-4 inline-flex items-center gap-1.5 text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft size={16} />
          Back to orders
        </button>
        <h1 className="mb-5 text-2xl font-semibold">Create order</h1>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-neutral-500">
            Loading customers and products…
          </div>
        ) : (
          <form onSubmit={createOrder} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-5">
              <section className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-semibold">Products</h2>
                  <button
                    type="button"
                    onClick={addItem}
                    disabled={!products.length}
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-1.5 font-medium hover:bg-neutral-50 disabled:opacity-50"
                  >
                    <Plus size={14} />
                    Add product
                  </button>
                </div>
                {!products.length ? (
                  <p className="rounded-lg bg-neutral-50 px-3 py-4 text-neutral-600">
                    Active products nahi hain. Pehle Products page se product add karein.
                  </p>
                ) : !items.length ? (
                  <p className="py-5 text-center text-neutral-500">
                    Order mein product add karein.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {items.map((item, index) => {
                      const product = products.find((candidate) => candidate._id === item.product);
                      return (
                        <div
                          key={index}
                          className="grid gap-2 rounded-lg border border-neutral-200 p-3 sm:grid-cols-[minmax(0,1fr)_110px_auto] sm:items-end"
                        >
                          <label>
                            <span className="mb-1 block text-xs font-medium text-neutral-600">
                              Product
                            </span>
                            <select
                              required
                              value={item.product}
                              onChange={(event) => updateItem(index, { product: event.target.value })}
                              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-neutral-700"
                            >
                              <option value="">Select product</option>
                              {products.map((option) => (
                                <option key={option._id} value={option._id}>
                                  {option.title} — {formatMoney(option.price)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            <span className="mb-1 block text-xs font-medium text-neutral-600">
                              Quantity
                            </span>
                            <input
                              required
                              type="number"
                              min="1"
                              step="1"
                              value={item.quantity}
                              onChange={(event) =>
                                updateItem(index, { quantity: event.target.value })
                              }
                              className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                            />
                          </label>
                          <div className="flex items-center justify-between gap-2 sm:justify-end">
                            <span className="font-medium">
                              {formatMoney(Number(product?.price || 0) * Number(item.quantity || 0))}
                            </span>
                            <button
                              type="button"
                              aria-label="Remove product"
                              onClick={() => setItems((current) => current.filter((_, i) => i !== index))}
                              className="rounded-md p-2 text-neutral-500 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-neutral-200 bg-white p-4">
                <h2 className="mb-3 font-semibold">Payment</h2>
                <label className="block max-w-xs">
                  <span className="mb-1 block text-xs font-medium text-neutral-600">
                    Payment status
                  </span>
                  <select
                    value={paymentStatus}
                    onChange={(event) => setPaymentStatus(event.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-neutral-700"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Failed">Failed</option>
                  </select>
                </label>
                <div className="mt-4 flex justify-between border-t border-neutral-100 pt-3 text-sm">
                  <span className="font-medium">Total</span>
                  <span className="font-semibold">{formatMoney(total)}</span>
                </div>
              </section>
            </div>

            <aside className="space-y-5">
              <section className="rounded-xl border border-neutral-200 bg-white p-4">
                <h2 className="mb-3 font-semibold">Customer</h2>
                <select
                  required
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value)}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-neutral-700"
                >
                  <option value="">Select customer</option>
                  {customers.map((customer) => (
                    <option key={customer._id} value={customer._id}>
                      {customer.name} ({customer.email})
                    </option>
                  ))}
                </select>
                {!customers.length && (
                  <button
                    type="button"
                    onClick={() => navigate("/customers")}
                    className="mt-2 text-left text-xs font-medium text-blue-700 underline"
                  >
                    Add a customer first
                  </button>
                )}
              </section>

              <section className="rounded-xl border border-neutral-200 bg-white p-4">
                <h2 className="mb-3 font-semibold">Order details</h2>
                <label className="mb-3 block">
                  <span className="mb-1 block text-xs font-medium text-neutral-600">Sales channel</span>
                  <select
                    value={channel}
                    onChange={(event) => setChannel(event.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 outline-none focus:border-neutral-700"
                  >
                    <option value="Online">Online</option>
                    <option value="In-Store">In-Store</option>
                    <option value="Phone">Phone</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-neutral-600">
                    Tags <span className="font-normal">(comma separated)</span>
                  </span>
                  <input
                    value={tags}
                    onChange={(event) => setTags(event.target.value)}
                    placeholder="e.g. priority, gift"
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-700"
                  />
                </label>
              </section>

              <button
                type="submit"
                disabled={saving || loading || !customers.length || !products.length}
                className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Creating order…" : "Create order"}
              </button>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
