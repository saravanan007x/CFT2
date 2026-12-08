import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  clearProductsError,
  deleteAdminProduct,
  fetchAdminProducts,
  setProductFilters,
} from "@/features/admin/store/productsSlice";
import { fetchAdminCategories } from "@/features/admin/store/categoriesSlice";
import { pushToast } from "@/features/admin/store/uiSlice";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { Pagination } from "@/features/admin/components/Pagination";
import { TableMessage } from "@/features/admin/components/TableState";
import { AdminModal } from "@/features/admin/components/AdminModal";
import { Field, Input, Select } from "@/features/admin/components/Field";
import {
  adminCard,
  btnDanger,
  btnGhost,
  btnIcon,
  btnPrimary,
} from "@/features/admin/utils/styles";
import {
  PRODUCT_STATUS_FILTERS,
  SORT_OPTIONS,
  STOCK_FILTERS,
} from "@/features/admin/utils/constants";
import { formatCurrency } from "@/features/admin/utils/format";
import { Photo } from "@/shared/components/art/Art";

function stockLabel(product) {
  if (product.stock <= 0) {
    return { text: "out of stock", className: "border-ink bg-ink text-white" };
  }
  if (product.stock <= product.lowStockThreshold) {
    return { text: `low · ${product.stock}`, className: "border-[#e8c56b] bg-butter text-ink/70" };
  }
  return { text: `${product.stock} in stock`, className: "border-ink/10 bg-ivory text-ink/60" };
}

