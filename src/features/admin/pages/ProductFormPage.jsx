import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  clearSelectedProduct,
  createAdminProduct,
  fetchAdminProduct,
  updateAdminProduct,
} from "@/features/admin/store/productsSlice";
import { fetchAdminCategories } from "@/features/admin/store/categoriesSlice";
import { pushToast } from "@/features/admin/store/uiSlice";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { Field, Input, Select, Textarea } from "@/features/admin/components/Field";
import { adminCard, btnGhost, btnPrimary } from "@/features/admin/utils/styles";
import { KIND_OPTIONS, emptyProduct, formToProductPayload, productToForm } from "@/features/admin/utils/productForm";
import { formatCurrency } from "@/features/admin/utils/format";
import { Photo } from "@/shared/components/art/Art";
import catalog from "@/features/products/data/products.json";

const imageChoices = [
  ...new Map(
    catalog.map((product) => [product.image, { image: product.image, name: product.name }]),
  ).values(),
];

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Give this product a name.";
  if (!form.sku.trim()) errors.sku = "A SKU keeps your inventory tidy.";
  if (!form.category) errors.category = "Choose a category.";
  if (form.price === "" || Number(form.price) < 0) errors.price = "Enter a valid selling price.";
  if (form.mrp !== "" && Number(form.mrp) < Number(form.price)) {
    errors.mrp = "MRP must be at least the selling price.";
  }
  if (form.stock === "" || Number(form.stock) < 0) errors.stock = "Stock cannot be negative.";
  return errors;
}

