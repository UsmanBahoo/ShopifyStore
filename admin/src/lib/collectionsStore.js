// Collections store — backend (/api/collections) se connected.
// Admin me collection add karte hi ye MongoDB me save hota hai,
// isliye client store bhi wahi collection turant fetch kar sakta hai.

import { apiRequest } from "./api";

const EVENT_NAME = "shopify-admin-collections-updated";

let cache = [];

function notify() {
  window.dispatchEvent(new Event(EVENT_NAME));
}

function fromBackend(doc) {
  if (!doc) return null;
  return {
    id: doc._id,
    _id: doc._id,
    title: doc.title || "",
    description: doc.description || "",
    image: doc.image || null,
    status: doc.status || "Active",
    conditionType: doc.conditionType || "manual",
    products: doc.productsCount ?? (Array.isArray(doc.products) ? doc.products.length : 0),
    productRefs: Array.isArray(doc.products) ? doc.products : [],
    conditions: doc.conditionType === "automated" ? 1 : 0,
    salesChannels: doc.salesChannels ?? 2,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function toBackend(payload) {
  return {
    title: payload.title,
    description: payload.description || "",
    image: payload.image || null,
    status: payload.status || "Active",
    salesChannels: payload.salesChannels ?? 2,
  };
}

export function getCollections() {
  return cache;
}

export function subscribeToCollections(callback) {
  const handler = () => callback(cache);
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

async function loadCollections(query = "", { signal } = {}) {
  const data = await apiRequest(`/collections${query ? `?${query}` : ""}`, { signal });
  const list = Array.isArray(data) ? data : data?.collections;
  cache = Array.isArray(list) ? list.map(fromBackend) : [];
  notify();
  return {
    collections: cache,
    total: Number(data?.total) || cache.length,
    page: Number(data?.page) || 1,
    pages: Number(data?.pages) || (cache.length ? 1 : 0),
  };
}

export async function fetchCollections() {
  const result = await loadCollections();
  return result.collections;
}

export function fetchCollectionsPage(options = {}, requestOptions = {}) {
  const params = new URLSearchParams();
  Object.entries(options).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  return loadCollections(params.toString(), requestOptions);
}

export async function addCollection(payload) {
  const doc = await apiRequest("/collections", { method: "POST", body: toBackend(payload) });
  const mapped = fromBackend(doc);
  cache = [mapped, ...cache];
  notify();
  return mapped;
}

export async function updateCollection(id, payload) {
  const doc = await apiRequest(`/collections/${id}`, { method: "PUT", body: toBackend(payload) });
  const mapped = fromBackend(doc);
  cache = cache.map((item) => (item.id === id ? mapped : item));
  notify();
  return mapped;
}

export async function deleteCollection(id) {
  await apiRequest(`/collections/${id}`, { method: "DELETE" });
  cache = cache.filter((item) => item.id !== id);
  notify();
}
