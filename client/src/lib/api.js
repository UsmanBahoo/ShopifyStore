// Shared customer storefront API helper for public reads and checkout.
import { readStorage, removeStorage, writeStorage } from "./storage";

const RAW_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const API_BASE = RAW_BASE.replace(/\/$/, "");
const STORE_HANDLE_KEY = "shopify-store-handle";

export function getStoreHandle(search = window.location.search) {
  const params = new URLSearchParams(search);
  if (params.has("store")) {
    const handle = params.get("store");
    if (handle) writeStorage(STORE_HANDLE_KEY, handle, "session");
    else removeStorage(STORE_HANDLE_KEY, "session");
    return handle;
  }
  return readStorage(STORE_HANDLE_KEY, "session");
}

function getStoreScopedUrl(path) {
  const url = new URL(`${API_BASE}${path}`, window.location.origin);
  const storeHandle = getStoreHandle();
  if (storeHandle && !url.searchParams.has("store")) {
    url.searchParams.set("store", storeHandle);
  }
  return url.toString();
}

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(getStoreScopedUrl(path), {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const message = (data && data.message) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

function get(path) {
  return request(path);
}

export function createCheckoutOrder(order) {
  return request("/order/checkout", { method: "POST", body: order });
}

export function deleteAbandonedCheckout(visitorId) {
  return request(`/live-view/abandoned-checkouts/${encodeURIComponent(visitorId)}`, {
    method: "DELETE",
  });
}

export async function getProducts(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.category) query.set("category", params.category);
  if (params.limit) query.set("limit", params.limit);
  const qs = query.toString();
  const data = await get(`/products${qs ? `?${qs}` : ""}`);
  return Array.isArray(data?.products) ? data.products : [];
}

export async function getAllProducts() {
  const limit = 100;
  const products = [];
  let page = 1;

  while (true) {
    const data = await get(`/products?page=${page}&limit=${limit}`);
    const pageProducts = Array.isArray(data?.products) ? data.products : [];
    products.push(...pageProducts);

    const pages = Number(data?.pages) || 1;
    if (page >= pages || pageProducts.length === 0) return products;
    page += 1;
  }
}

export function getProductById(id) {
  return get(`/products/${id}`);
}

export async function getCollections() {
  const data = await get("/collections");
  return Array.isArray(data) ? data : [];
}

export function getCollectionById(id) {
  return get(`/collections/${id}`);
}

export async function getBlogs() {
  const data = await get("/blogs");
  const list = Array.isArray(data) ? data : [];
  // Client par sirf "visible" blogs dikhne chahiye
  return list.filter((b) => b.visibility === "visible");
}

export function getBlogById(id) {
  return get(`/blogs/${id}`);
}
