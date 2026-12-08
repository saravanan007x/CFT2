import { Link } from "react-router-dom";
import { button, wrap } from "@/shared/utils/site";
import { asset } from "@/shared/utils/asset";

export function AboutPage() {
 return <main className={`${wrap} py-12 sm:py-16`}><div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2"><img src={asset("/images/craftestic/164812.png")} alt="Craftestic Creator handmade gift studio" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg"/><article className="text-center md:text-left"><p className="font-hand text-3xl sm:text-4xl">Creating Handmade Gifts With Love ♡</p><h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl md:text-6xl">A little story, made by hand</h1><p className="mt-6 leading-8 text-[#6B6B6B]">Craftestic Creator is a handmade gifts studio for thoughtful surprises and keepsakes. From chocolate bouquets and flower arrangements to memory frames and event mementos, every piece is put together with care and made to feel personal.</p><p className="mt-5 leading-8 text-[#6B6B6B]">Tell us the colours, photographs, names or little details that make your gift yours. Custom creations need a few days' lead time; please allow 3–5 days for most orders, and we will confirm the timing for your piece.</p><Link to="/shop" className={`${button} mt-8`}>Find a gift made with love</Link></article></div></main>;
}
