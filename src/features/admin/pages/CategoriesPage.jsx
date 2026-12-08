import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  clearCategoriesError,
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from "@/features/admin/store/categoriesSlice";
import { pushToast } from "@/features/admin/store/uiSlice";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { AdminModal } from "@/features/admin/components/AdminModal";
import { Field, Input } from "@/features/admin/components/Field";
import { EmptyState } from "@/features/admin/components/TableState";
import { adminCard, btnDanger, btnGhost, btnIcon, btnPrimary } from "@/features/admin/utils/styles";

export function CategoriesPage() {
  const dispatch = useDispatch();
  const { items, loading, saving, error } = useSelector((state) => state.adminCategories);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", order: "" });
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminCategories());
  }, [dispatch]);

  const openCreate = () => {
    setModal({ mode: "create" });
    setForm({ name: "", order: String(items.length + 1) });
    setFormError("");
  };

  const openEdit = (category) => {
    setModal({ mode: "edit", category });
    setForm({ name: category.name, order: String(category.order) });
    setFormError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) {
      setFormError("Give the category a name.");
      return;
    }

    const payload = { name, order: Number(form.order) || undefined };
    try {
      if (modal.mode === "edit") {
        await dispatch(updateAdminCategory({ id: modal.category.id, payload })).unwrap();
        dispatch(pushToast({ message: `${name} was updated.` }));
      } else {
        await dispatch(createAdminCategory(payload)).unwrap();
        dispatch(pushToast({ message: `${name} was added.` }));
      }
      setModal(null);
    } catch (nextError) {
      setFormError(nextError);
    }
  };

  const removeCategory = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteAdminCategory(deleteTarget.id)).unwrap();
      dispatch(pushToast({ message: `${deleteTarget.name} was removed.` }));
      setDeleteTarget(null);
    } catch (nextError) {
      dispatch(pushToast({ message: nextError, type: "error" }));
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="the little tribes"
        title="categories"
        description="Group products into the collections people browse on the storefront."
        actions={
          <button type="button" onClick={openCreate} className={btnPrimary}>
            <AdminIcon name="plus" className="h-4 w-4" />
            new category
          </button>
        }
      />

      {error && (
        <button
          type="button"
          onClick={() => dispatch(clearCategoriesError())}
          className="flex items-center gap-2 rounded-xl border border-red bg-red/5 px-4 py-2.5 text-xs font-semibold text-red"
        >
          <AdminIcon name="warning" className="h-4 w-4" />
          {error} · dismiss
        </button>
      )}

      <div className="grid gap-3 lg:grid-cols-[1.2fr_.8fr]">
        <section className={`${adminCard} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <div>
              <h2 className="font-display text-xl">all categories</h2>
              <p className="text-xs text-ink/45">order controls how they appear in the shop</p>
            </div>
            <span className="rounded-full border border-ink/10 bg-ivory px-3 py-1 text-[10px] font-bold text-ink/50">
              {items.length}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 px-5 py-16 text-sm text-ink/50">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-red/30 border-t-red" />
              loading categories…
            </div>
          ) : !items.length ? (
            <EmptyState
              icon="tag"
              title="no categories yet."
              description="Add a collection like keychains, plushies or stationery to get started."
              action={
                <button type="button" onClick={openCreate} className={btnGhost}>
                  add the first one
                </button>
              }
            />
          ) : (
            <ul className="divide-y divide-ink/5">
              {items.map((category) => (
                <li key={category.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-butter font-pixel text-[9px] text-ink/60">
                    {String(category.order).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{category.name}</p>
                    <p className="text-[10px] text-ink/40">
                      {category.productCount} product{category.productCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    aria-label={`Edit ${category.name}`}
                    className={btnIcon}
                  >
                    <AdminIcon name="edit" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(category)}
                    aria-label={`Delete ${category.name}`}
                    className={`${btnIcon} hover:border-red hover:bg-red hover:text-white`}
                  >
                    <AdminIcon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-ink bg-red p-5 text-white">
            <AdminIcon name="tag" className="h-6 w-6 text-yellow" />
            <h2 className="mt-3 font-display text-2xl leading-tight">keep it small & happy.</h2>
            <p className="mt-2 text-xs leading-6 text-white/70">
              Five to eight categories is usually plenty. If a category still has products, move
              them first before deleting it.
            </p>
            <Link
              to="/admin/products"
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-yellow hover:underline"
            >
              manage products <AdminIcon name="arrow" className="h-3.5 w-3.5" />
            </Link>
          </section>

          <section className={`${adminCard} p-5`}>
            <h2 className="font-display text-lg">naming tip</h2>
            <p className="mt-1 text-[11px] leading-6 text-ink/50">
              Use the words customers would search for. Short, sweet and lowercase looks best in
              the storefront filters.
            </p>
          </section>
        </aside>
      </div>

      <AdminModal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "rename this category" : "add a category"}
        description="This updates the storefront collection labels."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setModal(null)} className={btnGhost}>
              cancel
            </button>
            <button type="submit" form="category-form" disabled={saving} className={btnPrimary}>
              {saving ? "saving…" : modal?.mode === "edit" ? "save changes" : "add category"}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={submit} className="space-y-4">
          {formError && (
            <p className="flex items-center gap-2 rounded-xl border border-red bg-red/5 px-3 py-2.5 text-[11px] font-semibold text-red">
              <AdminIcon name="warning" className="h-4 w-4" />
              {formError}
            </p>
          )}
          <Field label="category name" required>
            <Input
              autoFocus
              value={form.name}
              onChange={(event) => {
                setForm((current) => ({ ...current, name: event.target.value }));
                setFormError("");
              }}
              placeholder="e.g. keychains"
            />
          </Field>
          <Field label="display order" hint="lower numbers appear first">
            <Input
              type="number"
              min="1"
              value={form.order}
              onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))}
            />
          </Field>
          {modal?.mode === "edit" && (
            <p className="rounded-xl border border-ink/10 bg-ivory/60 px-3 py-2.5 text-[11px] leading-5 text-ink/50">
              Renaming a category also updates every product inside it.
            </p>
          )}
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="remove this category?"
        description="Only empty categories can be removed."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className={btnGhost}>
              keep it
            </button>
            <button type="button" onClick={removeCategory} disabled={saving} className={btnDanger}>
              {saving ? "removing…" : "remove category"}
            </button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink/60">
          <strong className="text-ink">{deleteTarget?.name}</strong> currently has{" "}
          {deleteTarget?.productCount} product{deleteTarget?.productCount === 1 ? "" : "s"}. Move
          them to another category before deleting.
        </p>
      </AdminModal>
    </div>
  );
}
