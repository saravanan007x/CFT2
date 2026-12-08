export const fallbackCats = [
  "Chocolate Bouquets", "Gift Boxes and Hampers", "Flower Bouquets",
  "Photo Frames and Scrapbook Collages", "Custom Phone Cases",
  "Pipe Cleaner Keychains and Flowers", "Wedding and Event Keepsakes",
];
export const cats = fallbackCats;
export const kinds = [
  "heart", "bottle", "journal", "clip", "stickers", "tote", "pens", "bunny", "gift",
];
export const button =
  "inline-flex min-h-11 items-center justify-center gap-3 rounded-full border border-ink bg-[#F4A6B8] px-6 py-3 text-sm font-bold text-ink shadow-[3px_3px_0_#C9A24B] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-[#E57F9A] hover:shadow-none focus-visible:ring-2 focus-visible:ring-[#E57F9A] focus-visible:ring-offset-4";
export const outline =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-red px-5 py-2 text-sm font-semibold text-ink transition hover:bg-butter focus-visible:ring-2 focus-visible:ring-red";
export const wrap = "mx-auto max-w-[1360px] px-5 md:px-10 lg:px-16";
export const wa = (text, number) => { const phone = String(import.meta.env.VITE_WHATSAPP_NUMBER || number || "").replace(/\D/g, ""); return phone ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}` : ""; };
