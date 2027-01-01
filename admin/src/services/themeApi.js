import { apiRequest } from "../lib/api";

const themePath = (id) => `/themes/${encodeURIComponent(id)}`;

const themeApi = {
  listDrafts: () => apiRequest("/themes/drafts"),
  listGallery: () => apiRequest("/themes/gallery"),
  createTheme: (theme) =>
    apiRequest("/themes", { method: "POST", body: theme }),
  generateThemes: (prompt) =>
    apiRequest("/themes/generate", { method: "POST", body: { prompt } }),
  importTheme: (file) => {
    const body = new FormData();
    body.append("theme", file);
    return apiRequest("/themes/import", { method: "POST", body });
  },
  addFromGallery: (listingId) =>
    apiRequest(`/themes/gallery/${encodeURIComponent(listingId)}/add`, {
      method: "POST",
    }),
  publishTheme: (id) =>
    apiRequest(`${themePath(id)}/publish`, { method: "POST" }),
  renderTheme: (id, pathname = "/") =>
    apiRequest(
      `${themePath(id)}/render?path=${encodeURIComponent(pathname)}`,
    ),
  renderLiveTheme: (pathname = "/") =>
    apiRequest(`/themes/live/render?path=${encodeURIComponent(pathname)}`),
  previewTheme: (id, pathname, filePath, content) =>
    apiRequest(`${themePath(id)}/preview?path=${encodeURIComponent(pathname)}`, {
      method: "POST",
      body: { path: filePath, content },
    }),
  listSectionDefinitions: (id) =>
    apiRequest(`${themePath(id)}/sections`),
  deleteTheme: (id) =>
    apiRequest(themePath(id), { method: "DELETE" }),
  listFiles: (id, { prefix } = {}) => {
    const query = prefix ? `?prefix=${encodeURIComponent(prefix)}` : "";
    return apiRequest(`${themePath(id)}/files${query}`);
  },
  getFile: (id, filePath) =>
    apiRequest(`${themePath(id)}/files?path=${encodeURIComponent(filePath)}`),
  saveFile: (id, filePath, content) =>
    apiRequest(`${themePath(id)}/files`, {
      method: "PUT",
      body: { path: filePath, content },
    }),
  deleteFile: (id, filePath) =>
    apiRequest(
      `${themePath(id)}/files?path=${encodeURIComponent(filePath)}`,
      { method: "DELETE" },
    ),
};

export default themeApi;
