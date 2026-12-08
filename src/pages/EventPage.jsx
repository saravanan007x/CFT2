import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { adminApi } from "@/features/admin/api/adminApi";
import { useProducts } from "@/features/products/useProducts";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { wrap } from "@/shared/utils/site";
import { Photo } from "@/shared/components/art/Art";

export function EventPage() {
  const { slug } = useParams();
  const { products: shopProducts } = useProducts();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminApi.storefront.event(slug)
      .then((item) => { if (active) setEvent(item); })
      .catch(() => { if (active) setEvent(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  if (loading) return <main className={`${wrap} py-20 text-center text-sm text-ink/50`}>opening the event…</main>;
  if (!event) return <NotFoundPage />;

  const offers = new Map((event.products || []).map((product) => [product.id, product.offerPrice]));
  const products = shopProducts.filter((product) => offers.has(product.id));

  return (
    <main className={`${wrap} py-8 sm:py-12`}>
      <Link to="/" className="mb-5 inline-flex min-h-10 items-center text-xs font-semibold text-ink/55 hover:text-red">← back to the shop</Link>
      <section className="relative isolate flex min-h-64 items-end overflow-hidden rounded-3xl bg-[#55202d] p-6 text-white sm:min-h-80 sm:p-10">
        <Photo src={event.poster} alt={`${event.title} poster`} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
        <div className="max-w-3xl">
          <p className="font-pixel text-[10px] font-bold uppercase tracking-[.2em] text-white/80">{event.eyebrow || "limited time event"}</p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-6xl">{event.title}</h1>
          {event.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">{event.description}</p>}
          {event.endsAt && <p className="mt-3 text-xs font-semibold text-white/75">Offers end {new Date(event.endsAt).toLocaleString()}</p>}
        </div>
      </section>

      <section className="py-9 sm:py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div><p className="font-pixel text-[9px] uppercase tracking-[.2em] text-red">event price, while it lasts</p><h2 className="mt-1 font-display text-3xl sm:text-4xl">little treats, special prices</h2></div>
          <span className="rounded-full bg-butter px-3 py-2 text-xs font-semibold">{products.length} offers</span>
        </div>
        {products.length ? <ProductGrid items={products} offerPrices={Object.fromEntries(offers)} eventSlug={event.slug} /> : <p className="rounded-2xl bg-butter p-8 text-center text-sm text-ink/55">These offers are no longer available.</p>}
      </section>
    </main>
  );
}
