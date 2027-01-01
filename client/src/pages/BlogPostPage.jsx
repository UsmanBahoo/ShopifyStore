import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { getBlogById } from "../lib/api";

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

export default function BlogPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getBlogById(id)
      .then((data) => active && setPost(data))
      .catch((err) => active && setError(err.message || "Blog post nahi mili"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-gray-500">Loading...</div>;
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-red-600">{error || "Blog post nahi mili."}</p>
        <Link to="/blogs" className="mt-4 inline-block text-sm text-black underline">
          Back to news
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/blogs" className="mb-6 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-black">
        <ChevronLeft className="h-4 w-4" /> All news
      </Link>

      <p className="text-xs uppercase tracking-wide text-gray-400">
        {formatDate(post.publishedAt || post.createdAt)}
      </p>
      <h1 className="mt-1 text-2xl font-light text-black sm:text-3xl">{post.title}</h1>

      {post.featuredImage && (
        <img
          src={post.featuredImage}
          alt={post.title}
          className="mt-6 aspect-video w-full rounded-lg object-cover"
        />
      )}

      {post.content && (
        <div
          className="prose prose-sm mt-8 max-w-none text-gray-700"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      )}
    </div>
  );
}
