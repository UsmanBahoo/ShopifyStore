// Products store — ab ye MongoDB backend (/api/products) se baat karta hai,
// localStorage se nahi. Isi wajah se admin me add kiya gaya product client
// (customer-facing store) par bhi show hota hai, kyunke dono ek hi database
// se data read kar rahe hain.

import { apiRequest } from "./api";

const EVENT_NAME = "shopify-admin-products-updated";

let cache = [];

function notify() {
  window.dispatchEvent(new Event(EVENT_NAME));
}

// Backend document -> admin UI ka shape
function fromBackend(doc) {
  if (!doc) return null;
  return {
    id: doc._id,
    _id: doc._id,
    name: doc.title || "",
    status: doc.status || "Active",
    inventory: doc.inventory || (doc.inventoryTracked ? `${doc.quantity || 0} in stock` : "Not tracked"),
    category: doc.category || "Uncategorized",
    channels: doc.channels ?? 2,
    type: doc.type || "",
    vendor: doc.vendor || "My Store",
    image: doc.media?.[0]?.url || doc.imageUrl || null,
    media: doc.media || [],
    description: doc.description || "",
    sku: doc.sku || "",
    barcode: doc.barcode || "",
    barcodes: doc.barcodes || (doc.barcode ? [doc.barcode] : []),
    price: doc.price ?? 0,
    compareAtPrice: doc.compareAtPrice ?? 0,
    compareAt: doc.compareAtPrice ?? 0,
    chargeTax: doc.chargeTax ?? true,
    inventoryTracked: doc.inventoryTracked ?? true,
    quantity: doc.quantity ?? 0,
    sellOutOfStock: doc.sellOutOfStock ?? false,
    physicalProduct: doc.physicalProduct ?? true,
    weight: doc.weight ?? 0,
    weightUnit: doc.weightUnit || "kg",
    template: doc.template || "Default product",
    options: doc.options || [],
    variants: doc.variants || [],
    collections: doc.collections || [],
    tags: doc.tags || [],
    metafields: doc.metafields || {},
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

// Admin form payload -> backend Product schema shape
function toBackend(payload) {
  const media = Array.isArray(payload.media) ? payload.media : [];
  const imageUrl = payload.image || media[0]?.url || "";
  return {
    title: payload.name,
    description: payload.description || "",
    imageUrl,
    media: media.length
      ? media.map((m) => ({ url: m.url, name: m.name || "", isVideo: Boolean(m.isVideo) }))
      : payload.image
      ? [{ url: payload.image, name: payload.name || "" }]
      : [],
    category: payload.category || "Uncategorized",
    price: Number(payload.price) || 0,
    compareAtPrice: Number(payload.compareAt) || 0,
    chargeTax: Boolean(payload.chargeTax),
    inventoryTracked: Boolean(payload.inventoryTracked),
    quantity: Number(payload.quantity) || 0,
    sellOutOfStock: Boolean(payload.sellOutOfStock),
    physicalProduct: Boolean(payload.physicalProduct),
    weight: Number(payload.weight) || 0,
    weightUnit: payload.weightUnit || "kg",
    status: payload.status || "Active",
    sku: payload.sku || "",
    barcode: payload.barcode || "",
    barcodes: Array.isArray(payload.barcodes)
      ? payload.barcodes.filter(Boolean)
      : payload.barcode
        ? [payload.barcode]
        : [],
    type: payload.type || "",
    vendor: payload.vendor || "My Store",
    channels: payload.channels ?? 2,
    template: payload.template || "Default product",
    options: Array.isArray(payload.options) ? payload.options : [],
    variants: Array.isArray(payload.variants) ? payload.variants : [],
    collections: Array.isArray(payload.collections) ? payload.collections : [],
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    metafields: payload.metafields || {},
  };
}

export function getProducts() {
  return cache;
}

export function subscribeToProducts(callback) {
  const handler = () => callback(cache);
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

async function loadProducts(query = "", { signal } = {}) {
  const data = await apiRequest(`/products${query ? `?${query}` : ""}`, { signal });
  const list = Array.isArray(data?.products) ? data.products : [];
  cache = list.map(fromBackend);
  notify();
  return {
    products: cache,
    total: Number(data?.total) || 0,
    page: Number(data?.page) || 1,
    pages: Number(data?.pages) || 0,
  };
}

export async function fetchProducts(query = "") {
  const result = await loadProducts(query);
  return result.products;
}

export function fetchProductsPage(options = {}, requestOptions = {}) {
  const params = new URLSearchParams();
  Object.entries(options).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  return loadProducts(params.toString(), requestOptions);
}

export async function addProduct(payload) {
  const doc = await apiRequest("/products", { method: "POST", body: toBackend(payload) });
  const mapped = fromBackend(doc);
  cache = [mapped, ...cache];
  notify();
  return mapped;
}

export async function updateProduct(id, payload) {
  const doc = await apiRequest(`/products/${id}`, { method: "PUT", body: toBackend(payload) });
  const mapped = fromBackend(doc);
  cache = cache.map((item) => (item.id === id ? mapped : item));
  notify();
  return mapped;
}

export async function deleteProduct(id) {
  await apiRequest(`/products/${id}`, { method: "DELETE" });
  cache = cache.filter((item) => item.id !== id);
  notify();
  window.dispatchEvent(new CustomEvent("shopify-admin-inventory-changed", {
    detail: { deletedProductId: String(id) },
  }));
}

export async function importProducts(file) {
  const form = new FormData();
  form.append("file", file);
  const result = await apiRequest("/products/import", {
    method: "POST",
    body: form,
  });
  window.dispatchEvent(new Event(EVENT_NAME));
  return result;
}
