import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "@/features/admin/api/adminApi";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { StatCard } from "@/features/admin/components/StatCard";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { adminCard, btnGhost, btnPrimary } from "@/features/admin/utils/styles";
import { formatCurrency, formatNumber, timeAgo } from "@/features/admin/utils/format";
import { Photo } from "@/shared/components/art/Art";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "good morning";
  if (hour < 17) return "good afternoon";
  return "good evening";
}

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    adminApi.dashboard
      .get()
      .then(setData)
      .catch((nextError) => setError(nextError.message || "Unable to load the dashboard."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-white/60" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-2xl bg-white/60" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.4fr_.6fr]">
          <div className="h-80 animate-pulse rounded-2xl bg-white/60" />
          <div className="h-80 animate-pulse rounded-2xl bg-white/60" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${adminCard} flex flex-col items-center justify-center px-5 py-20 text-center`}>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red/10 text-red">
          <AdminIcon name="warning" className="h-5 w-5" />
        </span>
        <p className="mt-4 font-display text-2xl">the dashboard took a tiny nap.</p>
        <p className="mt-2 max-w-sm text-sm text-ink/55">{error}</p>
        <button type="button" onClick={load} className={`${btnPrimary} mt-5`}>
          try again
        </button>
      </div>
    );
  }

  const { stats, salesByDay, recentOrders, lowStockProducts, topProducts } = data;
  const maxRevenue = Math.max(...salesByDay.map((day) => day.revenue), 1);
  const maxProductQty = Math.max(...topProducts.map((product) => product.qty), 1);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="overview"
        title={`${greeting()}, craftestic creator.`}
        description="A quick look at the shop, the orders and the little things that need a nudge today."
        actions={
          <>
            <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 text-[11px] font-semibold text-ink/55">
              <AdminIcon name="clock" className="h-3.5 w-3.5" />
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "short",
              })}
            </span>
            <Link to="/admin/orders" className={btnPrimary}>
              see orders <AdminIcon name="arrow" className="h-4 w-4" />
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="total revenue"
          value={formatCurrency(stats.revenue)}
          detail={`${formatCurrency(stats.averageOrderValue)} average order value`}
          icon="rupee"
          tone="red"
        />
        <StatCard
          label="total orders"
          value={formatNumber(stats.orders)}
          detail={`${stats.newOrders} new order${stats.newOrders === 1 ? "" : "s"} waiting`}
          icon="bag"
          tone="butter"
        />
        <StatCard
          label="happy customers"
          value={formatNumber(stats.customers)}
          detail={`${stats.deliveredOrders} orders delivered so far`}
          icon="users"
          tone="pink"
        />
        <StatCard
          label="needs restocking"
          value={formatNumber(stats.lowStock)}
          detail={`${stats.outOfStock} product${stats.outOfStock === 1 ? "" : "s"} out of stock`}
          icon="layers"
          tone="cream"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_.55fr]">
        <section className={`${adminCard} overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
            <div>
              <h2 className="font-display text-xl text-ink">the last 7 days</h2>
              <p className="text-xs text-ink/45">revenue from non-cancelled orders</p>
            </div>
            <span className="rounded-full border border-ink/10 bg-butter px-3 py-1 text-[10px] font-bold uppercase tracking-[.1em] text-ink/55">
              ₹ this week
            </span>
          </div>
          <div className="flex h-60 items-end gap-2 px-5 pb-5 pt-7 sm:gap-4">
            {salesByDay.map((day) => (
              <div key={day.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <span className="text-[10px] font-semibold text-ink/45">
                  {day.revenue ? `₹${day.revenue}` : "—"}
                </span>
                <div className="flex h-36 w-full items-end justify-center rounded-t-xl bg-ivory">
                  <div
                    title={`${day.label}: ${formatCurrency(day.revenue)}`}
                    style={{ height: `${Math.max(5, (day.revenue / maxRevenue) * 100)}%` }}
                    className={`w-full max-w-12 rounded-t-xl border border-b-0 border-ink/20 transition-all ${
                      day.orders ? "bg-red" : "bg-ink/10"
                    }`}
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[.1em] text-ink/55">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className={`${adminCard} overflow-hidden`}>
          <div className="border-b border-ink/10 px-5 py-4">
            <h2 className="font-display text-xl text-ink">top happy-makers</h2>
            <p className="text-xs text-ink/45">best sellers across all orders</p>
          </div>
          <ol className="divide-y divide-ink/5">
            {topProducts.map((product, index) => (
              <li key={product.productId} className="flex items-center gap-3 px-5 py-3">
                <span className="w-4 shrink-0 font-pixel text-[9px] text-ink/35">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="h-10 w-10 shrink-0 rounded-xl border border-ink/10 bg-cream p-1">
                  <Photo src={product.image} alt="" className="h-full w-full object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-ink">{product.name}</span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ivory">
                    <span
                      className="block h-full rounded-full bg-yellow"
                      style={{ width: `${(product.qty / maxProductQty) * 100}%` }}
                    />
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-xs font-bold">{product.qty} sold</span>
                  <span className="block text-[10px] text-ink/45">{formatCurrency(product.revenue)}</span>
                </span>
              </li>
            ))}
            {!topProducts.length && (
              <li className="px-5 py-10 text-center text-sm text-ink/45">no sales yet.</li>
            )}
          </ol>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_.65fr]">
        <section className={`${adminCard} overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
            <div>
              <h2 className="font-display text-xl text-ink">recent orders</h2>
              <p className="text-xs text-ink/45">the newest little happy deliveries</p>
            </div>
            <Link to="/admin/orders" className="text-[11px] font-bold text-red hover:underline">
              view all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/5 font-pixel text-[8px] uppercase tracking-[.15em] text-ink/35">
                  <th className="px-5 py-2.5 font-normal">order</th>
                  <th className="px-3 py-2.5 font-normal">customer</th>
                  <th className="px-3 py-2.5 font-normal">status</th>
                  <th className="px-3 py-2.5 text-right font-normal">total</th>
                  <th className="px-5 py-2.5 text-right font-normal">placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-ivory/60">
                    <td className="px-5 py-3">
                      <Link to={`/admin/orders/${order.id}`} className="font-bold text-red hover:underline">
                        {order.id}
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-xs">{order.customerName}</td>
                    <td className="px-3 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-3 py-3 text-right text-xs font-bold">{formatCurrency(order.total)}</td>
                    <td className="px-5 py-3 text-right text-[11px] text-ink/45">
                      {timeAgo(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={`${adminCard} overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
            <div>
              <h2 className="font-display text-xl text-ink">low stock</h2>
              <p className="text-xs text-ink/45">time for a tiny restock</p>
            </div>
            <Link to="/admin/inventory" className={btnGhost}>
              inventory
            </Link>
          </div>
          <ul className="divide-y divide-ink/5">
            {lowStockProducts.map((product) => (
              <li key={product.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="h-10 w-10 shrink-0 rounded-xl border border-ink/10 bg-cream p-1">
                  <Photo src={product.image} alt="" className="h-full w-full object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold">{product.name}</span>
                  <span className="block text-[10px] text-ink/40">{product.sku}</span>
                </span>
                <span
                  className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-bold ${
                    product.stock <= 0
                      ? "border-ink bg-ink text-white"
                      : "border-[#e8c56b] bg-butter text-ink/70"
                  }`}
                >
                  {product.stock <= 0 ? "out" : `${product.stock} left`}
                </span>
              </li>
            ))}
            {!lowStockProducts.length && (
              <li className="px-5 py-10 text-center text-sm text-ink/45">
                everything is happily stocked.
              </li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
