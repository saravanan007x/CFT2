import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import {
  clearSelectedOrder,
  fetchAdminOrder,
  updateAdminOrderNotes,
  updateAdminOrderStatus,
} from "@/features/admin/store/ordersSlice";
import { pushToast } from "@/features/admin/store/uiSlice";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { Textarea } from "@/features/admin/components/Field";
import {
  adminCard,
  btnDanger,
  btnGhost,
  btnPrimary,
} from "@/features/admin/utils/styles";
import { ORDER_STATUSES, STATUS_FLOW, STATUS_MAP } from "@/features/admin/utils/constants";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  initials,
  timeAgo,
} from "@/features/admin/utils/format";
import { Photo } from "@/shared/components/art/Art";

export function OrderDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selected: order, selectedLoading, saving } = useSelector(
    (state) => state.adminOrders,
  );
  const [loadError, setLoadError] = useState("");
  const [draftStatus, setDraftStatus] = useState("");
  const [note, setNote] = useState("");
  const [internalNotes, setInternalNotes] = useState("");

  useEffect(() => {
    let active = true;
    setLoadError("");
    dispatch(fetchAdminOrder(id))
      .unwrap()
      .catch((nextError) => {
        if (active) setLoadError(nextError);
      });
    return () => {
      active = false;
      dispatch(clearSelectedOrder());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (order) {
      setDraftStatus(order.status);
      setInternalNotes(order.internalNotes || "");
      setNote("");
    }
  }, [order?.id, order?.status]);

  const saveStatus = async (status) => {
    if (!status || status === order.status) return;
    try {
      await dispatch(updateAdminOrderStatus({ id, status, note })).unwrap();
      dispatch(pushToast({ message: `Order ${id} marked ${STATUS_MAP[status]?.label || status}.` }));
      setNote("");
    } catch (nextError) {
      dispatch(pushToast({ message: nextError, type: "error" }));
    }
  };

  const saveNotes = async () => {
    try {
      await dispatch(updateAdminOrderNotes({ id, internalNotes })).unwrap();
      dispatch(pushToast({ message: "Internal note saved." }));
    } catch (nextError) {
      dispatch(pushToast({ message: nextError, type: "error" }));
    }
  };

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(id);
      dispatch(pushToast({ message: "Order id copied." }));
    } catch {
      dispatch(pushToast({ message: "Could not copy the order id.", type: "error" }));
    }
  };

  if (selectedLoading && !order) {
    return (
      <div className="space-y-5">
        <div className="h-20 animate-pulse rounded-2xl bg-white/60" />
        <div className="grid gap-4 xl:grid-cols-[1.4fr_.6fr]">
          <div className="h-96 animate-pulse rounded-2xl bg-white/60" />
          <div className="h-96 animate-pulse rounded-2xl bg-white/60" />
        </div>
      </div>
    );
  }

  if (loadError || (!selectedLoading && !order)) {
    return (
      <div className={`${adminCard} flex flex-col items-center px-5 py-20 text-center`}>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red/10 text-red">
          <AdminIcon name="warning" className="h-5 w-5" />
        </span>
        <p className="mt-4 font-display text-2xl">this order wandered off.</p>
        <p className="mt-2 max-w-sm text-sm text-ink/55">
          {loadError || "The order could not be found."}
        </p>
        <Link to="/admin/orders" className={`${btnPrimary} mt-5`}>
          back to orders
        </Link>
      </div>
    );
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
  const nextIndex = STATUS_FLOW.indexOf(order.status);
  const nextStatus = nextIndex >= 0 && nextIndex < STATUS_FLOW.length - 1
    ? STATUS_FLOW[nextIndex + 1]
    : null;
  const timeline = [...(order.timeline || [])].reverse();
  const address = [order.address, order.city, order.pincode].filter(Boolean).join(", ");

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 border-b border-ink/10 pb-5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/orders"
              aria-label="Back to orders"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-white text-ink transition hover:border-red hover:text-red"
            >
              <AdminIcon name="arrowLeft" className="h-4 w-4" />
            </Link>
            <div>
              <p className="font-pixel text-[9px] uppercase tracking-[.2em] text-red">
                order details
              </p>
              <div className="mt-1 flex items-center gap-2">
                <h1 className="font-display text-3xl leading-none text-ink">{order.id}</h1>
                <button
                  type="button"
                  onClick={copyOrderId}
                  aria-label="Copy order id"
                  className="text-ink/30 transition hover:text-red"
                >
                  <AdminIcon name="copy" className="h-4 w-4" />
                </button>
                <StatusBadge status={order.status} />
              </div>
              <p className="mt-1 text-xs text-ink/45">
                placed {formatDateTime(order.createdAt)} · {timeAgo(order.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className={btnGhost}>
              <AdminIcon name="download" className="h-4 w-4" />
              print invoice
            </button>
            {nextStatus && (
              <button
                type="button"
                disabled={saving}
                onClick={() => saveStatus(nextStatus)}
                className={btnPrimary}
              >
                <AdminIcon name="check" className="h-4 w-4" />
                mark {STATUS_MAP[nextStatus]?.label}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_.6fr]">
        <div className="space-y-4">
          <section className={`${adminCard} overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <div>
                <h2 className="font-display text-xl">in this parcel</h2>
                <p className="text-xs text-ink/45">
                  {itemCount} item{itemCount === 1 ? "" : "s"} · {order.source}
                </p>
              </div>
              <span className="rounded-full border border-ink/10 bg-ivory px-3 py-1 text-[10px] font-bold uppercase tracking-[.08em] text-ink/50">
                {formatDate(order.createdAt)}
              </span>
            </div>
            <ul className="divide-y divide-ink/5">
              {order.items.map((item) => (
                <li key={`${item.productId}-${item.name}`} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="h-14 w-14 shrink-0 rounded-xl border border-ink/10 bg-cream p-1.5">
                    <Photo src={item.image} alt="" className="h-full w-full object-contain" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <Link
                      to={`/product/${item.productId}`}
                      className="block truncate text-xs font-bold text-ink hover:text-red"
                    >
                      {item.name}
                      {item.customizations && <div className="mt-1 text-xs text-ink/55">{Object.entries(item.customizations).map(([label, value]) => <p key={label}>{label}: {Array.isArray(value) ? value.join(", ") : value}</p>)}</div>}
                    </Link>
                    <span className="mt-0.5 block text-[10px] text-ink/40">
                      {formatCurrency(item.price)} each
                    </span>
                  </span>
                  <span className="text-center">
                    <span className="block text-[9px] uppercase tracking-[.1em] text-ink/35">qty</span>
                    <span className="block text-xs font-bold">×{item.qty}</span>
                  </span>
                  <span className="w-20 text-right text-xs font-bold">
                    {formatCurrency(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-ink/10 bg-ivory/50 px-5 py-4 text-xs">
              <div className="flex justify-between text-ink/55">
                <dt>subtotal</dt>
                <dd>{formatCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-ink/55">
                <dt>shipping</dt>
                <dd>{order.shipping ? formatCurrency(order.shipping) : "free"}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-ink/10 pt-2">
                <dt className="font-bold text-ink">total</dt>
                <dd className="font-display text-2xl text-red">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className={`${adminCard} p-5 print:hidden`}>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pink text-ink">
                <AdminIcon name="clock" className="h-3.5 w-3.5" />
              </span>
              <h2 className="font-display text-xl">the journey</h2>
            </div>
            <ol className="mt-4 space-y-0">
              {timeline.map((event, index) => {
                const meta = STATUS_MAP[event.status];
                return (
                  <li key={`${event.status}-${event.at}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < timeline.length - 1 && (
                      <span className="absolute left-[5px] top-3 h-full w-px bg-ink/10" />
                    )}
                    <span
                      className={`relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white ${
                        meta?.dot || "bg-ink/20"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-xs font-bold capitalize text-ink">
                          {meta?.label || event.status}
                        </span>
                        <span className="text-[10px] text-ink/35">{formatDateTime(event.at)}</span>
                      </span>
                      {event.note && (
                        <span className="mt-0.5 block text-[11px] leading-5 text-ink/50">
                          {event.note}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className={`${adminCard} p-5 print:hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl">internal notes</h2>
                <p className="text-xs text-ink/45">Only the team sees this. Never printed.</p>
              </div>
              <button
                type="button"
                onClick={saveNotes}
                disabled={saving || internalNotes === (order.internalNotes || "")}
                className={btnGhost}
              >
                <AdminIcon name="check" className="h-3.5 w-3.5" />
                save note
              </button>
            </div>
            <Textarea
              value={internalNotes}
              onChange={(event) => setInternalNotes(event.target.value)}
              placeholder="Gift wrap requested, call before delivery, special instructions…"
              className="mt-3"
            />
          </section>
        </div>

        <aside className="space-y-4">
          <section className={`${adminCard} p-5 print:hidden`}>
            <h2 className="font-display text-xl">update status</h2>
            <div className="mt-3 space-y-1.5">
              {ORDER_STATUSES.map((status) => (
                <label
                  key={status.value}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                    draftStatus === status.value
                      ? "border-red bg-red/5 font-semibold text-ink"
                      : "border-ink/10 text-ink/60 hover:border-ink/25"
                  }`}
                >
                  <input
                    type="radio"
                    name="order-status"
                    value={status.value}
                    checked={draftStatus === status.value}
                    onChange={() => setDraftStatus(status.value)}
                    className="h-3.5 w-3.5 accent-[#E57F9A]"
                  />
                  <span className="flex-1 capitalize">{status.label}</span>
                  {order.status === status.value && (
                    <span className="text-[9px] font-bold uppercase tracking-[.1em] text-red">
                      current
                    </span>
                  )}
                </label>
              ))}
            </div>
            {draftStatus !== order.status && (
              <div className="mt-3 space-y-2">
                <Textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Optional note for the order timeline…"
                  className="min-h-20"
                />
                <button
                  type="button"
                  onClick={() => saveStatus(draftStatus)}
                  disabled={saving}
                  className={`${btnPrimary} w-full`}
                >
                  {saving ? "updating…" : `save as ${STATUS_MAP[draftStatus]?.label}`}
                </button>
              </div>
            )}
            {order.status !== "cancelled" && order.status !== "delivered" && (
              <button
                type="button"
                onClick={() => saveStatus("cancelled")}
                disabled={saving}
                className={`${btnDanger} mt-3 w-full`}
              >
                cancel this order
              </button>
            )}
          </section>

          <section className={`${adminCard} p-5`}>
            <h2 className="font-display text-xl">customer</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-cream font-display text-lg text-ink/60">
                {initials(order.customerName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{order.customerName}</p>
                <p className="text-[11px] text-ink/45">{order.phone}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <a
                href={`tel:${order.phone}`}
                className={`${btnGhost} flex-1 print:hidden`}
              >
                <AdminIcon name="phone" className="h-3.5 w-3.5" />
                call
              </a>
              <a
                href={`https://wa.me/91${String(order.phone).replace(/\D/g, "").slice(-10)}`}
                target="_blank"
                rel="noreferrer"
                className={`${btnGhost} flex-1 print:hidden`}
              >
                <AdminIcon name="whatsapp" className="h-3.5 w-3.5" />
                whatsapp
              </a>
            </div>
          </section>

          <section className={`${adminCard} p-5`}>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-butter text-ink">
                <AdminIcon name="pin" className="h-3.5 w-3.5" />
              </span>
              <h2 className="font-display text-xl">deliver to</h2>
            </div>
            <p className="mt-3 text-sm font-semibold text-ink">{order.customerName}</p>
            <p className="mt-1 text-xs leading-6 text-ink/55">{address || "No address provided."}</p>
            <p className="mt-2 text-[11px] text-ink/40">{order.phone}</p>
            {order.notes && (
              <div className="mt-3 rounded-xl border border-ink/10 bg-ivory/60 p-3">
                <p className="text-[9px] font-bold uppercase tracking-[.12em] text-ink/40">
                  customer note
                </p>
                <p className="mt-1 text-[11px] leading-5 text-ink/60">{order.notes}</p>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
