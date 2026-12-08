import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  clearSelectedCustomer,
  fetchAdminCustomer,
  fetchAdminCustomers,
  setCustomerFilters,
} from "@/features/admin/store/customersSlice";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { Pagination } from "@/features/admin/components/Pagination";
import { TableMessage } from "@/features/admin/components/TableState";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { AdminModal } from "@/features/admin/components/AdminModal";
import { Input } from "@/features/admin/components/Field";
import { adminCard, btnGhost, btnIcon } from "@/features/admin/utils/styles";
import { formatCurrency, formatDate, initials, timeAgo } from "@/features/admin/utils/format";

export function CustomersPage() {
  const dispatch = useDispatch();
  const { items, meta, filters, loading, selected, selectedLoading, error } = useSelector(
    (state) => state.adminCustomers,
  );
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminCustomers(filters));
  }, [dispatch, filters]);

  const openCustomer = (customer) => {
    setOpenId(customer.id);
    dispatch(fetchAdminCustomer(customer.id));
  };

  const closeCustomer = () => {
    setOpenId(null);
    dispatch(clearSelectedCustomer());
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="the craftestic creator people"
        title="customers"
        description="Everyone who has taken a little happy home, grouped by phone number."
        actions={
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 text-[11px] font-semibold text-ink/55">
            <AdminIcon name="users" className="h-3.5 w-3.5" />
            {meta.total} customer{meta.total === 1 ? "" : "s"}
          </span>
        }
      />

      <section className={`${adminCard} overflow-hidden`}>
        <div className="border-b border-ink/10 p-4">
          <div className="relative max-w-md">
            <AdminIcon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
            />
            <Input
              value={filters.search}
              onChange={(event) => dispatch(setCustomerFilters({ search: event.target.value }))}
              placeholder="search name or phone number…"
              className="pl-9"
              aria-label="Search customers"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 bg-ivory/60 font-pixel text-[8px] uppercase tracking-[.15em] text-ink/40">
                <th className="px-4 py-3 font-normal">customer</th>
                <th className="px-3 py-3 font-normal">phone</th>
                <th className="px-3 py-3 text-center font-normal">orders</th>
                <th className="px-3 py-3 text-right font-normal">total spent</th>
                <th className="px-3 py-3 font-normal">last order</th>
                <th className="px-4 py-3 text-right font-normal">view</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              <TableMessage
                loading={loading}
                error={!items.length ? error : ""}
                empty={!loading && !items.length}
                colSpan={6}
                onRetry={() => dispatch(fetchAdminCustomers(filters))}
                emptyProps={{
                  icon: "users",
                  title: filters.search ? "no matching people." : "no customers yet.",
                  description: filters.search
                    ? "Try a different name or phone number."
                    : "Customers appear here automatically after their first order.",
                  action: filters.search ? (
                    <button
                      type="button"
                      onClick={() => dispatch(setCustomerFilters({ search: "" }))}
                      className={btnGhost}
                    >
                      clear search
                    </button>
                  ) : null,
                }}
              />
              {items.map((customer) => (
                <tr key={customer.id} className="transition hover:bg-ivory/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-cream text-[10px] font-bold text-ink/60">
                        {initials(customer.name)}
                      </span>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openCustomer(customer)}
                          className="block max-w-[180px] truncate text-xs font-bold text-ink hover:text-red"
                        >
                          {customer.name}
                        </button>
                        <p className="text-[10px] text-ink/35">
                          {customer.addresses?.length || 0} address
                          {customer.addresses?.length === 1 ? "" : "es"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs text-ink/55">{customer.phone}</td>
                  <td className="px-3 py-3 text-center text-xs font-semibold">{customer.totalOrders}</td>
                  <td className="px-3 py-3 text-right text-xs font-bold">
                    {formatCurrency(customer.totalSpent)}
                  </td>
                  <td className="px-3 py-3">
                    <span className="block text-[11px] text-ink/55">{timeAgo(customer.lastOrderAt)}</span>
                    <span className="block text-[10px] text-ink/35">
                      {formatDate(customer.lastOrderAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openCustomer(customer)}
                      aria-label={`View ${customer.name}`}
                      className={btnIcon}
                    >
                      <AdminIcon name="arrow" className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          meta={meta}
          onPageChange={(page) => dispatch(setCustomerFilters({ page }))}
        />
      </section>

      <AdminModal
        open={Boolean(openId)}
        onClose={closeCustomer}
        title={selected?.name || "customer"}
        description={selected?.phone}
        size="lg"
        footer={
          <button type="button" onClick={closeCustomer} className={btnGhost}>
            close
          </button>
        }
      >
        {selectedLoading || !selected ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-ink/45">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-red/30 border-t-red" />
            loading their happy history…
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                ["orders", selected.totalOrders],
                ["spent", formatCurrency(selected.totalSpent)],
                ["last order", formatDate(selected.lastOrderAt)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-ink/10 bg-ivory/60 p-3">
                  <p className="text-[9px] font-bold uppercase tracking-[.12em] text-ink/40">
                    {label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-ink">{value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-ink/10 bg-white p-4">
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-ink/40">
                contact
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a href={`tel:${selected.phone}`} className={btnGhost}>
                  <AdminIcon name="phone" className="h-3.5 w-3.5" />
                  {selected.phone}
                </a>
                <a
                  href={`https://wa.me/91${selected.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  className={btnGhost}
                >
                  <AdminIcon name="whatsapp" className="h-3.5 w-3.5" />
                  whatsapp
                </a>
              </div>
            </div>

            {selected.addresses?.length > 0 && (
              <div>
                <p className="mb-2 text-[9px] font-bold uppercase tracking-[.12em] text-ink/40">
                  saved addresses
                </p>
                <ul className="space-y-1.5">
                  {selected.addresses.map((address) => (
                    <li
                      key={address}
                      className="flex gap-2 rounded-xl border border-ink/10 bg-ivory/50 px-3 py-2 text-[11px] leading-5 text-ink/60"
                    >
                      <AdminIcon name="pin" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red" />
                      {address}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[.12em] text-ink/40">
                order history
              </p>
              <ul className="divide-y divide-ink/5 overflow-hidden rounded-xl border border-ink/10">
                {selected.orders.map((order) => (
                  <li key={order.id} className="flex items-center gap-3 bg-white px-3 py-2.5">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      onClick={closeCustomer}
                      className="text-xs font-bold text-red hover:underline"
                    >
                      {order.id}
                    </Link>
                    <StatusBadge status={order.status} />
                    <span className="ml-auto text-[10px] text-ink/40">
                      {order.itemCount} item{order.itemCount === 1 ? "" : "s"}
                    </span>
                    <span className="w-16 text-right text-xs font-bold">
                      {formatCurrency(order.total)}
                    </span>
                    <span className="w-16 text-right text-[10px] text-ink/35">
                      {formatDate(order.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
