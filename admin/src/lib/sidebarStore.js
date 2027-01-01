import { apiRequest } from "./api";

export function listSidebarSections() {
  return apiRequest("/sidebar/sections");
}

export function listSidebarResources(section, search) {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiRequest(`/sidebar/${encodeURIComponent(section)}${query}`);
}

export function getSidebarResource(section, id) {
  return apiRequest(`/sidebar/${encodeURIComponent(section)}/${encodeURIComponent(id)}`);
}

export function createSidebarResource(section, value) {
  return apiRequest(`/sidebar/${encodeURIComponent(section)}`, {
    method: "POST",
    body: value,
  });
}

export function updateSidebarResource(section, id, value) {
  return apiRequest(`/sidebar/${encodeURIComponent(section)}/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: value,
  });
}

export function deleteSidebarResource(section, id) {
  return apiRequest(`/sidebar/${encodeURIComponent(section)}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getSidebarState(section) {
  return apiRequest(`/sidebar/${encodeURIComponent(section)}/state`);
}

export function saveSidebarState(section, state) {
  return apiRequest(`/sidebar/${encodeURIComponent(section)}/state`, {
    method: "PUT",
    body: state,
  });
}
