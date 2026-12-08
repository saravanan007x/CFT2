import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import catalog from "@/features/products/data/products.json";
import { adminApi } from "@/features/admin/api/adminApi";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { PageHeader } from "@/features/admin/components/PageHeader";
import { Field, Input, Select, Textarea } from "@/features/admin/components/Field";
import { Photo } from "@/shared/components/art/Art";
import { adminCard, btnDanger, btnGhost, btnPrimary } from "@/features/admin/utils/styles";

const freshForm = () => ({
  title: "",
  eyebrow: "",
  description: "",
  poster: "",
  startsAt: "",
  endsAt: "",
  live: false,
  products: [],
});

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function eventState(event) {
  if (!event.live) return "draft";
  if (event.startsAt && new Date(event.startsAt) > new Date()) return "scheduled";
  if (event.endsAt && new Date(event.endsAt) < new Date()) return "ended";
  return "live";
}

function compressPoster(file) {
  if (!file?.type?.startsWith("image/")) return Promise.reject(new Error("Choose an image file for the poster."));
  return new Promise((resolve, reject) => {
    const source = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 1400 / image.width, 1000 / image.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(source);
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error("Could not prepare this poster image."));
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read this poster image."));
        reader.readAsDataURL(blob);
      }, "image/jpeg", 0.82);
    };
    image.onerror = () => { URL.revokeObjectURL(source); reject(new Error("Could not open this poster image.")); };
    image.src = source;
  });
}

