import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { getProducts } from "../lib/api";
import { useThemeSection } from "../lib/themeContext";

export default function FeaturedProducts() {
  // heading edited in the admin ("Featured collection" section) wins over the built-in one
  const themeTitle = useThemeSection("featured-collection").get("title");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProducts({ limit: 8 })
      .then((list) => active && setProducts(list.filter((p) => p.status === "Active")))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading || products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-light tracking-wide text-black sm:text-2xl">{themeTitle || "Latest products"}</h2>
        <Link to="/products" className="text-sm text-black underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <Link key={product._id} to={`/products/${product._id}`} className="group flex flex-col">
            <div className="mb-3 aspect-square w-full overflow-hidden rounded-lg bg-white">
              {product.media?.[0]?.url ? (
                <img
                  src={product.media[0].url}
                  alt={product.title}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-300">
                  <ImageOff className="h-8 w-8" />
                </div>
              )}
            </div>
            <h3 className="text-sm font-medium text-black">{product.title}</h3>
            <p className="mt-1 text-sm text-gray-700">Rs {Number(product.price || 0).toLocaleString()}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
