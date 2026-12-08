import { ProductCard } from "./ProductCard";

export function ProductGrid({ items, five = false, offerPrices, eventSlug }) {
  return (
    <div
      className={`grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 ${five ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}
    >
      {items.map((p) => (
        <ProductCard p={p} key={p.id} offerPrice={offerPrices?.[p.id]} eventSlug={eventSlug} />
      ))}
    </div>
  );
}
