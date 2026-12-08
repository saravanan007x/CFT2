import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  clearOrdersError,
  fetchAdminOrders,
  setOrderFilters,
} from "@/features/admin/store/ordersSlice";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { Pagination } from "@/features/admin/components/Pagination";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { TableMessage } from "@/features/admin/components/TableState";
import { Input, Select } from "@/features/admin/components/Field";
import { adminCard, btnGhost, btnIcon } from "@/features/admin/utils/styles";
import { ORDER_STATUSES } from "@/features/admin/utils/constants";
import { formatCurrency, formatDateTime, initials } from "@/features/admin/utils/format";

export function OrdersPage() {
  const dispatch = useDispatch();
  const { items, meta, filters, loading, error } = useSelector((state) => state.adminOrders);

  useEffect(() => {
    dispatch(fetchAdminOrders(filters));
  }, [dispatch, filters]);

  const updateFilter = (patch) => dispatch(setOrderFilters(patch));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="the happy trail"
        title="orders"
        description="Every parcel has a little story. Keep them moving and keep customers smiling."
        actions={
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 text-[11px] font-semibold text-ink/55">
            <AdminIcon name="bag" className="h-3.5 w-3.5" />
            {meta.total} total order{meta.total === 1 ? "" : "s"}
          </span>
        }
      />

      <section className={`${adminCard} overflow-hidden`}>
        <div className="grid gap-2.5 border-b border-ink/10 p-4 sm:grid-cols-[1.6fr_.8fr]">
          <div className="relative">
            <AdminIcon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
            />
            <Input
              value={filters.search}
              onChange={(event) => updateFilter({ search: event.target.value })}
              placeholder="search order id, customer or phone…"
              className="pl-9"
              aria-label="Search orders"
            />
          </div>
          <Select
            value={filters.status}
            onChange={(event) => updateFilter({ status: event.target.value })}
            aria-label="Filter by status"
          >
            <option value="">all statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-ink/10 px-4 py-2.5">
          <button
            type="button"
            onClick={() => updateFilter({ status: "" })}
            className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.08em] transition ${
              !filters.status ? "bg-red text-white" : "bg-ivory text-ink/50 hover:bg-butter"
            }`}
          >
            all
          </button>
          {ORDER_STATUSES.map((status) => (
            <button
              key={status.value}
              type="button"
              onClick={() => updateFilter({ status: status.value })}
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.08em] transition ${
                filters.status === status.value
                  ? "bg-red text-white"
                  : "bg-ivory text-ink/50 hover:bg-butter"
              }`}
            >
              {status.label}
            </button>
          ))}
          {error && (
            <button
              type="button"
              onClick={() => dispatch(clearOrdersError())}
              className="ml-auto flex items-center gap-1 text-[10px] text-red"
            >
              <AdminIcon name="warning" className="h-3 w-3" /> dismiss
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-ivory/60 font-pixel text-[8px] uppercase tracking-[.15em] text-ink/40">
                <th className="px-4 py-3 font-normal">order</th>
                <th className="px-3 py-3 font-normal">customer</th>
                <th className="px-3 py-3 font-normal">items</th>
                <th className="px-3 py-3 text-right font-normal">total</th>
                <th className="px-3 py-3 font-normal">status</th>
                <th className="px-3 py-3 font-normal">placed</th>
                <th className="px-4 py-3 text-right font-normal">open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              <TableMessage
                loading={loading}
                error={!items.length ? error : ""}
                empty={!loading && !items.length}
                colSpan={7}
                onRetry={() => dispatch(fetchAdminOrders(filters))}
                emptyProps={{
                  icon: "bag",
                  title: filters.search || filters.status ? "no orders here." : "no orders yet.",
                  description:
                    filters.search || filters.status
                      ? "Try a different search or status."
                      : "New storefront orders will land here automatically.",
                  action: !filters.search && !filters.status ? null : (
                    <button
                      type="button"
                      onClick={() => updateFilter({ search: "", status: "" })}
                      className={btnGhost}
                    >
                      clear filters
                    </button>
                  ),
                }}
              />
              {items.map((order) => {
                const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
                return (
                  <tr key={order.id} className="transition hover:bg-ivory/50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="font-bold text-red hover:underline"
                      >
                        {order.id}
                      </Link>
                      <p className="mt-0.5 text-[10px] capitalize text-ink/35">{order.source}</p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-cream text-[10px] font-bold text-ink/60">
                          {initials(order.customerName)}
                        </span>
                        <span className="min-w-0">
                          <span className="block max-w-[170px] truncate text-xs font-semibold">
                            {order.customerName}
                          </span>
                          <span className="block text-[10px] text-ink/40">{order.city || order.phone}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink/55">
                      {itemCount} item{itemCount === 1 ? "" : "s"}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span className="text-xs font-bold">{formatCurrency(order.total)}</span>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-3 py-3 text-[11px] text-ink/45">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        aria-label={`Open order ${order.id}`}
                        className={btnIcon}
                      >
                        <AdminIcon name="arrow" className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination meta={meta} onPageChange={(page) => updateFilter({ page })} />
      </section>
    </div>
  );
}
