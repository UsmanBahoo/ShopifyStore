import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  SquarePen,
  Plus,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  MessageSquare,
} from "lucide-react";

const DEFAULT_POSTS = [
  {
    id: 1,
    title: "Why Your Face Wash Might Be Causing Breakouts Instead of Preventing Them",
    thumbnail:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=100&h=100&fit=crop",
    visibility: "Visible",
    author: "usman bahoo",
    blog: "News",
    updated: "Jul 6 at 4:25 pm",
    published: "Jul 6, 2026",
  },
];

function getStoredPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem("shopify-blog-posts") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function BlogPosts() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState(() => (
    getStoredPosts().length ? getStoredPosts() : DEFAULT_POSTS
  ));
  const [selectedRows, setSelectedRows] = useState([]);
  const [allSelected, setAllSelected] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const syncPosts = () => {
      const saved = getStoredPosts();
      setPosts(saved.length ? saved : DEFAULT_POSTS);
      setSelectedRows([]);
      setAllSelected(false);
    };

    syncPosts();
    window.addEventListener("shopify-blog-posts-updated", syncPosts);
    return () => window.removeEventListener("shopify-blog-posts-updated", syncPosts);
  }, []);

  const filteredPosts = posts.filter((post) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const searchableText = [
      post.title,
      post.author,
      post.blog,
      post.visibility,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });

  const toggleAll = () => {
    if (allSelected) {
      setSelectedRows([]);
      setAllSelected(false);
    } else {
      setSelectedRows(filteredPosts.map((p) => p.id));
      setAllSelected(true);
    }
  };

  const toggleRow = (id) => {
    setSelectedRows((prev) => {
      const next = prev.includes(id)
        ? prev.filter((r) => r !== id)
        : [...prev, id];
      setAllSelected(next.length === filteredPosts.length);
      return next;
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#f1f1f1] p-8">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SquarePen className="h-5 w-5 text-gray-800" />
          <h1 className="text-lg font-semibold text-gray-900">Blog posts</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50"
          >
            <SquarePen className="h-3.5 w-3.5" />
            Manage blogs
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Manage comments
          </button>
          <button
            type="button"
            className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Add blog post
          </button>
        </div>
      </div>

      {/* Card */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {/* Tabs row */}
        <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="rounded-md bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-900"
            >
              All
            </button>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
            >
              <Search className="h-4 w-4" />
            </button>
            {searchOpen && (
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search blog posts"
                className="h-8 flex-1 rounded-md border border-gray-200 bg-white px-2 text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />
            )}
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
            >
              <ArrowUpDown className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Table */}
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-gray-500">
              <th className="w-10 px-3 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="h-4 w-4 rounded border-gray-300 accent-black"
                />
              </th>
              <th className="px-3 py-3 font-medium">Title</th>
              <th className="px-3 py-3 font-medium">Visibility</th>
              <th className="px-3 py-3 font-medium">Author</th>
              <th className="px-3 py-3 font-medium">Blog</th>
              <th className="px-3 py-3 font-medium">
                <span className="flex items-center gap-1">
                  Updated
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </span>
              </th>
              <th className="px-3 py-3 font-medium">Published</th>
            </tr>
          </thead>
          <tbody>
            {filteredPosts.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-3 py-6 text-center text-sm text-gray-500">
                  {searchQuery ? "No matching blog posts found." : "No blog posts found."}
                </td>
              </tr>
            ) : (
              filteredPosts.map((post) => (
                <tr
                  key={post.id}
                  onClick={() => navigate("/blogs/add", { state: { post } })}
                  className="cursor-pointer border-b border-gray-100 last:border-0 hover:bg-gray-50"
                >
                <td className="px-3 py-3">
                  <input
                    type="checkbox"
                    checked={selectedRows.includes(post.id)}
                    onChange={() => toggleRow(post.id)}
                    className="h-4 w-4 rounded border-gray-300 accent-black"
                  />
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    {post.thumbnail ? (
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        className="h-9 w-9 rounded-md object-cover"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-md bg-gray-200" />
                    )}
                    <a
                      href="#"
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {post.title}
                    </a>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                    {post.visibility || "Visible"}
                  </span>
                </td>
                <td className="px-3 py-3 text-gray-700">{post.author}</td>
                <td className="px-3 py-3 text-gray-700">{post.blog}</td>
                <td className="px-3 py-3 text-gray-700">{post.updated}</td>
                <td className="px-3 py-3 text-gray-700">{post.published}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