export function EventsPage() {
  const [events, setEvents] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(freshForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const imageChoices = useMemo(
    () => [...new Map([...catalog, ...products].filter((item) => item.image).map((item) => [item.image, item.name])).entries()],
    [products],
  );

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [nextEvents, nextProducts] = await Promise.all([
        adminApi.events.list(),
        adminApi.storefront.list(),
      ]);
      setEvents(nextEvents);
      setProducts(nextProducts.filter((product) => product.active !== false));
    } catch (nextError) {
      setError(nextError.message || "Could not load event campaigns.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startNew = () => {
    setEditing(null);
    setForm(freshForm());
    setError("");
    setNotice("");
  };

  const editEvent = (event) => {
    setEditing(event.id);
    setForm({
      title: event.title || "",
      eyebrow: event.eyebrow || "",
      description: event.description || "",
      poster: event.poster || "",
      startsAt: toDateInput(event.startsAt),
      endsAt: toDateInput(event.endsAt),
      live: Boolean(event.live),
      products: (event.products || []).map((offer) => ({ ...offer })),
    });
    setError("");
    setNotice("");
    document.getElementById("event-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = { ...form, startsAt: form.startsAt || "", endsAt: form.endsAt || "" };
    try {
      if (editing) await adminApi.events.update(editing, payload);
      else await adminApi.events.create(payload);
      setNotice(form.live
        ? form.startsAt && new Date(form.startsAt) > new Date()
          ? "Event saved and scheduled for its start date."
          : "Event saved. Its offer is live in the storefront."
        : "Event saved as a draft.");
      setEditing(null);
      setForm(freshForm());
      await load();
    } catch (nextError) {
      setError(nextError.message || "Could not save this event.");
    } finally {
      setSaving(false);
    }
  };

  const addOffer = () => {
    const available = products.find((product) => !form.products.some((offer) => offer.productId === product.id));
    if (!available) return;
    update("products", [...form.products, { productId: available.id, offerPrice: Math.max(1, Math.floor(available.price * 0.9)) }]);
  };

  const updateOffer = (index, key, value) => {
    update("products", form.products.map((offer, offerIndex) => offerIndex === index ? { ...offer, [key]: value } : offer));
  };

  const uploadPoster = async (file) => {
    if (!file) return;
    setError("");
    try {
      update("poster", await compressPoster(file));
    } catch (nextError) {
      setError(nextError.message || "Could not load this poster.");
    }
  };

  const removeEvent = async (event) => {
    if (!window.confirm(`Delete “${event.title}”?`)) return;
    try {
      await adminApi.events.remove(event.id);
      setEvents((current) => current.filter((item) => item.id !== event.id));
      setNotice("Event deleted.");
    } catch (nextError) {
      setError(nextError.message || "Could not delete this event.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="seasonal campaigns"
        title="event banners & offers"
        description="Create a festival poster, choose the products on sale and publish the campaign to the shop. Only one campaign can be live at a time."
        actions={<button type="button" onClick={startNew} className={btnPrimary}><AdminIcon name="plus" className="h-4 w-4" /> new event</button>}
      />

      {notice && <p role="status" className="rounded-xl border border-[#e7b6c3] bg-pink px-4 py-3 text-sm text-ink">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-red/20 bg-red/5 px-4 py-3 text-sm text-red">{error}</p>}

      <section className={`${adminCard} overflow-hidden`}>
        <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-4 sm:px-5">
          <div><h2 className="font-display text-xl">your event campaigns</h2><p className="mt-1 text-xs text-ink/50">A live campaign appears below the homepage hero.</p></div>
          <span className="rounded-full bg-butter px-3 py-1 text-xs font-semibold">{events.length} total</span>
        </div>
        {loading ? <p className="p-8 text-sm text-ink/50">Loading events…</p> : events.length ? (
          <div className="divide-y divide-ink/10">
            {events.map((event) => {
              const status = eventState(event);
              return <article key={event.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-butter sm:w-36">
                  <Photo src={event.poster} alt={`${event.title} poster`} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{event.title}</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${status === "live" ? "bg-[#e7f4e8] text-[#27613a]" : "bg-ivory text-ink/55"}`}>{status}</span></div>
                  <p className="mt-1 text-xs text-ink/55">{event.products?.length || 0} sale products · {event.slug}</p>
                  <p className="mt-1 truncate text-xs text-ink/40">{event.startsAt ? new Date(event.startsAt).toLocaleString() : "Starts immediately"}{event.endsAt ? ` – ${new Date(event.endsAt).toLocaleString()}` : " · no end date"}</p>
                  {status === "live" && <Link className="mt-2 inline-block text-xs font-semibold text-red underline" to={`/event/${event.slug}`} target="_blank">preview live event</Link>}
                </div>
                <div className="flex shrink-0 gap-2"><button type="button" className={btnGhost} onClick={() => editEvent(event)}>edit</button><button type="button" className={btnDanger} onClick={() => removeEvent(event)}>delete</button></div>
              </article>;
            })}
          </div>
        ) : <div className="px-5 py-12 text-center"><p className="font-display text-2xl">no event banners yet</p><p className="mt-2 text-sm text-ink/50">Create a Pongal, Deepavali or New Year campaign to feature it on the storefront.</p><button type="button" onClick={startNew} className={`${btnPrimary} mt-5`}>create your first event</button></div>}
      </section>

      <section id="event-editor" className={`${adminCard} scroll-mt-24 p-4 sm:p-6`}>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><p className="font-pixel text-[9px] uppercase tracking-[.2em] text-red">campaign editor</p><h2 className="mt-1 font-display text-2xl">{editing ? "edit your event" : "create an event"}</h2><p className="mt-1 text-xs text-ink/50">Use your poster image path or an image URL you have permission to use.</p></div>{editing && <button type="button" className={btnGhost} onClick={startNew}>new event</button>}</div>
        <form onSubmit={save} className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="event name" required><Input required value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Pongal celebrations" /></Field>
              <Field label="small banner label"><Input value={form.eyebrow} onChange={(e) => update("eyebrow", e.target.value)} placeholder="PONGAL SPECIAL" /></Field>
              <Field label="starts at"><Input type="datetime-local" value={form.startsAt} onChange={(e) => update("startsAt", e.target.value)} /></Field>
              <Field label="ends at"><Input type="datetime-local" value={form.endsAt} onChange={(e) => update("endsAt", e.target.value)} /></Field>
            </div>
            <Field label="event message"><Textarea rows={3} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Celebrate the season with thoughtful handmade gifts and special prices." /></Field>
            <Field label="poster image path or URL" required hint="Choose a catalogue photo, or paste the path/URL for your event poster.">
              <Input required value={form.poster} onChange={(e) => update("poster", e.target.value)} placeholder="/images/events/pongal-poster.jpg" />
              <input type="file" accept="image/*" aria-label="Upload event poster image" onChange={(e) => uploadPoster(e.target.files?.[0])} className="mt-2 block w-full text-xs text-ink/55 file:mr-3 file:min-h-10 file:rounded-full file:border file:border-ink/20 file:bg-white file:px-4 file:text-xs file:font-semibold" />
              <Select className="mt-2" value={imageChoices.some(([image]) => image === form.poster) ? form.poster : ""} onChange={(e) => e.target.value && update("poster", e.target.value)}>
                <option value="">choose an existing shop photo</option>{imageChoices.map(([image, name]) => <option key={image} value={image}>{name}</option>)}
              </Select>
            </Field>
            {form.poster && <div className="h-40 overflow-hidden rounded-xl border border-ink/10 bg-butter sm:h-52"><Photo src={form.poster} alt="Event poster preview" className="h-full w-full object-cover" /></div>}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">products on offer</h3><p className="mt-1 text-xs text-ink/50">Sale price must be below the regular price.</p></div><button type="button" onClick={addOffer} disabled={form.products.length >= products.length} className={btnGhost}><AdminIcon name="plus" className="h-3.5 w-3.5" /> add product</button></div>
            {!form.products.length && <p className="rounded-xl border border-dashed border-ink/20 p-5 text-center text-xs text-ink/45">Add a product and its event offer price.</p>}
            {form.products.map((offer, index) => {
              const product = products.find((item) => item.id === offer.productId);
              return <div key={`${offer.productId}-${index}`} className="grid gap-3 rounded-xl border border-ink/10 bg-ivory/60 p-3 sm:grid-cols-[minmax(0,1fr)_120px_auto] sm:items-end">
                <Field label="product"><Select value={offer.productId} onChange={(e) => {
                  const next = products.find((item) => item.id === e.target.value);
                  update("products", form.products.map((item, offerIndex) => offerIndex === index
                    ? { ...item, productId: e.target.value, offerPrice: next ? Math.max(1, Math.floor(next.price * 0.9)) : "" }
                    : item));
                }}>{products.filter((item) => item.id === offer.productId || !form.products.some((other, otherIndex) => otherIndex !== index && other.productId === item.id)).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select><span className="mt-1 block text-[10px] text-ink/45">Regular {product ? `₹${product.price}` : "—"}</span></Field>
                <Field label="offer price"><Input required type="number" min="1" max={product ? product.price - 1 : undefined} value={offer.offerPrice} onChange={(e) => updateOffer(index, "offerPrice", e.target.value)} /></Field>
                <button type="button" aria-label="Remove product offer" className={btnDanger} onClick={() => update("products", form.products.filter((_, offerIndex) => offerIndex !== index))}>remove</button>
              </div>;
            })}
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-butter/60 p-4">
              <input type="checkbox" checked={form.live} onChange={(e) => update("live", e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#E57F9A]" />
              <span><span className="block text-xs font-bold">publish this event</span><span className="mt-1 block text-[11px] leading-5 text-ink/50">The banner and discounted prices appear when the campaign is within its date range. Publishing replaces any other live event.</span></span>
            </label>
            <div className="flex flex-wrap gap-2"><button disabled={saving} className={btnPrimary}><AdminIcon name="check" className="h-4 w-4" />{saving ? "saving…" : editing ? "save event" : "create event"}</button><button type="button" onClick={startNew} className={btnGhost}>clear form</button></div>
          </div>
        </form>
      </section>
    </div>
  );
}