export function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { saving } = useSelector((state) => state.adminProducts);
  const categories = useSelector((state) => state.adminCategories.items);
  const [form, setForm] = useState(emptyProduct);
  const [errors, setErrors] = useState({});
  const [loadingForm, setLoadingForm] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!categories.length) dispatch(fetchAdminCategories());
  }, [categories.length, dispatch]);

  useEffect(() => {
    if (!isEdit) {
      dispatch(clearSelectedProduct());
      setForm({ ...emptyProduct, category: categories[0]?.name || "" });
      setLoadingForm(false);
      return undefined;
    }

    let active = true;
    setLoadingForm(true);
    setLoadError("");
    dispatch(fetchAdminProduct(id))
      .unwrap()
      .then((product) => {
        if (active) setForm(productToForm(product));
      })
      .catch((nextError) => {
        if (active) setLoadError(nextError);
      })
      .finally(() => {
        if (active) setLoadingForm(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit, dispatch]);

  useEffect(() => {
    if (!isEdit && !form.category && categories.length) {
      setForm((current) => ({ ...current, category: categories[0].name }));
    }
  }, [categories, form.category, isEdit]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
    if (submitError) setSubmitError("");
  };

  const previewPrice = useMemo(() => Number(form.price) || 0, [form.price]);
  const previewMrp = useMemo(() => Number(form.mrp) || 0, [form.mrp]);
  const discount =
    previewMrp > previewPrice && previewPrice > 0
      ? Math.round(((previewMrp - previewPrice) / previewMrp) * 100)
      : 0;

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    setSubmitError("");
    if (Object.keys(nextErrors).length) {
      document.querySelector("[data-product-form]")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const payload = formToProductPayload(form);
    try {
      if (isEdit) {
        await dispatch(updateAdminProduct({ id, payload })).unwrap();
        dispatch(pushToast({ message: `${payload.name} was updated.` }));
      } else {
        await dispatch(createAdminProduct(payload)).unwrap();
        dispatch(pushToast({ message: `${payload.name} was added to the shelf.` }));
      }
      navigate("/admin/products");
    } catch (nextError) {
      setSubmitError(nextError);
      dispatch(pushToast({ message: nextError, type: "error" }));
    }
  };

  if (loadingForm) {
    return (
      <div className="space-y-5">
        <div className="h-20 animate-pulse rounded-2xl bg-white/60" />
        <div className="grid gap-4 xl:grid-cols-[1.5fr_.5fr]">
          <div className="h-[620px] animate-pulse rounded-2xl bg-white/60" />
          <div className="h-80 animate-pulse rounded-2xl bg-white/60" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={`${adminCard} flex flex-col items-center px-5 py-20 text-center`}>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red/10 text-red">
          <AdminIcon name="warning" className="h-5 w-5" />
        </span>
        <p className="mt-4 font-display text-2xl">this product went missing.</p>
        <p className="mt-2 max-w-sm text-sm text-ink/55">{loadError}</p>
        <div className="mt-5 flex gap-2">
          <Link to="/admin/products" className={btnGhost}>
            back to products
          </Link>
          <button
            type="button"
            onClick={() => {
              setLoadError("");
              setLoadingForm(true);
              dispatch(fetchAdminProduct(id))
                .unwrap()
                .then((product) => setForm(productToForm(product)))
                .catch((nextError) => setLoadError(nextError))
                .finally(() => setLoadingForm(false));
            }}
            className={btnPrimary}
          >
            try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="catalogue"
        title={isEdit ? "tune this product" : "add a happy thing"}
        description={
          isEdit
            ? "Small details make the shelf feel like craftestic creator. Everything saves straight to the storefront."
            : "A few thoughtful details and it is ready for the shelf."
        }
        actions={
          <>
            <Link to="/admin/products" className={btnGhost}>
              <AdminIcon name="arrowLeft" className="h-4 w-4" />
              back
            </Link>
            {isEdit && (
              <Link to={`/product/${id}`} className={btnGhost}>
                <AdminIcon name="external" className="h-4 w-4" />
                view live
              </Link>
            )}
            <button type="submit" form="product-form" disabled={saving} className={btnPrimary}>
              <AdminIcon name="check" className="h-4 w-4" />
              {saving ? "saving…" : isEdit ? "save changes" : "add product"}
            </button>
          </>
        }
      />

      {submitError && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red bg-red/5 px-4 py-3 text-xs font-semibold text-red"
        >
          <AdminIcon name="warning" className="h-4 w-4" />
          {submitError}
        </p>
      )}

      <form id="product-form" data-product-form onSubmit={submit} noValidate>
        <div className="grid gap-4 xl:grid-cols-[1.5fr_.5fr]">
          <div className="space-y-4">
            <section className={`${adminCard} p-5`}>
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-butter text-ink">
                  <AdminIcon name="sparkle" className="h-3.5 w-3.5" />
                </span>
                <h2 className="font-display text-xl">the basics</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="product name" required error={errors.name} className="sm:col-span-2">
                  <Input
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="e.g. butter bear keychain"
                  />
                </Field>
                <Field label="sku" required error={errors.sku} hint="a tiny unique code for stock">
                  <Input
                    value={form.sku}
                    onChange={(event) => update("sku", event.target.value)}
                    placeholder="POP-KC-001"
                  />
                </Field>
                <Field label="category" required error={errors.category}>
                  <Select
                    value={form.category}
                    onChange={(event) => update("category", event.target.value)}
                  >
                    <option value="">choose a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="little note" hint="the short line under the name">
                  <Input
                    value={form.note}
                    onChange={(event) => update("note", event.target.value)}
                    placeholder="a soft little friend"
                  />
                </Field>
                <Field label="badge" hint="optional, like new or bestseller">
                  <Input
                    value={form.badge}
                    onChange={(event) => update("badge", event.target.value)}
                    placeholder="bestseller"
                  />
                </Field>
                <Field label="shape" hint="used for the little doodle on the card">
                  <Select value={form.kind} onChange={(event) => update("kind", event.target.value)}>
                    {KIND_OPTIONS.map((kind) => (
                      <option key={kind} value={kind}>
                        {kind}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            </section>

            <section className={`${adminCard} p-5`}>
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pink text-ink">
                  <AdminIcon name="rupee" className="h-3.5 w-3.5" />
                </span>
                <h2 className="font-display text-xl">price & stock</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="selling price" required error={errors.price}>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(event) => update("price", event.target.value)}
                    placeholder="499"
                  />
                </Field>
                <Field label="mrp" error={errors.mrp} hint="the compare-at price">
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={form.mrp}
                    onChange={(event) => update("mrp", event.target.value)}
                    placeholder="699"
                  />
                </Field>
                <Field label="stock on hand" required error={errors.stock}>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(event) => update("stock", event.target.value)}
                    placeholder="24"
                  />
                </Field>
                <Field label="low stock alert" hint="warn when stock reaches this number">
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={form.lowStockThreshold}
                    onChange={(event) => update("lowStockThreshold", event.target.value)}
                  />
                </Field>
              </div>
            </section>

            <section className={`${adminCard} p-5`}>
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream text-ink">
                  <AdminIcon name="box" className="h-3.5 w-3.5" />
                </span>
                <h2 className="font-display text-xl">the look</h2>
              </div>
              <div className="grid gap-4">
                <Field label="product photo" hint="Choose a photo already in this shop’s catalogue, or enter another image path below.">
                  <Select
                    aria-label="Choose an existing product photo"
                    value={imageChoices.some((choice) => choice.image === form.image) ? form.image : ""}
                    onChange={(event) => event.target.value && update("image", event.target.value)}
                  >
                    <option value="">keep current image</option>
                    {imageChoices.map((choice) => (
                      <option key={choice.image} value={choice.image}>
                        {choice.name}
                      </option>
                    ))}
                  </Select>
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-ink/10 bg-ivory/60 p-3">
                    <span className="h-16 w-16 shrink-0 rounded-lg border border-ink/10 bg-white p-1.5">
                      <Photo src={form.image} alt={form.name ? `${form.name} product photo` : "Selected product photo"} className="h-full w-full object-contain" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-ink">photo preview</span>
                      <span className="mt-1 block break-all text-[10px] text-ink/45">{form.image}</span>
                    </span>
                  </div>
                </Field>
                <Field label="image path or URL" hint="Use a project image path or a URL to an image you have permission to use.">
                  <Input
                    value={form.image}
                    onChange={(event) => update("image", event.target.value)}
                    placeholder="/images/craftestic/164812.png"
                  />
                </Field>
                <Field label="description" hint="tell the story in a sentence or two">
                  <Textarea
                    value={form.description}
                    onChange={(event) => update("description", event.target.value)}
                    placeholder="A tiny companion for desks, bags and pockets…"
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="highlights" hint="one per line">
                    <Textarea
                      value={form.highlightsText}
                      onChange={(event) => update("highlightsText", event.target.value)}
                      placeholder={"soft enamel finish\nhand-finished in small batches"}
                    />
                  </Field>
                  <Field label="details" hint="one per line, formatted as label | value">
                    <Textarea
                      value={form.detailsText}
                      onChange={(event) => update("detailsText", event.target.value)}
                      placeholder={"Material | zinc alloy\nSize | 4 cm"}
                    />
                  </Field>
                </div>
                <Field label="shipping note">
                  <Input
                    value={form.shipping}
                    onChange={(event) => update("shipping", event.target.value)}
                    placeholder="ships in 1–2 working days from your studio"
                  />
                </Field>
                <Field label="customization options (JSON)" hint="Groups support single-select, multi-select, quantity-per-item, text, image-upload, and date types.">
                  <Textarea
                    value={form.customizationOptionsText}
                    onChange={(event) => update("customizationOptionsText", event.target.value)}
                    placeholder={'[{"id":"ribbon","label":"Ribbon colour","type":"single-select","required":true,"choices":[{"name":"Blush","priceDelta":0}]}]'}
                  />
                </Field>
              </div>
            </section>

            <section className={`${adminCard} p-5`}>
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ivory text-ink">
                  <AdminIcon name="eye" className="h-3.5 w-3.5" />
                </span>
                <h2 className="font-display text-xl">a little extra</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="rating" hint="0 to 5, shown on the storefront">
                  <Input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={(event) => update("rating", event.target.value)}
                  />
                </Field>
                <Field label="review count">
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={form.reviews}
                    onChange={(event) => update("reviews", event.target.value)}
                  />
                </Field>
              </div>
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-ivory/60 p-4">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) => update("active", event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#E57F9A]"
                />
                <span>
                  <span className="block text-xs font-bold text-ink">show on the storefront</span>
                  <span className="mt-0.5 block text-[11px] leading-5 text-ink/45">
                    Turn this off to hide the product without deleting it.
                  </span>
                </span>
              </label>
            </section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-5 xl:self-start">
            <section className={`${adminCard} overflow-hidden`}>
              <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
                <h2 className="font-display text-lg">storefront preview</h2>
                {form.active ? (
                  <span className="rounded-full border border-deep bg-red px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.1em] text-white">
                    live
                  </span>
                ) : (
                  <span className="rounded-full border border-ink/15 bg-ivory px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.1em] text-ink/45">
                    hidden
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="relative overflow-hidden rounded-2xl border border-ink/15 bg-cream p-5">
                  {discount > 0 && (
                    <span className="absolute left-3 top-3 rounded-full border border-ink bg-yellow px-2 py-0.5 text-[9px] font-bold uppercase text-ink">
                      {discount}% off
                    </span>
                  )}
                  {form.badge && (
                    <span className="absolute right-3 top-3 rounded-full border border-ink/15 bg-white px-2 py-0.5 text-[9px] font-semibold text-ink/60">
                      {form.badge}
                    </span>
                  )}
                  <div className="mx-auto h-32 w-32">
                    <Photo src={form.image} alt="" className="h-full w-full object-contain" />
                  </div>
                </div>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[.14em] text-red">
                  {form.category || "category"}
                </p>
                <h3 className="mt-1 font-display text-xl leading-tight text-ink">
                  {form.name || "your product name"}
                </h3>
                <p className="mt-1 text-xs text-ink/45">{form.note || "a little note"}</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-2xl text-red">{formatCurrency(previewPrice)}</span>
                  {previewMrp > previewPrice && (
                    <span className="text-xs text-ink/35 line-through">
                      {formatCurrency(previewMrp)}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3 text-[11px]">
                  <span className="text-ink/45">
                    {Number(form.stock) > 0 ? `${Number(form.stock)} in stock` : "out of stock"}
                  </span>
                  <span className="font-semibold capitalize text-ink/60">{form.kind}</span>
                </div>
              </div>
            </section>

            <section className={`${adminCard} p-4`}>
              <h2 className="font-display text-lg">ready to save?</h2>
              <p className="mt-1 text-[11px] leading-5 text-ink/45">
                Changes appear on the storefront right away.
              </p>
              <button type="submit" disabled={saving} className={`${btnPrimary} mt-3 w-full`}>
                <AdminIcon name="check" className="h-4 w-4" />
                {saving ? "saving…" : isEdit ? "save changes" : "add product"}
              </button>
              <Link to="/admin/products" className={`${btnGhost} mt-2 w-full`}>
                cancel
              </Link>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}
