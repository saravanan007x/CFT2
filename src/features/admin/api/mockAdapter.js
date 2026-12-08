import { MOCK_CREDENTIALS, MOCK_DB_EVENT, MOCK_DELAY_MS, MOCK_STORAGE_KEY } from "./config";
import { ApiError } from "./errors";
import { buildSeedDatabase } from "./mockData";

const clone = (value) => JSON.parse(JSON.stringify(value));

const delay = (ms = MOCK_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

const nowIso = () => new Date().toISOString();

const digits = (value) => String(value || "").replace(/\D/g, "");

const normalizePhone = (value) => digits(value).slice(-10);

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function readDb() {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed?.version === 1 && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
      if (!Array.isArray(parsed.events)) {
        parsed.events = [];
        localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    }
  } catch {
    localStorage.removeItem(MOCK_STORAGE_KEY);
  }

  const seeded = buildSeedDatabase();
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(seeded));
  } catch (error) {
    console.warn("Unable to seed the admin demo data.", error);
  }
  return seeded;
}

function writeDb(db) {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(db));
  } catch {
    throw new ApiError("Storage is full. Remove large images and try again.", 507);
  }
  window.dispatchEvent(new CustomEvent(MOCK_DB_EVENT, { detail: { at: nowIso() } }));
}

function paginate(items, page = 1, perPage = 10) {
  const safePerPage = Math.max(1, Number(perPage) || 10);
  const total = items.length;
  const lastPage = Math.max(1, Math.ceil(total / safePerPage));
  const safePage = Math.min(Math.max(1, Number(page) || 1), lastPage);
  const start = (safePage - 1) * safePerPage;

  return {
    items: items.slice(start, start + safePerPage).map(clone),
    meta: {
      currentPage: safePage,
      perPage: safePerPage,
      total,
      lastPage,
    },
  };
}

function getProductOrThrow(db, id) {
  const product = db.products.find((item) => item.id === id);
  if (!product) throw new ApiError("That product could not be found.", 404);
  return product;
}

function validateProduct(db, payload, existing = null) {
  const name = String(payload.name ?? existing?.name ?? "").trim();
  const sku = String(payload.sku ?? existing?.sku ?? "").trim();
  const category = String(payload.category ?? existing?.category ?? "").trim();
  const price = Number(payload.price ?? existing?.price ?? 0);
  const mrp = Number(payload.mrp ?? existing?.mrp ?? 0);
  const stock = Number(payload.stock ?? existing?.stock ?? 0);

  if (!name) throw new ApiError("Product name is required.", 422, { name: "Product name is required." });
  if (!category || !db.categories.some((item) => item.name === category)) {
    throw new ApiError("Choose a valid category.", 422, { category: "Choose a valid category." });
  }
  if (!Number.isFinite(price) || price <= 0) {
    throw new ApiError("Enter a valid selling price.", 422, { price: "Enter a valid price." });
  }
  if (!Number.isFinite(mrp) || mrp < price) {
    throw new ApiError("MRP must be the same as or higher than the selling price.", 422, {
      mrp: "MRP must be at least the selling price.",
    });
  }
  if (!Number.isFinite(stock) || stock < 0) {
    throw new ApiError("Stock cannot be negative.", 422, { stock: "Stock cannot be negative." });
  }
  if (!sku) throw new ApiError("SKU is required.", 422, { sku: "SKU is required." });
  if (
    db.products.some(
      (item) => item.id !== existing?.id && item.sku.toLowerCase() === sku.toLowerCase(),
    )
  ) {
    throw new ApiError("That SKU is already in use.", 422, { sku: "That SKU is already in use." });
  }
}

function productPayload(payload, existing = null) {
  const price = Number(payload.price ?? existing?.price ?? 0);
  const mrp = Number(payload.mrp ?? existing?.mrp ?? price);
  const stock = Math.max(0, Number(payload.stock ?? existing?.stock ?? 0));

  return {
    ...existing,
    ...payload,
    name: String(payload.name ?? existing?.name ?? "").trim(),
    note: String(payload.note ?? existing?.note ?? "").trim(),
    sku: String(payload.sku ?? existing?.sku ?? "").trim(),
    category: String(payload.category ?? existing?.category ?? "").trim(),
    kind: String(payload.kind ?? existing?.kind ?? "heart"),
    badge: String(payload.badge ?? existing?.badge ?? "").trim(),
    image: String(payload.image ?? existing?.image ?? "/images/craftestic/164812.png"),
    description: String(payload.description ?? existing?.description ?? "").trim(),
    shipping: String(payload.shipping ?? existing?.shipping ?? "").trim(),
    price,
    mrp,
    isBestSeller: Boolean(payload.isBestSeller ?? existing?.isBestSeller),
    isNew: Boolean(payload.isNew ?? existing?.isNew),
    stock,
    lowStockThreshold: Math.max(0, Number(payload.lowStockThreshold ?? existing?.lowStockThreshold ?? 5)),
    rating: Number(payload.rating ?? existing?.rating ?? 0),
    reviews: Math.max(0, Number(payload.reviews ?? existing?.reviews ?? 0)),
    highlights: Array.isArray(payload.highlights) ? payload.highlights.filter(Boolean) : existing?.highlights || [],
    details: Array.isArray(payload.details) ? payload.details.filter((item) => item?.label && item?.value) : existing?.details || [],
    active: payload.active !== undefined ? Boolean(payload.active) : existing?.active !== false,
    updatedAt: nowIso(),
  };
}

