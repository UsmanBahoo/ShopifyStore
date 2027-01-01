import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ImageOff, ChevronLeft } from "lucide-react";
import { getCollectionById } from "../lib/api";

export default function CollectionDetailPage() {
  const { id } = useParams();
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getCollectionById(id)
      .then((data) => active && setCollection(data))
      .catch((err) => active && setError(err.message || "Collection nahi mili"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-gray-500">Loading...</div>;
  }

  if (error || !collection) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <p className="text-red-600">{error || "Collection nahi mili."}</p>
        <Link to="/collections" className="mt-4 inline-block text-sm text-black underline">
          Back to collections
        </Link>
      </div>
    );
  }

  const products = collection.products || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/collections" className="mb-6 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-black">
        <ChevronLeft className="h-4 w-4" /> All collections
      </Link>

      <h1 className="mb-2 text-2xl font-light text-black sm:text-3xl">{collection.title}</h1>
      {collection.description && (
        <div
          className="prose prose-sm mb-8 max-w-none text-gray-700"
          dangerouslySetInnerHTML={{ __html: collection.description }}
        />
      )}

      {products.length === 0 ? (
        <p className="text-gray-500">Is collection mein abhi koi product nahi hai.</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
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
              <h2 className="text-sm font-medium text-black">{product.title}</h2>
              {typeof product.price === "number" && (
                <p className="mt-1 text-sm text-gray-700">Rs {product.price.toLocaleString()}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
