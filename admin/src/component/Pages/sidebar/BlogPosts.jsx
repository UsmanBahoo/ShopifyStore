import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  SquarePen,
  MessageSquare,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Plus,
  Archive,
  EyeOff,
  Trash2,
  Tags,
  FolderPlus,
  FolderMinus,
  Mail,
  MoreHorizontal,
  ChevronsUpDown,
} from "lucide-react";
import {
  getBlogs,
  fetchBlogs,
  deleteBlog,
  subscribeToBlogs,
} from "../../../lib/blogsStore";

export default function BlogPosts() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState(() => getBlogs());
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [selectedMenuOpen, setSelectedMenuOpen] = useState(false);
  const [showAllSelected, setShowAllSelected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const moreMenuRef = useRef(null);
  const selectedMenuRef = useRef(null);

  useEffect(() => {
    const unsubscribe = subscribeToBlogs((next) => setPosts(next));
    setLoading(true);
    fetchBlogs()
      .catch((err) => setLoadError(err.message || "Blog posts load nahi ho sake"))
      .finally(() => setLoading(false));
    return unsubscribe;
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreMenuOpen(false);
      }
      if (
        selectedMenuRef.current &&
        !selectedMenuRef.current.contains(e.target)
      ) {
        setSelectedMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const allSelected = posts.length > 0 && selectedIds.size === posts.length;
  const someSelected = selectedIds.size > 0;

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(posts.map((p) => p.id)));
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    setMoreMenuOpen(false);
    setSelectedMenuOpen(false);
  };

  const handleDelete = async () => {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Delete ${count} blog post${count > 1 ? "s" : ""}? This can't be undone.`
    );
    if (!confirmed) return;
    try {
      await Promise.all(Array.from(selectedIds).map((id) => deleteBlog(id)));
    } catch (err) {
      setLoadError(err.message || "Delete nahi ho saka");
    }
    clearSelection();
  };

  // ---- Loading state ----
  if (loading) {
    return (
      <div className="min-h-screen w-full bg-neutral-100 p-6 flex items-center justify-center text-neutral-400 text-sm">
        Loading blog posts...
      </div>
    );
  }

  // ---- Empty state (no posts yet) ----
  if (posts.length === 0) {
    return (
      <div className="min-h-screen w-full bg-neutral-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <SquarePen className="w-5 h-5 text-neutral-900" strokeWidth={2} />
            <h1 className="text-lg font-semibold text-neutral-900">
              Blog posts
            </h1>
          </div>

          <button className="flex items-center gap-2 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 transition-colors text-sm font-medium text-neutral-900 rounded-lg px-3 py-1.5">
            <SquarePen className="w-4 h-4" strokeWidth={2} />
            Manage blogs
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm px-6 py-16 flex flex-col items-center justify-center">
          <div className="relative w-40 h-40 mb-6">
            <div className="absolute inset-0 rounded-full bg-neutral-100" />

            <span className="absolute left-1 top-11 w-3 h-1 rounded bg-amber-400" />
            <span className="absolute left-0 top-16 w-3 h-1 rounded bg-amber-400" />
            <span className="absolute left-1 top-[5.2rem] w-3 h-1 rounded bg-amber-400" />

            <div className="absolute left-1/2 top-11 -translate-x-1/2 w-24 h-28 bg-white rounded-lg shadow-md p-2 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-8 h-8 rounded bg-teal-500 flex items-center justify-center shrink-0">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M4 8h.01M4 4h16a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1z"
                    />
                  </svg>
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <span className="h-1 w-full bg-neutral-200 rounded" />
                  <span className="h-1 w-3/4 bg-neutral-200 rounded" />
                </div>
              </div>
              <div className="flex flex-col gap-1 mt-1">
                <span className="h-1 w-full bg-neutral-200 rounded" />
                <span className="h-1 w-full bg-neutral-200 rounded" />
                <span className="h-1 w-2/3 bg-neutral-200 rounded" />
              </div>
              <div className="flex items-center gap-1 mt-auto">
                <div className="w-6 h-6 rounded bg-teal-500 flex items-center justify-center shrink-0">
                  <svg
                    className="w-3.5 h-3.5 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z" />
                  </svg>
                </div>
                <span className="h-1 w-full bg-neutral-200 rounded" />
              </div>
            </div>

            <div className="absolute left-1/2 -translate-x-1/2 top-0 flex items-center gap-1 bg-white rounded-lg shadow-md px-2 py-1.5">
              <button className="w-6 h-6 flex items-center justify-center rounded bg-neutral-100 text-xs font-bold text-neutral-700">
                B
              </button>
              <button className="w-6 h-6 flex items-center justify-center rounded hover:bg-neutral-100 text-xs italic font-semibold text-neutral-700">
                I
              </button>
              <button className="w-6 h-6 flex items-center justify-center rounded hover:bg-neutral-100 text-xs font-semibold text-neutral-700 underline">
                U
              </button>
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45" />
            </div>
          </div>

          <h2 className="text-base font-semibold text-neutral-900 mb-1">
            Write a blog post
          </h2>
          <p className="text-sm text-neutral-500 text-center max-w-sm mb-5">
            Blog posts are a great way to build a community around your
            products and your brand.
          </p>

          <div className="flex items-center gap-3">
            <button className="text-sm font-medium text-neutral-900 bg-white border border-neutral-300 hover:bg-neutral-50 transition-colors rounded-lg px-4 py-2">
              Learn more
            </button>
            <button
              onClick={() => navigate("/blogs/add")}
              className="text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 transition-colors rounded-lg px-4 py-2"
            >
              Create blog post
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---- List view (posts exist) ----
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
            onClick={() => navigate("/blogs/add")}
            className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Add blog post
          </button>
        </div>
      </div>

      {/* Card */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {/* Toolbar / Bulk action bar */}
        {someSelected ? (
          <div className="flex items-center gap-3 px-3 py-2.5 border-b border-gray-200 text-sm">
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = !allSelected && someSelected;
              }}
              onChange={toggleSelectAll}
              className="h-4 w-4 rounded border-gray-300 accent-black"
            />

            <div className="relative" ref={selectedMenuRef}>
              <button
                onClick={() => setSelectedMenuOpen((v) => !v)}
                className="cursor-pointer flex items-center gap-1 font-medium text-gray-900"
              >
                <span>{selectedIds.size} selected</span>
                <ChevronsUpDown className="w-3.5 h-3.5 text-gray-500" />
              </button>

              {selectedMenuOpen && (
                <div className="absolute left-0 top-full mt-1 w-44 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-20">
                  <button
                    onClick={() => {
                      toggleSelectAll();
                      setSelectedMenuOpen(false);
                    }}
                    className="cursor-pointer w-full text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900"
                  >
                    {allSelected ? "Deselect all" : `Select all ${posts.length}`}
                  </button>
                  <button
                    onClick={clearSelection}
                    className="cursor-pointer w-full text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900"
                  >
                    Clear selection
                  </button>
                </div>
              )}
            </div>

            <button className="cursor-pointer bg-[#e3e3e2] text-gray-900 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-300 transition-colors">
              Bulk edit
            </button>
            <button
              onClick={clearSelection}
              className="cursor-pointer bg-[#e3e3e2] text-gray-900 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Unpublish
            </button>

            <div className="relative" ref={moreMenuRef}>
              <button
                onClick={() => setMoreMenuOpen((v) => !v)}
                className="cursor-pointer flex items-center justify-center w-7 h-7 rounded-md hover:bg-gray-100 text-gray-700"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {moreMenuOpen && (
                <div className="absolute left-0 top-full mt-1 w-56 bg-white rounded-lg border border-gray-200 shadow-lg py-1.5 z-20">
                  <button className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900">
                    <Archive className="w-4 h-4 text-gray-500" />
                    Archive posts
                  </button>
                  <button className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900">
                    <EyeOff className="w-4 h-4 text-gray-500" />
                    Hide posts
                  </button>
                  <button
                    onClick={handleDelete}
                    className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete posts
                  </button>

                  <div className="my-1.5 border-t border-gray-100" />

                  <button className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900">
                    <Tags className="w-4 h-4 text-gray-500" />
                    Add tags
                  </button>
                  <button className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900">
                    <Tags className="w-4 h-4 text-gray-500" />
                    Remove tags
                  </button>

                  <div className="my-1.5 border-t border-gray-100" />

                  <button className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900">
                    <FolderPlus className="w-4 h-4 text-gray-500" />
                    Add to blog
                  </button>
                  <button className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900">
                    <FolderMinus className="w-4 h-4 text-gray-500" />
                    Remove from blog
                  </button>

                  <div className="my-1.5 border-t border-gray-100" />

                  <div className="px-3 py-1 text-gray-400 text-xs font-medium">
                    Apps
                  </div>
                  <button className="cursor-pointer w-full flex items-center gap-2 text-left px-3 py-1.5 hover:bg-gray-50 text-gray-900">
                    <Mail className="w-4 h-4 text-gray-500" />
                    Create email campaign
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1" />

            <label className="flex items-center gap-2 cursor-pointer select-none text-gray-700">
              <span>Show all selected</span>
              <span
                onClick={() => setShowAllSelected((v) => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  showAllSelected ? "bg-gray-900" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    showAllSelected ? "translate-x-4.5" : "translate-x-1"
                  }`}
                />
              </span>
            </label>
          </div>
        ) : (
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
                className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
              >
                <Search className="h-4 w-4" />
              </button>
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
        )}

        {/* Table */}
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-gray-500">
              <th className="w-10 px-3 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = !allSelected && someSelected;
                  }}
                  onChange={toggleSelectAll}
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
            {posts.map((post) => (
              <tr
                key={post.id}
                onClick={() => navigate("/blogs/add", { state: { post } })}
                className={`border-b border-gray-100 last:border-0 hover:bg-gray-50 cursor-pointer ${
                  selectedIds.has(post.id) ? "bg-gray-50" : ""
                }`}
              >
                <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(post.id)}
                    onChange={() => toggleSelectOne(post.id)}
                    className="h-4 w-4 rounded border-gray-300 accent-black"
                  />
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      className="h-9 w-9 rounded-md object-cover bg-gray-100"
                    />
                    <a
                      href="#"
                      onClick={(e) => e.preventDefault()}
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {post.title}
                    </a>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                      post.visibility === "Visible"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {post.visibility}
                  </span>
                </td>
                <td className="px-3 py-3 text-gray-700">{post.author}</td>
                <td className="px-3 py-3 text-gray-700">{post.blog}</td>
                <td className="px-3 py-3 text-gray-700">{post.updated}</td>
                <td className="px-3 py-3 text-gray-700">{post.published}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}