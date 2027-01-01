import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { getCollections } from "../lib/api";

export default function CollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCollections()
      .then((list) => active && setCollections(list.filter((c) => c.status !== "Draft")))
      .catch((err) => active && setError(err.message || "Collections load nahi ho sakin"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl font-light tracking-wide text-black sm:text-3xl">Collections</h1>

      {loading && <p className="text-gray-500">Loading collections...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && collections.length === 0 && (
        <p className="text-gray-500">Abhi tak koi collection available nahi hai.</p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {collections.map((collection) => (
          <Link
            key={collection._id}
            to={`/collections/${collection._id}`}
            className="group flex flex-col"
          >
            <div className="mb-3 aspect-4/3 w-full overflow-hidden rounded-lg bg-gray-100">
              {collection.image ? (
                <img
                  src={collection.image}
                  alt={collection.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-300">
                  <ImageOff className="h-8 w-8" />
                </div>
              )}
            </div>
            <h2 className="text-sm font-medium text-black">{collection.title}</h2>
          </Link>
        ))}
      </div>
    </div>
  );
}
