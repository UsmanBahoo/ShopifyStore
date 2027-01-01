import { apiRequest } from "../lib/api";

const billingApi = {
  getBilling: () => apiRequest("/billing"),
  updateProfile: (profile) =>
    apiRequest("/billing/profile", { method: "PATCH", body: profile }),
};

export default billingApi;
