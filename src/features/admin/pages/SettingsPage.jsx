import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearSettingsError,
  fetchAdminSettings,
  updateAdminSettings,
} from "@/features/admin/store/settingsSlice";
import { pushToast } from "@/features/admin/store/uiSlice";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { Field, Input, Textarea } from "@/features/admin/components/Field";
import { adminCard, btnGhost, btnPrimary } from "@/features/admin/utils/styles";
import { formatCurrency } from "@/features/admin/utils/format";

const EMPTY = {
  storeName: "",
  tagline: "",
  whatsappNumber: "",
  email: "",
  instagram: "",
  city: "",
  shippingText: "",
  announcement: "",
  freeShippingThreshold: 0,
  shippingFee: 0,
  orderPrefix: "",
};

export function SettingsPage() {
  const dispatch = useDispatch();
  const { data, loading, saving, error } = useSelector((state) => state.adminSettings);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    dispatch(fetchAdminSettings());
  }, [dispatch]);

  useEffect(() => {
    if (data) setForm({ ...EMPTY, ...data });
  }, [data]);

  const change = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setFormError("");
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.storeName.trim()) {
      setFormError("The store needs a name.");
      return;
    }
    try {
      await dispatch(
        updateAdminSettings({
          ...form,
          storeName: form.storeName.trim(),
          whatsappNumber: String(form.whatsappNumber).replace(/\D/g, ""),
          freeShippingThreshold: Math.max(0, Number(form.freeShippingThreshold) || 0),
          shippingFee: Math.max(0, Number(form.shippingFee) || 0),
        }),
      ).unwrap();
      dispatch(pushToast({ message: "Store settings saved." }));
    } catch (nextError) {
      setFormError(nextError);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-ink/45">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-red/30 border-t-red" />
        loading the back office…
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <PageHeader
        eyebrow="the fine print"
        title="settings"
        description="The words, numbers and links that power the storefront."
        actions={
          <button type="submit" disabled={saving} className={btnPrimary}>
            <AdminIcon name="check" className="h-4 w-4" />
            {saving ? "saving…" : "save settings"}
          </button>
        }
      />

      {(formError || error) && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red bg-red/5 px-4 py-3 text-xs font-semibold text-red">
          <span className="flex items-center gap-2">
            <AdminIcon name="warning" className="h-4 w-4" />
            {formError || error}
          </span>
          <button type="button" onClick={() => (setFormError(""), dispatch(clearSettingsError()))}>
            dismiss
          </button>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.4fr_.85fr]">
        <div className="space-y-4">
          <section className={`${adminCard} p-5`}>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-butter text-ink/60">
                <AdminIcon name="sparkle" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-xl">store identity</h2>
                <p className="text-[11px] text-ink/40">How craftestic creator introduces itself.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="store name" required>
                <Input value={form.storeName} onChange={change("storeName")} placeholder="Craftestic Creator" />
              </Field>
              <Field label="city">
                <Input value={form.city} onChange={change("city")} placeholder="India" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="tagline" hint="shown under the logo and in the footer">
                  <Input
                    value={form.tagline}
                    onChange={change("tagline")}
                    placeholder="cute finds, happy minds."
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className={`${adminCard} p-5`}>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pink text-ink/60">
                <AdminIcon name="phone" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-xl">contact</h2>
                <p className="text-[11px] text-ink/40">Where customers reach a real human.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="whatsapp number" hint="country code + number, no spaces">
                <Input
                  value={form.whatsappNumber}
                  onChange={change("whatsappNumber")}
                  placeholder="91XXXXXXXXXX (replace with shop number)"
                  inputMode="tel"
                />
              </Field>
              <Field label="email">
                <Input
                  type="email"
                  value={form.email}
                  onChange={change("email")}
                  placeholder="[email placeholder]"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="instagram handle">
                  <Input
                    value={form.instagram}
                    onChange={change("instagram")}
                    placeholder="@craftestic_creator"
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className={`${adminCard} p-5`}>
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-ink/60">
                <AdminIcon name="bag" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-xl">shipping & orders</h2>
                <p className="text-[11px] text-ink/40">Applied at checkout and on order records.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="free shipping above">
                <Input
                  type="number"
                  min="0"
                  value={form.freeShippingThreshold}
                  onChange={change("freeShippingThreshold")}
                />
              </Field>
              <Field label="shipping fee">
                <Input
                  type="number"
                  min="0"
                  value={form.shippingFee}
                  onChange={change("shippingFee")}
                />
              </Field>
              <Field label="order id prefix" hint="e.g. CC gives CC-1047">
                <Input value={form.orderPrefix} onChange={change("orderPrefix")} placeholder="PP" />
              </Field>
              <Field label="shipping note">
                <Input
                  value={form.shippingText}
                  onChange={change("shippingText")}
                  placeholder="Made to order; please allow 3–5 days"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="announcement bar" hint="one short line, shown above the navbar">
                  <Textarea
                    rows={2}
                    value={form.announcement}
                    onChange={change("announcement")}
                    placeholder="free shipping on orders above ₹999 ✨"
                  />
                </Field>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-ink bg-white">
            <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
              <span className="font-pixel text-[8px] uppercase tracking-[.16em] text-ink/40">
                live preview
              </span>
              <span className="rounded-full bg-butter px-2 py-0.5 text-[9px] font-bold text-ink/60">
                storefront
              </span>
            </div>
            <div className="bg-red px-4 py-2 text-center font-pixel text-[8px] uppercase tracking-[.14em] text-white">
              {form.announcement || "add an announcement to see it here"}
            </div>
            <div className="space-y-3 p-4">
              <div className="flex items-baseline justify-between">
                <p className="font-display text-3xl text-red">{form.storeName || "craftestic creator"}</p>
                <span className="text-[10px] text-ink/35">cart · 0</span>
              </div>
              <p className="font-hand text-lg text-ink/60">{form.tagline || "your tagline here"}</p>
              <div className="h-px bg-ink/10" />
              <p className="text-[11px] leading-5 text-ink/50">
                {form.shippingText || "shipping note appears here."}
              </p>
              <div className="rounded-xl bg-ivory p-3">
                <p className="text-[9px] font-bold uppercase tracking-[.12em] text-ink/35">
                  checkout maths
                </p>
                <div className="mt-2 space-y-1 text-[11px] text-ink/55">
                  <div className="flex justify-between">
                    <span>shipping fee</span>
                    <strong className="text-ink">{formatCurrency(form.shippingFee)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>free above</span>
                    <strong className="text-ink">
                      {formatCurrency(form.freeShippingThreshold)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>order id</span>
                    <strong className="text-ink">
                      {(form.orderPrefix || "PP").toUpperCase()}-1047
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-ink bg-butter p-5">
            <AdminIcon name="warning" className="h-5 w-5 text-ink/60" />
            <h2 className="mt-2 font-display text-lg leading-tight">changes are mock-only for now</h2>
            <p className="mt-1.5 text-[11px] leading-5 text-ink/60">
              These values are stored in this browser until the Laravel settings endpoint is
              connected.
            </p>
          </section>

          <button type="submit" disabled={saving} className={`${btnPrimary} w-full justify-center`}>
            <AdminIcon name="check" className="h-4 w-4" />
            {saving ? "saving…" : "save settings"}
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...EMPTY, ...data })}
            className={`${btnGhost} w-full justify-center`}
          >
            reset unsaved changes
          </button>
        </aside>
      </div>
    </form>
  );
}
