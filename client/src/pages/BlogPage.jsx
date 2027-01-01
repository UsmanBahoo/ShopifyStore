import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { getBlogs } from "../lib/api";

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getBlogs()
      .then((list) => active && setPosts(list))
      .catch((err) => active && setError(err.message || "Blog posts load nahi ho sake"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl font-light tracking-wide text-black sm:text-3xl">News</h1>

      {loading && <p className="text-gray-500">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="text-gray-500">Abhi tak koi blog post publish nahi hui.</p>
      )}

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post._id} to={`/blogs/${post._id}`} className="group flex flex-col">
            <div className="mb-3 aspect-video w-full overflow-hidden rounded-lg bg-gray-100">
              {post.featuredImage ? (
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-300">
                  <ImageOff className="h-8 w-8" />
                </div>
              )}
            </div>
            <p className="text-xs uppercase tracking-wide text-gray-400">
              {formatDate(post.publishedAt || post.createdAt)}
            </p>
            <h2 className="mt-1 text-base font-medium text-black">{post.title}</h2>
            {post.excerpt && <p className="mt-1 line-clamp-2 text-sm text-gray-600">{post.excerpt}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
