import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/features/cart/useCart";
import { formatCurrency } from "@/features/admin/utils/format";
import { Icon, Photo } from "@/shared/components/art/Art";

export function ProductCard({ p, offerPrice, eventSlug }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = Number(p.stock) <= 0;
  const salePrice = Number(offerPrice) > 0 ? Number(offerPrice) : null;
  const productLink = eventSlug ? `/product/${p.id}?event=${eventSlug}` : `/product/${p.id}`;
  return (
    <article className="group min-w-0">
      <div className="relative aspect-[1/1.02] overflow-hidden rounded-2xl bg-cream">
        <Link
          to={productLink}
          aria-label={`View ${p.name}`}
          className="block h-full p-5 transition duration-300 group-hover:-rotate-3 group-hover:scale-105"
        >
          <Photo src={p.image} alt={p.name} className="h-full w-full object-contain" />
        </Link>
        {p.badge && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full border border-ink bg-yellow px-2.5 py-1 font-pixel text-[9px] uppercase">
            {p.badge}
          </span>
        )}
        {outOfStock && (
          <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full border border-ink bg-ink px-2.5 py-1 font-pixel text-[9px] uppercase text-white">
            sold out
          </span>
        )}
        <button
          aria-label={outOfStock ? `${p.name} is sold out` : `Add ${p.name} to bag`}
          disabled={outOfStock}
          onClick={() => {
            add(
              p.id,
              1,
              undefined,
              salePrice ? salePrice - p.price : 0,
              salePrice && eventSlug ? `${p.id}::event:${eventSlug}` : undefined,
              salePrice && eventSlug ? eventSlug : undefined,
            );
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
          }}
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border border-ink bg-red text-white shadow-[2px_2px_0_#5B0F1B] transition hover:scale-110 focus-visible:ring-2 focus-visible:ring-ink disabled:cursor-not-allowed disabled:bg-ink/30 disabled:text-ink/60 disabled:hover:scale-100"
        >
          {added ? <span aria-live="polite">✓</span> : <Icon name="plus" />}
        </button>
      </div>
      <Link to={productLink} className="mt-4 block font-display text-lg text-red md:text-xl">
        {p.name}
      </Link>
      <p className="mt-1 text-[10px] uppercase tracking-[.16em] text-ink/50">{p.category}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <strong>{formatCurrency(salePrice || p.price)}</strong>
        <del className="text-ink/70">{formatCurrency(salePrice ? p.price : p.mrp)}</del>
      </div>
    </article>
  );
}
