export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? (import.meta.env.PROD ? "false" : "true")).toLowerCase() !== "false";

export const MOCK_STORAGE_KEY = "craftestic-creator-admin-db-v1";
export const MOCK_DB_EVENT = "craftestic-creator:mock-db-changed";
export const MOCK_AUTH_EVENT = "craftestic-creator:unauthorized";
export const MOCK_DELAY_MS = 180;

export const MOCK_CREDENTIALS = {
  email: import.meta.env.VITE_ADMIN_EMAIL || (import.meta.env.DEV ? "admin@craftestic.demo" : ""),
  password: import.meta.env.VITE_ADMIN_PASSWORD || (import.meta.env.DEV ? "craftesticcreator123" : ""),
};
