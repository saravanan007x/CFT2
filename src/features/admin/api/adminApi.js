import axiosInstance from "@/shared/api/axiosInstance";
import { USE_MOCK } from "./config";
import { toApiError } from "./errors";
import * as mock from "./mockAdapter";

function itemFrom(response) {
  const payload = response.data;
  return payload?.data ?? payload;
}

function listFrom(response, perPage = 10) {
  const payload = response.data;
  if (Array.isArray(payload)) {
    return {
      items: payload,
      meta: { currentPage: 1, perPage: payload.length, total: payload.length, lastPage: 1 },
    };
  }

  const items = payload?.items || payload?.data || [];
  const meta = payload?.meta || payload || {};
  const total = Number(meta.total ?? items.length);
  const safePerPage = Number(meta.per_page ?? meta.perPage ?? perPage);
  return {
    items,
    meta: {
      currentPage: Number(meta.current_page ?? meta.currentPage ?? 1),
      perPage: safePerPage,
      total,
      lastPage: Number(meta.last_page ?? meta.lastPage ?? Math.max(1, Math.ceil(total / safePerPage))),
    },
  };
}

function categoriesFrom(response) {
  const payload = response.data;
  if (Array.isArray(payload)) return payload;
  return payload?.data || payload?.items || [];
}

function request(promise, mapper) {
  return promise.then(mapper).catch((error) => {
    throw toApiError(error);
  });
}

export const adminApi = {
  auth: {
    login(email, password) {
      if (USE_MOCK) return mock.login(email, password);
      return request(
        axiosInstance.post("/admin/login", { email, password }),
        (response) => {
          const data = response.data?.data ?? response.data;
          return {
            token: data.token || data.access_token,
            user: data.user || data.admin,
          };
        },
      );
    },
  },

  dashboard: {
    get() {
      if (USE_MOCK) return mock.getDashboard();
      return request(axiosInstance.get("/admin/dashboard"), itemFrom);
    },
  },

  products: {
    list(params) {
      if (USE_MOCK) return mock.listProducts(params);
      return request(
        axiosInstance.get("/admin/products", { params }),
        (response) => listFrom(response, params?.perPage),
      );
    },
    get(id) {
      if (USE_MOCK) return mock.getProduct(id);
      return request(axiosInstance.get(`/admin/products/${id}`), itemFrom);
    },
    create(payload) {
      if (USE_MOCK) return mock.createProduct(payload);
      return request(axiosInstance.post("/admin/products", payload), itemFrom);
    },
    update(id, payload) {
      if (USE_MOCK) return mock.updateProduct(id, payload);
      return request(axiosInstance.put(`/admin/products/${id}`, payload), itemFrom);
    },
    remove(id) {
      if (USE_MOCK) return mock.deleteProduct(id);
      return request(axiosInstance.delete(`/admin/products/${id}`), itemFrom);
    },
    updateStock(id, stock) {
      if (USE_MOCK) return mock.updateProductStock(id, stock);
      return request(axiosInstance.patch(`/admin/products/${id}/stock`, { stock }), itemFrom);
    },
  },

  orders: {
    list(params) {
      if (USE_MOCK) return mock.listOrders(params);
      return request(
        axiosInstance.get("/admin/orders", { params }),
        (response) => listFrom(response, params?.perPage),
      );
    },
    get(id) {
      if (USE_MOCK) return mock.getOrder(id);
      return request(axiosInstance.get(`/admin/orders/${id}`), itemFrom);
    },
    updateStatus(id, status, note) {
      if (USE_MOCK) return mock.updateOrderStatus(id, status, note);
      return request(axiosInstance.patch(`/admin/orders/${id}/status`, { status, note }), itemFrom);
    },
    updateNotes(id, internalNotes) {
      if (USE_MOCK) return mock.updateOrderNotes(id, internalNotes);
      return request(axiosInstance.patch(`/admin/orders/${id}/notes`, { internalNotes }), itemFrom);
    },
  },

  customers: {
    list(params) {
      if (USE_MOCK) return mock.listCustomers(params);
      return request(
        axiosInstance.get("/admin/customers", { params }),
        (response) => listFrom(response, params?.perPage),
      );
    },
    get(id) {
      if (USE_MOCK) return mock.getCustomer(id);
      return request(axiosInstance.get(`/admin/customers/${id}`), itemFrom);
    },
  },

  categories: {
    list() {
      if (USE_MOCK) return mock.listCategories();
      return request(axiosInstance.get("/admin/categories"), categoriesFrom);
    },
    create(payload) {
      if (USE_MOCK) return mock.createCategory(payload);
      return request(axiosInstance.post("/admin/categories", payload), itemFrom);
    },
    update(id, payload) {
      if (USE_MOCK) return mock.updateCategory(id, payload);
      return request(axiosInstance.put(`/admin/categories/${id}`, payload), itemFrom);
    },
    remove(id) {
      if (USE_MOCK) return mock.deleteCategory(id);
      return request(axiosInstance.delete(`/admin/categories/${id}`), itemFrom);
    },
  },

  events: {
    list() {
      if (USE_MOCK) return mock.listEvents();
      return request(axiosInstance.get("/admin/events"), categoriesFrom);
    },
    create(payload) {
      if (USE_MOCK) return mock.createEvent(payload);
      return request(axiosInstance.post("/admin/events", payload), itemFrom);
    },
    update(id, payload) {
      if (USE_MOCK) return mock.updateEvent(id, payload);
      return request(axiosInstance.put(`/admin/events/${id}`, payload), itemFrom);
    },
    remove(id) {
      if (USE_MOCK) return mock.deleteEvent(id);
      return request(axiosInstance.delete(`/admin/events/${id}`), itemFrom);
    },
  },

  settings: {
    get() {
      if (USE_MOCK) return mock.getSettings();
      return request(axiosInstance.get("/admin/settings"), itemFrom);
    },
    update(payload) {
      if (USE_MOCK) return mock.updateSettings(payload);
      return request(axiosInstance.put("/admin/settings", payload), itemFrom);
    },
  },

  storefront: {
    settings() { return USE_MOCK ? mock.getSettings() : request(axiosInstance.get("/settings"), itemFrom); },
    categories() { return USE_MOCK ? mock.listCategories() : request(axiosInstance.get("/categories"), categoriesFrom); },
    list() {
      if (USE_MOCK) return mock.getStorefrontProducts();
      return request(axiosInstance.get("/products"), (response) => {
        const payload = response.data;
        if (Array.isArray(payload)) return payload;
        return payload?.data || payload?.items || [];
      });
    },
    events() {
      if (USE_MOCK) return mock.getStorefrontEvents();
      return request(axiosInstance.get("/events"), categoriesFrom);
    },
    event(slug) {
      if (USE_MOCK) return mock.getStorefrontEvent(slug);
      return request(axiosInstance.get(`/events/${slug}`), itemFrom);
    },
  },
};
