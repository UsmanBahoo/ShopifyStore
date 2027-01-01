// Central API client for the admin panel.
// Sab backend calls yahan se guzarte hain — token attach karna,
// error handling, JSON parsing sab yahan handle hota hai.

const RAW_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const API_BASE = RAW_BASE.replace(/\/$/, "");

const TOKEN_KEY = "shopify-admin-token";
const USER_KEY = "shopify-admin-user";
const STORE_KEY = "shopify-admin-active-store";
const STORE_CHANGED_EVENT = "shopify-admin-store-changed";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

export function setSession(token, user) {
  const previousUser = getUser();
  if (previousUser?._id !== user?._id) localStorage.removeItem(STORE_KEY);

  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);

  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);

  window.dispatchEvent(new Event("shopify-admin-session-changed"));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(STORE_KEY);
  window.dispatchEvent(new Event("shopify-admin-session-changed"));
}

export function getActiveStoreId() {
  return localStorage.getItem(STORE_KEY);
}

export function setActiveStoreId(storeId) {
  if (storeId) localStorage.setItem(STORE_KEY, storeId);
  else localStorage.removeItem(STORE_KEY);
  window.dispatchEvent(new Event(STORE_CHANGED_EVENT));
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export async function apiRequest(path, { method = "GET", body, headers, signal } = {}) {
  const token = getToken();
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(token && getActiveStoreId()
        ? { "X-Store-Id": getActiveStoreId() }
        : {}),
      ...headers,
    },
    body:
      body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    signal,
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
    const error = new Error(message);
    error.status = res.status;
    error.data = data;

    if (res.status === 401) {
      clearSession();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    throw error;
  }

  return data;
}

/* ---------------- Auth ---------------- */

export function loginRequest(email, password) {
  return apiRequest("/auth/login", { method: "POST", body: { email, password } });
}

export function registerRequest(name, email, password) {
  return apiRequest("/auth/register", { method: "POST", body: { name, email, password } });
}

export function meRequest() {
  return apiRequest("/auth/me");
}

export function listStoresRequest() {
  return apiRequest("/stores");
}

export function getGeneralStoreSettingsRequest() {
  return apiRequest("/stores/settings");
}

export function updateGeneralStoreSettingsRequest(settings) {
  return apiRequest("/stores/settings", { method: "PATCH", body: settings });
}

export function generateCollaboratorRequestCodeRequest() {
  return apiRequest("/stores/security/collaborator-code", { method: "POST" });
}

export function revokeCollaboratorRequestCodeRequest() {
  return apiRequest("/stores/security/collaborator-code", { method: "DELETE" });
}

export function getStoreOnboardingRequest() {
  return apiRequest("/stores/onboarding");
}

export function updateStoreOnboardingRequest(onboarding) {
  return apiRequest("/stores/onboarding", { method: "PATCH", body: onboarding });
}

export function getStoreMarketsRequest() {
  return apiRequest("/stores/markets");
}

export function updateStoreMarketsRequest(markets) {
  return apiRequest("/stores/markets", {
    method: "PATCH",
    body: { markets },
  });
}

export function createStoreRequest(name, setupGoals) {
  return apiRequest("/stores", { method: "POST", body: { name, setupGoals } });
}

export function deleteStoreRequest(storeId) {
  return apiRequest(`/stores/${encodeURIComponent(storeId)}`, { method: "DELETE" });
}
