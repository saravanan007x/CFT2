import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Heading } from "@/shared/components/common/Heading";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { useProducts } from "@/features/products/useProducts";
import { fallbackCats as cats, outline, wrap, button } from "@/shared/utils/site";

export function ShopPage() {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState(params.get("sort") || "featured");
  const [limit, setLimit] = useState(8);
  const category = params.get("category") || "",
    price = params.get("price") || "",
    query = params.get("q") || "",
    tab = params.get("tab") || "";
  let items = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!price || (price === "500" ? p.price < 500 : price === "1000" ? p.price >= 500 && p.price < 1000 : price === "2000" ? p.price >= 1000 && p.price <= 2000 : price === "above" ? p.price > 2000 : true)) &&
      (!query || `${p.name} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase())) &&
      (!tab || (tab === "new" ? p.isNew : tab === "bestsellers" ? p.isBestSeller : true)),
  );
  if (sort !== "featured")
    items = [...items].sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
    setLimit(8);
  };
  return (
    <main className={`${wrap} py-12`}>
      <Heading note="Thoughtful surprises and keepsakes, all made with love.">Handmade gifts for every moment</Heading>
      <div className="mb-8 grid grid-cols-2 gap-3 rounded-2xl border border-[#E6D9F2] bg-[#FFF5F7] p-3 sm:flex sm:flex-wrap sm:items-center sm:p-4">
        <select
          aria-label="Filter category"
          value={category}
          onChange={(e) => change("category", e.target.value)}
          className={`${outline} col-span-2 w-full min-w-0 bg-white sm:col-span-1 sm:w-[min(100%,280px)]`}
        >
          <option value="">all categories</option>
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Filter price"
          value={price}
          onChange={(e) => change("price", e.target.value)}
          className={`${outline} w-full min-w-0 bg-white sm:w-[150px]`}
        >
          <option value="">all prices</option>
          <option value="199">under ₹199</option>
          <option value="399">up to ₹399</option>
          <option value="599">up to ₹599</option>
        </select>
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => { setSort(e.target.value); change("sort", e.target.value === "featured" ? "" : e.target.value); }}
          className={`${outline} w-full min-w-0 bg-white sm:w-[165px]`}
        >
          <option value="featured">featured</option>
          <option value="low">price: low to high</option>
          <option value="high">price: high to low</option>
        </select>
        <button
          onClick={() => {
            setParams({});
            setSort("featured");
          }}
          className="min-h-11 justify-self-start rounded-full px-3 text-sm font-semibold text-ink/65 underline underline-offset-4 transition hover:text-red sm:ml-1"
        >
          reset filters
        </button>
        <span className="col-span-2 self-center text-xs font-semibold text-ink/55 sm:ml-auto sm:text-sm">{items.length} handmade gifts</span>
      </div>
      {query && <p className="mb-6">searching for “{query}”</p>}
      {error && (
        <p role="alert" className="mb-6 rounded-xl bg-butter p-4 text-sm">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="py-16 text-center font-hand text-2xl">
          gathering the happy stuff...
        </p>
      ) : items.length ? (
        <ProductGrid items={items.slice(0, limit)} />
      ) : (
        <p className="py-16 text-center font-hand text-2xl">
          no finds just yet. try another filter, bestie!
        </p>
      )}
      {items.length > limit && (
        <div className="mt-10 text-center">
          <button onClick={() => setLimit((v) => v + 8)} className={button}>
            more happy, please ↓
          </button>
        </div>
      )}
    </main>
  );
}