function deriveCustomers(orders) {
  const grouped = new Map();

  orders.forEach((order) => {
    const phone = normalizePhone(order.phone);
    if (!grouped.has(phone)) {
      grouped.set(phone, {
        id: phone,
        name: order.customerName,
        phone,
        totalOrders: 0,
        totalSpent: 0,
        lastOrderAt: order.createdAt,
        addresses: [],
        orders: [],
      });
    }

    const customer = grouped.get(phone);
    customer.totalOrders += 1;
    if (order.status !== "cancelled") customer.totalSpent += Number(order.total) || 0;
    if (new Date(order.createdAt) > new Date(customer.lastOrderAt)) {
      customer.lastOrderAt = order.createdAt;
      customer.name = order.customerName;
    }

    const address = [order.address, order.city, order.pincode].filter(Boolean).join(", ");
    if (address && !customer.addresses.includes(address)) customer.addresses.push(address);
    customer.orders.push({
      id: order.id,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      itemCount: order.items.reduce((sum, item) => sum + item.qty, 0),
    });
  });

  return [...grouped.values()]
    .map((customer) => ({
      ...customer,
      orders: customer.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    }))
    .sort((a, b) => new Date(b.lastOrderAt) - new Date(a.lastOrderAt));
}

function localDateKey(iso) {
  const date = new Date(iso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function login(email, password) {
  await delay(320);
  if (
    String(email).trim().toLowerCase() !== MOCK_CREDENTIALS.email.toLowerCase() ||
    String(password) !== MOCK_CREDENTIALS.password
  ) {
    throw new ApiError("That email and password do not match.", 401);
  }

  return {
    token: `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    user: {
      id: "admin-1",
      name: "Craftestic Creator Admin",
      email: MOCK_CREDENTIALS.email,
      role: "Store owner",
    },
  };
}

export async function getDashboard() {
  await delay();
  const db = readDb();
  const validOrders = db.orders.filter((order) => order.status !== "cancelled");
  const customers = deriveCustomers(db.orders);
  const totalRevenue = validOrders.reduce((sum, order) => sum + order.total, 0);
  const statusCounts = db.orders.reduce((counts, order) => {
    counts[order.status] = (counts[order.status] || 0) + 1;
    return counts;
  }, {});

  const salesByDay = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return {
      key: localDateKey(date.toISOString()),
      date: date.toISOString(),
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      revenue: 0,
      orders: 0,
    };
  });
  const salesLookup = new Map(salesByDay.map((day) => [day.key, day]));

  validOrders.forEach((order) => {
    const day = salesLookup.get(localDateKey(order.createdAt));
    if (!day) return;
    day.revenue += order.total;
    day.orders += 1;
  });

  const productSales = new Map();
  validOrders.forEach((order) => {
    order.items.forEach((item) => {
      const current = productSales.get(item.productId) || {
        productId: item.productId,
        name: item.name,
        image: item.image,
        qty: 0,
        revenue: 0,
      };
      current.qty += item.qty;
      current.revenue += item.price * item.qty;
      productSales.set(item.productId, current);
    });
  });

  const lowStockProducts = db.products
    .filter((product) => product.active && product.stock <= product.lowStockThreshold)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6);

  return {
    stats: {
      revenue: totalRevenue,
      orders: db.orders.length,
      newOrders: statusCounts.new || 0,
      customers: customers.length,
      lowStock: db.products.filter((product) => product.active && product.stock > 0 && product.stock <= product.lowStockThreshold).length,
      outOfStock: db.products.filter((product) => product.active && product.stock <= 0).length,
      averageOrderValue: validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0,
      deliveredOrders: statusCounts.delivered || 0,
    },
    statusCounts,
    salesByDay,
    recentOrders: [...db.orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6)
      .map(clone),
    lowStockProducts: lowStockProducts.map(clone),
    topProducts: [...productSales.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
  };
}

export async function listProducts(params = {}) {
  await delay();
  const db = readDb();
  const search = String(params.search || "").trim().toLowerCase();
  const category = String(params.category || "").trim();
  const status = String(params.status || "").trim();
  const stock = String(params.stock || "").trim();

  let items = [...db.products];
  if (search) {
    items = items.filter((product) =>
      `${product.name} ${product.sku} ${product.category} ${product.badge}`.toLowerCase().includes(search),
    );
  }
  if (category) items = items.filter((product) => product.category === category);
  if (status === "active") items = items.filter((product) => product.active);
  if (status === "inactive") items = items.filter((product) => !product.active);
  if (stock === "out") items = items.filter((product) => product.stock <= 0);
  if (stock === "low") {
    items = items.filter((product) => product.stock > 0 && product.stock <= product.lowStockThreshold);
  }
  if (stock === "in") items = items.filter((product) => product.stock > 0);

  const sort = params.sort || "newest";
  items.sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "stock-low") return a.stock - b.stock;
    if (sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return paginate(items, params.page, params.perPage);
}

export async function getProduct(id) {
  await delay();
  return clone(getProductOrThrow(readDb(), id));
}

export async function createProduct(payload) {
  await delay();
  const db = readDb();
  validateProduct(db, payload);

  const baseId = slugify(payload.name) || `product-${Date.now()}`;
  let id = baseId;
  let suffix = 2;
  while (db.products.some((product) => product.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  const product = productPayload(payload, {
    id,
    rating: payload.rating || 0,
    reviews: payload.reviews || 0,
    highlights: [],
    details: [],
    createdAt: nowIso(),
  });
  db.products.unshift(product);
  writeDb(db);
  return clone(product);
}

export async function updateProduct(id, payload) {
  await delay();
  const db = readDb();
  const existing = getProductOrThrow(db, id);
  validateProduct(db, payload, existing);
  const index = db.products.findIndex((product) => product.id === id);
  const product = productPayload(payload, existing);
  db.products[index] = product;
  writeDb(db);
  return clone(product);
}

export async function deleteProduct(id) {
  await delay();
  const db = readDb();
  getProductOrThrow(db, id);
  db.products = db.products.filter((product) => product.id !== id);
  writeDb(db);
  return { id };
}

export async function updateProductStock(id, stock) {
  await delay();
  const db = readDb();
  const product = getProductOrThrow(db, id);
  const nextStock = Math.max(0, Number(stock) || 0);
  product.stock = nextStock;
  product.updatedAt = nowIso();
  writeDb(db);
  return clone(product);
}

export async function listOrders(params = {}) {
  await delay();
  const db = readDb();
  const search = String(params.search || "").trim().toLowerCase();
  const status = String(params.status || "").trim();

  let orders = [...db.orders];
  if (search) {
    orders = orders.filter((order) =>
      `${order.id} ${order.customerName} ${order.phone}`.toLowerCase().includes(search),
    );
  }
  if (status) orders = orders.filter((order) => order.status === status);
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return paginate(orders, params.page, params.perPage);
}

export async function getOrder(id) {
  await delay();
  const order = readDb().orders.find((item) => item.id === id);
  if (!order) throw new ApiError("That order could not be found.", 404);
  return clone(order);
}

export async function updateOrderStatus(id, status, note = "") {
  await delay();
  const db = readDb();
  const order = db.orders.find((item) => item.id === id);
  if (!order) throw new ApiError("That order could not be found.", 404);
  if (!["new", "confirmed", "packed", "shipped", "delivered", "cancelled"].includes(status)) {
    throw new ApiError("Choose a valid order status.", 422);
  }
  if (order.status !== status) {
    order.status = status;
    order.updatedAt = nowIso();
    order.timeline.push({
      status,
      note: note || `Status updated to ${status}`,
      at: nowIso(),
    });
    writeDb(db);
  }
  return clone(order);
}

export async function updateOrderNotes(id, internalNotes) {
  await delay();
  const db = readDb();
  const order = db.orders.find((item) => item.id === id);
  if (!order) throw new ApiError("That order could not be found.", 404);
  order.internalNotes = String(internalNotes || "");
  order.updatedAt = nowIso();
  writeDb(db);
  return clone(order);
}

export async function listCustomers(params = {}) {
  await delay();
  const search = String(params.search || "").trim().toLowerCase();
  const customers = deriveCustomers(readDb().orders);
  const filtered = search
    ? customers.filter((customer) =>
        `${customer.name} ${customer.phone}`.toLowerCase().includes(search),
      )
    : customers;
  return paginate(filtered, params.page, params.perPage);
}

export async function getCustomer(id) {
  await delay();
  const customer = deriveCustomers(readDb().orders).find(
    (item) => item.id === id || item.phone === normalizePhone(id),
  );
  if (!customer) throw new ApiError("That customer could not be found.", 404);
  return clone(customer);
}

export async function listCategories() {
  await delay();
  const db = readDb();
  return db.categories
    .map((category) => ({
      ...category,
      productCount: db.products.filter((product) => product.category === category.name).length,
    }))
    .sort((a, b) => a.order - b.order);
}

export async function createCategory(payload) {
  await delay();
  const db = readDb();
  const name = String(payload.name || "").trim();
  if (!name) throw new ApiError("Category name is required.", 422, { name: "Category name is required." });
  if (db.categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
    throw new ApiError("That category already exists.", 422, { name: "That category already exists." });
  }

  const category = {
    id: slugify(name) || `category-${Date.now()}`,
    name,
    order: Math.max(0, ...db.categories.map((item) => item.order)) + 1,
  };
  db.categories.push(category);
  writeDb(db);
  return { ...category, productCount: 0 };
}

export async function updateCategory(id, payload) {
  await delay();
  const db = readDb();
  const category = db.categories.find((item) => item.id === id);
  if (!category) throw new ApiError("That category could not be found.", 404);

  const name = String(payload.name ?? category.name).trim();
  if (!name) throw new ApiError("Category name is required.", 422, { name: "Category name is required." });
  if (
    db.categories.some(
      (item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    throw new ApiError("That category already exists.", 422, { name: "That category already exists." });
  }

  if (name !== category.name) {
    db.products = db.products.map((product) =>
      product.category === category.name ? { ...product, category: name, updatedAt: nowIso() } : product,
    );
  }
  category.name = name;
  if (payload.order !== undefined) category.order = Number(payload.order) || category.order;
  writeDb(db);
  return {
    ...category,
    productCount: db.products.filter((product) => product.category === category.name).length,
  };
}

export async function deleteCategory(id) {
  await delay();
  const db = readDb();
  const category = db.categories.find((item) => item.id === id);
  if (!category) throw new ApiError("That category could not be found.", 404);
  const count = db.products.filter((product) => product.category === category.name).length;
  if (count > 0) {
    throw new ApiError("Move or delete the products in this category first.", 409);
  }
  db.categories = db.categories.filter((item) => item.id !== id);
  db.categories.sort((a, b) => a.order - b.order).forEach((item, index) => {
    item.order = index + 1;
  });
  writeDb(db);
  return { id };
}

export async function getSettings() {
  await delay();
  return clone(readDb().settings);
}

export async function updateSettings(payload) {
  await delay();
  const db = readDb();
  db.settings = {
    ...db.settings,
    ...payload,
    storeName: String(payload.storeName ?? db.settings.storeName).trim(),
    freeShippingThreshold: Math.max(0, Number(payload.freeShippingThreshold ?? db.settings.freeShippingThreshold)),
    shippingFee: Math.max(0, Number(payload.shippingFee ?? db.settings.shippingFee)),
  };
  writeDb(db);
  return clone(db.settings);
}

export async function getStorefrontProducts() {
  const db = readDb();
  return clone(db.products.filter((product) => product.active));
}

function eventIsLive(event, now = Date.now()) {
  if (!event.live) return false;
  const start = event.startsAt ? new Date(event.startsAt).getTime() : -Infinity;
  const end = event.endsAt ? new Date(event.endsAt).getTime() : Infinity;
  return now >= start && now <= end;
}

function ensureNoPublishedEventOverlap(events, candidate, excludeId = "") {
  if (!candidate.live) return;
  const start = candidate.startsAt ? new Date(candidate.startsAt).getTime() : -Infinity;
  const end = candidate.endsAt ? new Date(candidate.endsAt).getTime() : Infinity;
  const overlaps = events.some((event) => {
    if (event.id === excludeId || !event.live) return false;
    const otherStart = event.startsAt ? new Date(event.startsAt).getTime() : -Infinity;
    const otherEnd = event.endsAt ? new Date(event.endsAt).getTime() : Infinity;
    return start <= otherEnd && otherStart <= end;
  });
  if (overlaps) throw new ApiError("Another published event overlaps these dates. Adjust its schedule first.", 409);
}

function eventWithProducts(db, event) {
  return {
    ...event,
    products: event.products
      .map((offer) => {
        const product = db.products.find((item) => item.id === offer.productId && item.active);
        return product
          ? { ...clone(product), regularPrice: product.price, offerPrice: offer.offerPrice }
          : null;
      })
      .filter(Boolean),
  };
}

export async function listEvents() {
  await delay();
  return clone(readDb().events.sort((a, b) => (a.title || "").localeCompare(b.title || "")));
}

export async function createEvent(payload) {
  await delay();
  const db = readDb();
  const title = String(payload.title || "").trim();
  const poster = String(payload.poster || "").trim();
  const offers = Array.isArray(payload.products) ? payload.products : [];
  if (!title) throw new ApiError("Add an event name.", 422);
  if (!poster) throw new ApiError("Add a poster image path or URL.", 422);
  if (!offers.length) throw new ApiError("Add at least one product offer.", 422);
  if (payload.startsAt && payload.endsAt && new Date(payload.endsAt) <= new Date(payload.startsAt)) {
    throw new ApiError("The end date must be after the start date.", 422);
  }
  ensureNoPublishedEventOverlap(db.events, payload);
  offers.forEach((offer) => {
    const product = db.products.find((item) => item.id === offer.productId && item.active);
    const price = Number(offer.offerPrice);
    if (!product || !Number.isFinite(price) || price <= 0 || price >= product.price) {
      throw new ApiError("Each offer needs an active product and a sale price below its regular price.", 422);
    }
  });
  const baseSlug = slugify(payload.slug || title) || `event-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 2;
  while (db.events.some((event) => event.slug === slug)) slug = `${baseSlug}-${suffix++}`;
  const event = {
    id: `event-${Date.now()}`,
    title,
    slug,
    eyebrow: String(payload.eyebrow || "").trim(),
    description: String(payload.description || "").trim(),
    poster,
    startsAt: payload.startsAt || "",
    endsAt: payload.endsAt || "",
    live: Boolean(payload.live),
    products: offers.map((offer) => ({ productId: offer.productId, offerPrice: Number(offer.offerPrice) })),
    updatedAt: nowIso(),
  };
  db.events.unshift(event);
  writeDb(db);
  return clone(event);
}

export async function updateEvent(id, payload) {
  await delay();
  const db = readDb();
  const index = db.events.findIndex((item) => item.id === id);
  if (index < 0) throw new ApiError("That event could not be found.", 404);
  const existing = db.events[index];
  const merged = { ...existing, ...payload };
  const title = String(merged.title || "").trim();
  const poster = String(merged.poster || "").trim();
  const offers = Array.isArray(merged.products) ? merged.products : [];
  if (!title) throw new ApiError("Add an event name.", 422);
  if (!poster) throw new ApiError("Add a poster image path or URL.", 422);
  if (!offers.length) throw new ApiError("Add at least one product offer.", 422);
  if (merged.startsAt && merged.endsAt && new Date(merged.endsAt) <= new Date(merged.startsAt)) {
    throw new ApiError("The end date must be after the start date.", 422);
  }
  ensureNoPublishedEventOverlap(db.events, merged, id);
  offers.forEach((offer) => {
    const product = db.products.find((item) => item.id === offer.productId && item.active);
    const price = Number(offer.offerPrice);
    if (!product || !Number.isFinite(price) || price <= 0 || price >= product.price) {
      throw new ApiError("Each offer needs an active product and a sale price below its regular price.", 422);
    }
  });
  const baseSlug = slugify(merged.slug || title) || `event-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 2;
  while (db.events.some((event) => event.id !== id && event.slug === slug)) slug = `${baseSlug}-${suffix++}`;
  const event = {
    ...existing,
    ...merged,
    title,
    slug,
    poster,
    live: Boolean(merged.live),
    products: offers.map((offer) => ({ productId: offer.productId, offerPrice: Number(offer.offerPrice) })),
    updatedAt: nowIso(),
  };
  db.events[index] = event;
  writeDb(db);
  return clone(event);
}

export async function deleteEvent(id) {
  await delay();
  const db = readDb();
  if (!db.events.some((item) => item.id === id)) throw new ApiError("That event could not be found.", 404);
  db.events = db.events.filter((item) => item.id !== id);
  writeDb(db);
  return { id };
}

export async function getStorefrontEvents() {
  const db = readDb();
  return clone(db.events.filter((event) => eventIsLive(event)).map((event) => eventWithProducts(db, event)));
}

export async function getStorefrontEvent(slug) {
  const db = readDb();
  const event = db.events.find((item) => item.slug === slug && eventIsLive(item));
  return event ? clone(eventWithProducts(db, event)) : null;
}
