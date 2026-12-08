import catalog from "@/features/products/data/products.json";

const stockByProduct = Object.fromEntries(catalog.map((product) => [product.id, Number.isFinite(Number(product.stock)) ? Number(product.stock) : 10]));

const now = new Date();

const daysAgo = (days, hour = 11) => {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hour, 15, 0, 0);
  return date.toISOString();
};

const hoursAgo = (hours) => new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();

const addHours = (iso, hours) => new Date(new Date(iso).getTime() + hours * 60 * 60 * 1000).toISOString();

export function createSeedProducts() {
  return catalog.map((product, index) => ({
    ...product,
    stock: stockByProduct[product.id],
    lowStockThreshold: 5,
    active: true,
    createdAt: daysAgo(90 - index * 3),
    updatedAt: daysAgo(index % 4, 15),
  }));
}

const seedProducts = createSeedProducts();

const findProduct = (id) => seedProducts.find((product) => product.id === id);

// Fictional records give the local demo dashboard something useful to show.
const orderSpecs = [
  { customerName: "Aarohi Mehta", phone: "9876501201", address: "12 Lake View Road", city: "Chennai", pincode: "600028", status: "new", source: "website", hoursAgo: 2, items: [["kinder-bouquet", 1]] },
  { customerName: "Ishaan Rao", phone: "9876501202", address: "8 Palm Street", city: "Bengaluru", pincode: "560001", status: "confirmed", source: "instagram", hoursAgo: 8, items: [["kitkat-bouquet", 1], ["flower-keychain", 1]] },
  { customerName: "Diya Nair", phone: "9876501203", address: "24 Rose Garden Lane", city: "Kochi", pincode: "682011", status: "packed", source: "website", hoursAgo: 29, items: [["new-year-box", 1]] },
  { customerName: "Kabir Shah", phone: "9876501204", address: "5 Market Road", city: "Mumbai", pincode: "400001", status: "shipped", source: "whatsapp", hoursAgo: 53, items: [["royal-blue-roses", 1], ["flower-charm", 1]] },
  { customerName: "Mira Iyer", phone: "9876501205", address: "16 Temple Street", city: "Coimbatore", pincode: "641001", status: "delivered", source: "website", hoursAgo: 97, items: [["memory-frame", 1]] },
  { customerName: "Rohan Das", phone: "9876501206", address: "31 Park Avenue", city: "Hyderabad", pincode: "500001", status: "delivered", source: "instagram", hoursAgo: 145, items: [["holiday-hamper", 1]] },
  { customerName: "Anya Kapoor", phone: "9876501207", address: "9 Garden Enclave", city: "Pune", pincode: "411001", status: "cancelled", source: "website", hoursAgo: 169, items: [["mixed-blooms", 1]] },
];

const statusNotes = {
  new: "Order received",
  confirmed: "Order confirmed",
  packed: "Packed with happy hands",
  shipped: "Handed to the delivery partner",
  delivered: "Delivered",
  cancelled: "Order cancelled",
};

const statusFlow = ["new", "confirmed", "packed", "shipped", "delivered"];
const statusOffset = { new: 0, confirmed: 4, packed: 10, shipped: 24, delivered: 48, cancelled: 6 };

function buildTimeline(status, createdAt) {
  if (status === "cancelled") {
    return [
      { status: "new", note: statusNotes.new, at: createdAt },
      { status: "cancelled", note: statusNotes.cancelled, at: addHours(createdAt, statusOffset.cancelled) },
    ];
  }

  const last = statusFlow.indexOf(status);
  return statusFlow.slice(0, last + 1).map((entry) => ({
    status: entry,
    note: statusNotes[entry],
    at: addHours(createdAt, statusOffset[entry]),
  }));
}

const seedSettings = {
  storeName: "Craftestic Creator",
  tagline: "Creating Handmade Gifts With Love",
  whatsappNumber: "",
  email: "",
  instagram: "@craftestic_creator",
  city: "",
  shippingText: "Made to order; please allow 3â€“5 days",
  announcement: "free shipping on orders above â‚¹999 âœ¿",
  freeShippingThreshold: 999,
  shippingFee: 49,
  orderPrefix: "CC",
};

export function buildSeedDatabase() {
  const orders = orderSpecs.map((spec, index) => {
    const createdAt = hoursAgo(spec.hoursAgo);
    const items = spec.items
      .map(([id, qty]) => {
        const product = findProduct(id);
        return product
          ? { productId: product.id, name: product.name, price: product.price, qty, image: product.image }
          : null;
      })
      .filter(Boolean);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal >= seedSettings.freeShippingThreshold ? 0 : seedSettings.shippingFee;

    return {
      id: `${seedSettings.orderPrefix}-${1041 + index}`,
      customerName: spec.customerName,
      phone: spec.phone,
      address: spec.address,
      city: spec.city,
      pincode: spec.pincode,
      notes: spec.notes || "",
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
      status: spec.status,
      source: spec.source,
      timeline: buildTimeline(spec.status, createdAt),
      internalNotes: spec.internalNotes || "",
      createdAt,
      updatedAt: createdAt,
    };
  });

  return {
    version: 1,
    seededAt: new Date().toISOString(),
    products: createSeedProducts(),
    events: [],
    orders,
    categories: [
      { id: "chocolate-bouquets", name: "Chocolate Bouquets", order: 1 },
      { id: "gift-boxes-and-hampers", name: "Gift Boxes and Hampers", order: 2 },
      { id: "flower-bouquets", name: "Flower Bouquets", order: 3 },
      { id: "photo-frames-and-scrapbook-collages", name: "Photo Frames and Scrapbook Collages", order: 4 },
      { id: "custom-phone-cases", name: "Custom Phone Cases", order: 5 },
      { id: "pipe-cleaner-keychains-and-flowers", name: "Pipe Cleaner Keychains and Flowers", order: 6 },
      { id: "wedding-and-event-keepsakes", name: "Wedding and Event Keepsakes", order: 7 },
    ],
    settings: { ...seedSettings },
  };
}
