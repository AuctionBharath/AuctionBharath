import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth-change"));
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data: { email: string; password: string; name: string; phone?: string; role?: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
};

// Listings
export const listingsApi = {
  list: (params?: Record<string, string | number | boolean | undefined>) =>
    api.get("/listings", { params }),
  myListings: (params?: { page?: number; limit?: number }) =>
    api.get("/listings/my", { params }),
  featured: () => api.get("/listings/featured"),
  getBySlug: (slug: string) => api.get(`/listings/${slug}`),
  locations: () => api.get("/listings/locations"),
  create: (formData: FormData) =>
    api.post("/listings", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id: string, formData: FormData) =>
    api.patch(`/listings/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: string) => api.delete(`/listings/${id}`),
};

// Categories
export const categoriesApi = {
  list: () => api.get("/categories"),
  listings: (category: string) => api.get(`/categories/${category}/listings`),
};

// Favorites
export const favoritesApi = {
  list: () => api.get("/favorites"),
  add: (listingId: string) => api.post(`/favorites/${listingId}`),
  remove: (listingId: string) => api.delete(`/favorites/${listingId}`),
};

// Bids
export const bidsApi = {
  place: (listingId: string, amount: number) => api.post(`/bids/${listingId}`, { amount }),
  byListing: (listingId: string) => api.get(`/bids/listing/${listingId}`),
  my: () => api.get("/bids/my"),
};

// Reminders
export const remindersApi = {
  list: () => api.get("/reminders"),
  add: (listingId: string, remindAt: string) =>
    api.post(`/reminders/${listingId}`, { remindAt }),
  remove: (listingId: string) => api.delete(`/reminders/${listingId}`),
};

// Notifications
export const notificationsApi = {
  list: () => api.get("/notifications"),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};

// Payments
export const paymentsApi = {
  createOrder: (listingId: string, amount: number) =>
    api.post("/payments/create-order", { listingId, amount }),
  my: () => api.get("/payments/my"),
};

// Admin
export const adminApi = {
  stats: () => api.get("/admin/stats"),
  users: (params?: { page?: number; limit?: number }) =>
    api.get("/admin/users", { params }),
  listings: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get("/admin/listings", { params }),
  updateListing: (id: string, data: Record<string, unknown>) =>
    api.patch(`/admin/listings/${id}`, data),
  updateUserRole: (id: string, role: string) =>
    api.patch(`/admin/users/${id}/role`, { role }),
};
