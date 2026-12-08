import { kinds } from "@/shared/utils/site";

export const KIND_OPTIONS = [...kinds, "bow"];

export const emptyProduct = {
  name: "",
  sku: "",
  category: "",
  kind: "heart",
  price: "",
  mrp: "",
  stock: "",
  lowStockThreshold: 5,
  badge: "",
  image: "/images/craftestic/164812.png",
  note: "",
  description: "",
  shipping: "ships in 1–2 working days from your studio",
  highlightsText: "",
  detailsText: "",
  customizationOptionsText: "[]",
  rating: 0,
  reviews: 0,
  active: true,
  isBestSeller: false,
  isNew: false,
  isBestSeller: false,
  isNew: false,
};

export function productToForm(product) {
  if (!product) return { ...emptyProduct };
  return {
    name: product.name || "",
    sku: product.sku || "",
    category: product.category || "",
    kind: product.kind || "heart",
    price: product.price ?? "",
    mrp: product.mrp ?? "",
    stock: product.stock ?? "",
    lowStockThreshold: product.lowStockThreshold ?? 5,
    badge: product.badge || "",
    image: product.image || "/images/craftestic/164812.png",
    note: product.note || "",
    description: product.description || "",
    shipping: product.shipping || "",
    highlightsText: (product.highlights || []).join("\n"),
    detailsText: (product.details || [])
      .map((detail) => `${detail.label} | ${detail.value}`)
      .join("\n"),
    customizationOptionsText: JSON.stringify(product.customizationOptions || [], null, 2),
    rating: product.rating ?? 0,
    reviews: product.reviews ?? 0,
    active: product.active !== false,
    isBestSeller: Boolean(product.isBestSeller),
    isNew: Boolean(product.isNew),
    isBestSeller: Boolean(product.isBestSeller),
    isNew: Boolean(product.isNew),
  };
}

export function formToProductPayload(form) {
  let customizationOptions = [];
  try { customizationOptions = JSON.parse(form.customizationOptionsText || "[]"); } catch { customizationOptions = []; }
  const details = form.detailsText
    .split("\n")
    .map((line) => line.split("|"))
    .map(([label, ...rest]) => ({ label: (label || "").trim(), value: rest.join("|").trim() }))
    .filter((detail) => detail.label && detail.value);

  return {
    name: form.name,
    sku: form.sku,
    category: form.category,
    kind: form.kind,
    price: Number(form.price) || 0,
    mrp: Number(form.mrp) || Number(form.price) || 0,
    stock: Math.max(0, Number(form.stock) || 0),
    lowStockThreshold: Math.max(0, Number(form.lowStockThreshold) || 0),
    badge: form.badge,
    image: form.image,
    note: form.note,
    description: form.description,
    shipping: form.shipping,
    highlights: form.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    details,
    customizationOptions,
    rating: Number(form.rating) || 0,
    reviews: Number(form.reviews) || 0,
    active: Boolean(form.active),
    isBestSeller: Boolean(form.isBestSeller),
    isNew: Boolean(form.isNew),
    isBestSeller: Boolean(form.isBestSeller),
    isNew: Boolean(form.isNew),
  };
}
