import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { getAllProducts } from "../lib/api";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

  const visibleProducts = searchQuery
    ? products.filter((product) =>
        [product.title, product.category, product.type, product.vendor]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(searchQuery),
      )
    : products;

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAllProducts()
      .then((list) => {
        if (!active) return;
        setProducts(list.filter((p) => p.status !== "Archived" && p.status !== "Draft"));
      })
      .catch((err) => active && setError(err.message || "Products load nahi ho sake"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="mb-9 flex items-end justify-between border-b border-neutral-200 pb-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Shop the collection</p>
          <h1 className="font-serif text-4xl text-black sm:text-5xl">All products</h1>
        </div>
      </div>

      {loading && <p className="text-gray-500">Loading products...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && visibleProducts.length === 0 && (
        <p className="text-gray-500">
          {searchQuery ? `No products found for "${searchParams.get("search")}".` : "Abhi tak koi product available nahi hai."}
        </p>
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {visibleProducts.map((product) => (
          <Link
            key={product._id}
            to={`/products/${product._id}`}
            className="group flex flex-col"
          >
            <div className="mb-3 aspect-4/5 w-full overflow-hidden rounded-lg bg-white">
              {product.media?.[0]?.url ? (
                <img
                  src={product.media[0].url}
                  alt={product.title}
                  className="h-full w-full bg-white object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-300">
                  <ImageOff className="h-8 w-8" />
                </div>
              )}
            </div>
            <h2 className="text-sm font-medium text-black">{product.title}</h2>
            <p className="mt-1 text-sm text-gray-700">Rs {Number(product.price || 0).toLocaleString()}</p>
            {Array.isArray(product.options) && product.options.length > 0 && (
              <div className="mt-2 space-y-1">
                {product.options.map((option) => (
                  <div key={option.name} className="text-xs text-gray-500">
                    <span className="font-medium text-gray-700">{option.name}:</span>
                    <span className="ml-1 inline-flex flex-wrap gap-1 align-middle">
                      {(option.values || []).map((value, valueIndex) => {
                        const color = option.colors?.[valueIndex];
                        return (
                          <span
                            key={value}
                            className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-1.5 py-0.5"
                          >
                            {color && (
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 shrink-0 rounded-full border border-gray-200"
                                style={{
                                  background: color.from && color.to
                                    ? `linear-gradient(135deg, ${color.from}, ${color.to})`
                                    : color.color || "#d1d5db",
                                }}
                              />
                            )}
                            {value}
                          </span>
                        );
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {Array.isArray(product.variants) && product.variants.length > 0 && (
              <div className="mt-2 space-y-1 border-t border-gray-100 pt-2">
                <p className="text-xs font-medium text-gray-700">
                  {product.variants.length}{" "}
                  {product.variants.length === 1 ? "variant" : "variants"}
                </p>
                {product.variants.map((variant, index) => (
                  <div
                    key={variant._id || `${variant.title || variant.option}-${index}`}
                    className="flex items-center justify-between gap-2 text-xs text-gray-500"
                  >
                    <span className="truncate">{variant.title || variant.option}</span>
                    <span className="shrink-0 text-gray-700">
                      Rs {Number(variant.price || 0).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