export function ProductsPage() {
  const dispatch = useDispatch();
  const { items, meta, filters, loading, deleting, error } = useSelector(
    (state) => state.adminProducts,
  );
  const categories = useSelector((state) => state.adminCategories.items);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!categories.length) dispatch(fetchAdminCategories());
  }, [categories.length, dispatch]);

  useEffect(() => {
    dispatch(fetchAdminProducts(filters));
  }, [dispatch, filters]);

  const updateFilter = (patch) => dispatch(setProductFilters(patch));

  const removeProduct = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteAdminProduct(deleteTarget.id)).unwrap();
      dispatch(pushToast({ message: `${deleteTarget.name} was removed.` }));
      setDeleteTarget(null);
      dispatch(fetchAdminProducts(filters));
    } catch (nextError) {
      dispatch(pushToast({ message: nextError, type: "error" }));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="catalogue"
        title="the product shelf"
        description="Add new happy things, adjust prices and keep an eye on what is running low."
        actions={
          <Link to="/admin/products/new" className={btnPrimary}>
            <AdminIcon name="plus" className="h-4 w-4" />
            new product
          </Link>
        }
      />

      <section className={`${adminCard} overflow-hidden`}>
        <div className="grid gap-2.5 border-b border-ink/10 p-4 md:grid-cols-2 xl:grid-cols-[1.6fr_.8fr_.75fr_.75fr_.9fr]">
          <div className="relative">
            <AdminIcon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
            />
            <Input
              value={filters.search}
              onChange={(event) => updateFilter({ search: event.target.value })}
              placeholder="search name, sku, badge…"
              className="pl-9"
              aria-label="Search products"
            />
          </div>
          <Select
            value={filters.category}
            onChange={(event) => updateFilter({ category: event.target.value })}
            aria-label="Filter by category"
          >
            <option value="">all categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </Select>
          <Select
            value={filters.stock}
            onChange={(event) => updateFilter({ stock: event.target.value })}
            aria-label="Filter by stock"
          >
            {STOCK_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Select
            value={filters.status}
            onChange={(event) => updateFilter({ status: event.target.value })}
            aria-label="Filter by status"
          >
            {PRODUCT_STATUS_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Select
            value={filters.sort}
            onChange={(event) => updateFilter({ sort: event.target.value })}
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-ink/45">
          <p>
            <strong className="text-ink">{meta.total}</strong> product
            {meta.total === 1 ? "" : "s"} on the shelf
          </p>
          {error && (
            <button
              type="button"
              onClick={() => dispatch(clearProductsError())}
              className="flex items-center gap-1 text-red"
            >
              <AdminIcon name="warning" className="h-3 w-3" /> dismiss
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-y border-ink/10 bg-ivory/60 font-pixel text-[8px] uppercase tracking-[.15em] text-ink/40">
                <th className="px-4 py-3 font-normal">product</th>
                <th className="px-3 py-3 font-normal">category</th>
                <th className="px-3 py-3 font-normal">price</th>
                <th className="px-3 py-3 font-normal">stock</th>
                <th className="px-3 py-3 font-normal">status</th>
                <th className="px-4 py-3 text-right font-normal">actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              <TableMessage
                loading={loading}
                error={!items.length ? error : ""}
                empty={!loading && !items.length}
                colSpan={6}
                onRetry={() => dispatch(fetchAdminProducts(filters))}
                emptyProps={{
                  icon: "box",
                  title: filters.search ? "no happy matches." : "the shelf is empty.",
                  description: filters.search
                    ? "Try another name, SKU or category."
                    : "Add your first product and it will show up here.",
                  action: (
                    <Link to="/admin/products/new" className={btnGhost}>
                      add a product
                    </Link>
                  ),
                }}
              />
              {items.map((product) => {
                const stock = stockLabel(product);
                return (
                  <tr key={product.id} className="transition hover:bg-ivory/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="h-11 w-11 shrink-0 rounded-xl border border-ink/10 bg-cream p-1.5">
                          <Photo
                            src={product.image}
                            alt=""
                            className="h-full w-full object-contain"
                          />
                        </span>
                        <span className="min-w-0">
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            className="block max-w-[240px] truncate text-xs font-bold text-ink hover:text-red"
                          >
                            {product.name}
                          </Link>
                          <span className="mt-0.5 block text-[10px] text-ink/40">{product.sku}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-full bg-ivory px-2.5 py-1 text-[10px] capitalize text-ink/55">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="block text-xs font-bold">{formatCurrency(product.price)}</span>
                      <span className="block text-[10px] text-ink/35 line-through">
                        {formatCurrency(product.mrp)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${stock.className}`}
                      >
                        {stock.text}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em] ${
                          product.active
                            ? "border-deep bg-red text-white"
                            : "border-ink/15 bg-ivory text-ink/45"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${product.active ? "bg-yellow" : "bg-ink/25"}`}
                        />
                        {product.active ? "live" : "hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/product/${product.id}`}
                          title="View in storefront"
                          aria-label={`View ${product.name} in storefront`}
                          className={btnIcon}
                        >
                          <AdminIcon name="external" className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          className={btnIcon}
                        >
                          <AdminIcon name="edit" className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => setDeleteTarget(product)}
                          className={`${btnIcon} hover:border-red hover:bg-red hover:text-white`}
                        >
                          <AdminIcon name="trash" className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination
          meta={meta}
          onPageChange={(page) => updateFilter({ page })}
        />
      </section>

      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="remove this happy thing?"
        description="This removes the product from the admin catalogue and the storefront."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className={btnGhost}>
              keep it
            </button>
            <button
              type="button"
              onClick={removeProduct}
              disabled={deleting}
              className={btnDanger}
            >
              <AdminIcon name="trash" className="h-3.5 w-3.5" />
              {deleting ? "removing…" : "yes, remove"}
            </button>
          </>
        }
      >
        <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-3">
          <span className="h-14 w-14 shrink-0 rounded-xl border border-ink/10 bg-cream p-2">
            <Photo src={deleteTarget?.image} alt="" className="h-full w-full object-contain" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-lg text-ink">{deleteTarget?.name}</p>
            <p className="text-[11px] text-ink/45">{deleteTarget?.sku}</p>
          </div>
        </div>
        <p className="mt-4 text-xs leading-5 text-ink/55">
          Existing orders keep their copy of this product, so past order history stays intact.
        </p>
      </AdminModal>
    </div>
  );
}
