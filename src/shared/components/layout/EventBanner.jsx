import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "@/features/admin/api/adminApi";
import { wrap } from "@/shared/utils/site";
import { Photo } from "@/shared/components/art/Art";

export function EventBanner() {
  const [event, setEvent] = useState(null);

  useEffect(() => {
    let active = true;
    adminApi.storefront.events()
      .then((items) => { if (active) setEvent(items[0] || null); })
      .catch(() => { if (active) setEvent(null); });
    return () => { active = false; };
  }, []);

  if (!event) return null;

  return (
    <section className={`${wrap} pt-2`} aria-label={`${event.title} event offer`}>
      <Link to={`/event/${event.slug}`} className="group relative isolate flex min-h-56 items-center overflow-hidden rounded-3xl bg-[#55202d] p-6 shadow-sm sm:min-h-64 sm:p-10">
        <Photo src={event.poster} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/55 to-black/15" />
        <span className="max-w-2xl text-white">
          <span className="inline-flex rounded-full border border-white/40 bg-white/10 px-3 py-1 font-pixel text-[9px] font-bold uppercase tracking-[.18em] backdrop-blur-sm">{event.eyebrow || "limited time event"}</span>
          <span className="mt-3 block font-display text-4xl leading-tight sm:text-5xl">{event.title}</span>
          {event.description && <span className="mt-2 block max-w-xl text-sm leading-6 text-white/85 sm:text-base">{event.description}</span>}
          <span className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-bold text-ink transition group-hover:bg-[#F4A6B8]">shop event offers <span aria-hidden="true">→</span></span>
        </span>
      </Link>
    </section>
  );
}
