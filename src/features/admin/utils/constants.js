export const ORDER_STATUSES = [
  {
    value: "new",
    label: "new",
    pill: "border-[#e8c56b] bg-butter text-[#6b4200]",
    dot: "bg-[#d99b00]",
    soft: "bg-butter",
  },
  {
    value: "confirmed",
    label: "confirmed",
    pill: "border-[#e7b6c3] bg-pink text-[#8b1e3f]",
    dot: "bg-[#d1507b]",
    soft: "bg-pink",
  },
  {
    value: "packed",
    label: "packed",
    pill: "border-ink/20 bg-cream text-ink",
    dot: "bg-[#caa64a]",
    soft: "bg-cream",
  },
  {
    value: "shipped",
    label: "shipped",
    pill: "border-ink/20 bg-ivory text-ink",
    dot: "bg-red",
    soft: "bg-ivory",
  },
  {
    value: "delivered",
    label: "delivered",
    pill: "border-deep bg-red text-white",
    dot: "bg-yellow",
    soft: "bg-red/10",
  },
  {
    value: "cancelled",
    label: "cancelled",
    pill: "border-ink bg-ink text-ivory",
    dot: "bg-white/50",
    soft: "bg-ink/5",
  },
];

export const STATUS_MAP = Object.fromEntries(ORDER_STATUSES.map((status) => [status.value, status]));

export const STATUS_FLOW = ["new", "confirmed", "packed", "shipped", "delivered"];

export const STOCK_FILTERS = [
  { value: "", label: "all stock" },
  { value: "in", label: "in stock" },
  { value: "low", label: "low stock" },
  { value: "out", label: "out of stock" },
];

export const PRODUCT_STATUS_FILTERS = [
  { value: "", label: "all status" },
  { value: "active", label: "active" },
  { value: "inactive", label: "hidden" },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "newest first" },
  { value: "oldest", label: "oldest first" },
  { value: "name", label: "name a–z" },
  { value: "price-low", label: "price: low to high" },
  { value: "price-high", label: "price: high to low" },
  { value: "stock-low", label: "stock: low to high" },
];

export const NAV_ITEMS = [
  { to: "/admin", label: "dashboard", icon: "grid", end: true },
  { to: "/admin/products", label: "products", icon: "box" },
  { to: "/admin/orders", label: "orders", icon: "bag" },
  { to: "/admin/events", label: "events & offers", icon: "tag" },
  { to: "/admin/customers", label: "customers", icon: "users" },
  { to: "/admin/categories", label: "categories", icon: "tag" },
  { to: "/admin/inventory", label: "inventory", icon: "layers" },
  { to: "/admin/settings", label: "settings", icon: "settings" },
];

export const statusLabel = (value) => STATUS_MAP[value]?.label || value || "—";
