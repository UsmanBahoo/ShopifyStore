// Blog posts store — backend (/api/blogs) se connected.

import { apiRequest } from "./api";

const EVENT_NAME = "shopify-admin-blogs-updated";

let cache = [];

function notify() {
  window.dispatchEvent(new Event(EVENT_NAME));
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function fromBackend(doc) {
  if (!doc) return null;
  return {
    id: doc._id,
    _id: doc._id,
    title: doc.title || "",
    thumbnail: doc.featuredImage || "",
    visibility: doc.visibility === "visible" ? "Visible" : "Hidden",
    visibilityRaw: doc.visibility || "hidden",
    author: doc.author?.name || "You",
    blog: "News",
    excerpt: doc.excerpt || "",
    content: doc.content || "",
    tags: doc.tags || [],
    updated: formatDate(doc.updatedAt),
    published: doc.publishedAt ? formatDate(doc.publishedAt) : "—",
  };
}

function toBackend(payload) {
  return {
    title: payload.title,
    excerpt: payload.excerpt || "",
    content: payload.content || "",
    featuredImage: payload.thumbnail || null,
    visibility: payload.visibility === "Visible" || payload.visibility === "visible" ? "visible" : "hidden",
  };
}

export function getBlogs() {
  return cache;
}

export function subscribeToBlogs(callback) {
  const handler = () => callback(cache);
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

export async function fetchBlogs() {
  const data = await apiRequest("/blogs");
  const list = Array.isArray(data) ? data : [];
  cache = list.map(fromBackend);
  notify();
  return cache;
}

export async function addBlog(payload) {
  const doc = await apiRequest("/blogs", { method: "POST", body: toBackend(payload) });
  const mapped = fromBackend(doc);
  cache = [mapped, ...cache];
  notify();
  return mapped;
}

export async function updateBlog(id, payload) {
  const doc = await apiRequest(`/blogs/${id}`, { method: "PUT", body: toBackend(payload) });
  const mapped = fromBackend(doc);
  cache = cache.map((item) => (item.id === id ? mapped : item));
  notify();
  return mapped;
}

export async function deleteBlog(id) {
  await apiRequest(`/blogs/${id}`, { method: "DELETE" });
  cache = cache.filter((item) => item.id !== id);
  notify();
}
