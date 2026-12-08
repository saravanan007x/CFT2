import { wrap } from "@/shared/utils/site";

const questions = [
 ["How do I personalise a gift?", "Choose a product, then select its options and add your message or photos on the product page."],
 ["How long do custom orders take?", "Most custom gifts need 3–5 days of making time. Event keepsakes may need longer; we will confirm the date with you."],
 ["Can I request a different colour or design?", "Yes. Share your idea with us on Instagram and we will let you know what can be made."],
 ["How do I arrange delivery and payment?", "This shop preview does not process online payments. Share your bag with us and we will confirm delivery and payment details."],
];
export function FAQPage() { return <main className={`${wrap} py-12 sm:py-16`}><div className="mx-auto max-w-3xl"><p className="text-center font-hand text-3xl sm:text-4xl">A few helpful details ♡</p><h1 className="mt-2 text-center font-display text-4xl leading-tight sm:text-5xl md:text-6xl">Frequently Asked Questions</h1><div className="mt-10 space-y-4">{questions.map(([q,a])=><details key={q} className="rounded-2xl border border-[#E6D9F2] bg-white p-5"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-sm leading-6 text-[#6B6B6B]">{a}</p></details>)}</div></div></main>; }
