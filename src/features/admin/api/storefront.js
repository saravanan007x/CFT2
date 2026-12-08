import { createSeedProducts } from "./mockData";
import { MOCK_DB_EVENT, MOCK_STORAGE_KEY } from "./config";
import { adminApi } from "./adminApi";

const fallbackProducts = createSeedProducts();
let cache = null;
let inFlight = null;
const listeners = new Set();
let cacheAt = 0;
let settingsCache = null;
let categoriesCache = null;
export async function getStorefrontSettings() { if (!settingsCache) settingsCache = await adminApi.storefront.settings().catch(() => ({})); return settingsCache; }
export async function getStorefrontCategories() { if (!categoriesCache) categoriesCache = await adminApi.storefront.categories().catch(() => []); return categoriesCache; }

export function getStorefrontSnapshot() {
  return cache || fallbackProducts;
}

function notify() {
  listeners.forEach((listener) => listener(getStorefrontSnapshot()));
}

export function subscribeStorefrontProducts(listener) {
  listeners.add(listener);
  const reload = () => {
    fetchStorefrontProducts().catch(() => notify());
  };
  window.addEventListener(MOCK_DB_EVENT, reload);
  const onStorage = (event) => { if (event.key === MOCK_STORAGE_KEY) { settingsCache = null; categoriesCache = null; reload(); } };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener(MOCK_DB_EVENT, reload);
    window.removeEventListener("storage", onStorage);
  };
}

export function fetchStorefrontProducts() {
  if (inFlight) return inFlight;
  if (cache && Date.now() - cacheAt < 60000) return Promise.resolve(cache);

  inFlight = adminApi.storefront
    .list()
    .then((products) => {
      cache = products;
      cacheAt = Date.now();
      notify();
      return products;
    })
    .catch(() => {
      if (!cache) cache = fallbackProducts;
      notify();
      return getStorefrontSnapshot();
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}
