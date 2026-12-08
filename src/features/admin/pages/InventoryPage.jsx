import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchAdminProducts, updateAdminStock } from "@/features/admin/store/productsSlice";
import { pushToast } from "@/features/admin/store/uiSlice";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { Input } from "@/features/admin/components/Field";
import { StatCard } from "@/features/admin/components/StatCard";
import { adminCard, btnGhost, btnIcon, btnPrimary } from "@/features/admin/utils/styles";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";
import { Photo } from "@/shared/components/art/Art";

const INVENTORY_PARAMS = { perPage: 200, sort: "stock-low", page: 1 };

function stockState(product) {
  if (product.stock <= 0) {
    return { key: "out", label: "out of stock", className: "border-ink bg-ink text-white" };
  }
  if (product.stock <= product.lowStockThreshold) {
    return { key: "low", label: "running low", className: "border-[#e8c56b] bg-butter text-ink/70" };
  }
  return { key: "in", label: "healthy", className: "border-ink/10 bg-ivory text-ink/55" };
}

function StockRow({ product, onSaved }) {
  const dispatch = useDispatch();
  const [value, setValue] = useState(String(product.stock));
  const [saving, setSaving] = useState(false);
  const state = stockState(product);
  const dirty = Number(value) !== product.stock;

  useEffect(() => {
    setValue(String(product.stock));
  }, [product.stock]);

  const save = async () => {
    if (!dirty) return;
    setSaving(true);
    try {
      await dispatch(updateAdminStock({ id: product.id, stock: Number(value) })).unwrap();
      dispatch(pushToast({ message: `${product.name} stock updated.` }));
      onSaved();
    } catch (nextError) {
      dispatch(pushToast({ message: nextError, type: "error" }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr className="transition hover:bg-ivory/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 shrink-0 rounded-xl border border-ink/10 bg-cream p-1.5">
            <Photo src={product.image} alt="" className="h-full w-full object-contain" />
          </span>
          <span className="min-w-0">
            <Link
              to={`/admin/products/${product.id}/edit`}
              className="block max-w-[220px] truncate text-xs font-bold text-ink hover:text-red"
            >
              {product.name}
            </Link>
            <span className="mt-0.5 block text-[10px] text-ink/40">
              {product.sku} · {product.category}
            </span>
          </span>
        </div>
      </td>
      <td className="px-3 py-3 text-xs font-semibold">{formatCurrency(product.price)}</td>
      <td className="px-3 py-3 text-right text-xs text-ink/55">
        {formatNumber(product.stock)} units
      </td>
      <td className="px-3 py-3">
        <span
          className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] ${state.className}`}
        >
          {state.label}
        </span>
      </td>
      <td className="px-3 py-3">
        <div className="flex items-center justify-end gap-1.5">
          <Input
            type="number"
            min="0"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label={`Stock for ${product.name}`}
            className="h-9 w-20 px-2 py-0 text-center text-xs"
          />
          <button
            type="button"
            onClick={save}
            disabled={!dirty || saving}
            className={dirty ? btnPrimary : `${btnGhost} opacity-45`}
          >
            {saving ? "…" : "save"}
          </button>
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <Link
          to={`/admin/products/${product.id}/edit`}
          aria-label={`Edit ${product.name}`}
          className={btnIcon}
        >
          <AdminIcon name="edit" className="h-3.5 w-3.5" />
        </Link>
      </td>
    </tr>
  );
}

export function InventoryPage() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.adminProducts);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");

  const load = () => dispatch(fetchAdminProducts(INVENTORY_PARAMS));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const stats = useMemo(() => {
    const out = items.filter((product) => product.stock <= 0).length;
    const low = items.filter(
      (product) => product.stock > 0 && product.stock <= product.lowStockThreshold,
    ).length;
    const units = items.reduce((sum, product) => sum + Math.max(0, product.stock), 0);
    const value = items.reduce(
      (sum, product) => sum + Math.max(0, product.stock) * Number(product.price || 0),
      0,
    );
    return { out, low, units, value };
  }, [items]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((product) => {
      const state = stockState(product).key;
      const matchesTab = tab === "all" || state === tab;
      const matchesQuery =
        !needle || `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(needle);
      return matchesTab && matchesQuery;
    });
  }, [items, query, tab]);

  const tabs = [
    { value: "all", label: `all ${items.length}` },
    { value: "low", label: `low ${stats.low}` },
    { value: "out", label: `out ${stats.out}` },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="the stock room"
        title="inventory"
        description="Quickly top up stock and catch products before they sell out."
        actions={
          <button type="button" onClick={load} className={btnGhost}>
            <AdminIcon name="layers" className="h-3.5 w-3.5" />
            refresh
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="out of stock"
          value={stats.out}
          detail={stats.out ? "needs a refill" : "all good"}
          icon="warning"
          tone="red"
        />
        <StatCard label="running low" value={stats.low} detail="at or below threshold" icon="layers" tone="yellow" />
        <StatCard label="total units" value={formatNumber(stats.units)} detail="across the shelf" icon="box" tone="ivory" />
        <StatCard label="stock value" value={formatCurrency(stats.value)} detail="at selling price" icon="rupee" tone="cream" />
      </div>

      <section className={`${adminCard} overflow-hidden`}>
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 md:flex-row md:items-center md:justify-between">
          <div className="inline-flex rounded-full border border-ink/10 bg-ivory p-1">
            {tabs.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setTab(option.value)}
                className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.1em] transition ${
                  tab === option.value
                    ? "bg-red text-white shadow-[1px_1px_0_#5B0F1B]"
                    : "text-ink/45 hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="relative w-full md:max-w-xs">
            <AdminIcon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="find a product…"
              className="pl-9"
              aria-label="Search inventory"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-ivory/60 font-pixel text-[8px] uppercase tracking-[.15em] text-ink/40">
                <th className="px-4 py-3 font-normal">product</th>
                <th className="px-3 py-3 font-normal">price</th>
                <th className="px-3 py-3 text-right font-normal">current</th>
                <th className="px-3 py-3 font-normal">status</th>
                <th className="px-3 py-3 text-right font-normal">new stock</th>
                <th className="px-4 py-3 text-right font-normal">edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {loading && !items.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-sm text-ink/45">
                    <span className="mx-auto mb-3 block h-5 w-5 animate-spin rounded-full border-2 border-red/30 border-t-red" />
                    counting the stock room…
                  </td>
                </tr>
              )}
              {!loading && error && !items.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-sm text-red">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && !visible.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center">
                    <p className="font-display text-xl text-ink">nothing here.</p>
                    <p className="mt-1 text-xs text-ink/45">
                      {query || tab !== "all" ? "Try another filter." : "Add products to start tracking stock."}
                    </p>
                  </td>
                </tr>
              )}
              {visible.map((product) => (
                <StockRow key={product.id} product={product} onSaved={load} />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
