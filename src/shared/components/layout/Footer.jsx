import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon, Photo } from "../art/Art";
import { button, wrap } from "@/shared/utils/site";
import { asset } from "@/shared/utils/asset";

export function Footer() {
  const [done, setDone] = useState(false);
  return (
    <footer className="border-t-[3px] border-[#C9A24B] bg-[#FFF5F7] pb-24 pt-12 md:pb-6">
      <div className={`${wrap} grid gap-4 md:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_.8fr_1.4fr]`}>
        <div className="rounded-2xl bg-cream p-6">
          <Link to="/" aria-label="Craftestic Creator home"><img src={asset("/images/craftestic-logo.png")} alt="Craftestic Creator — Creating Handmade Gifts With Love" className="h-24 w-24 rounded-full" /></Link>
          <p className="mt-3 text-sm leading-6">
            Creating Handmade Gifts With Love.
          </p>
          <p className="mt-3 font-hand text-lg">Handcrafted just for you ♡</p>
        </div>
        {[
          ["shop", "all the happy stuff", "best sellers", "new in"],
          ["say hello", "our story", "contact us", "your bag"],
        ].map((a, i) => (
          <div key={i} className="rounded-2xl bg-cream p-6">
            <h3 className="mb-3 font-display text-xl text-red">{a[0]}</h3>
            {a.slice(1).map((s, j) => (
              <Link
                key={s}
                to={
                  i === 0
                    ? ["/shop", "/shop?tab=bestsellers", "/shop?tab=new"][j]
                    : ["/about", "/contact", "/cart"][j]
                }
                className="block min-h-11 py-3 text-sm hover:underline"
              >
                {s}
              </Link>
            ))}
          </div>
        ))}
        <div className="rounded-2xl bg-cream p-6">
          <h3 className="font-display text-xl text-ink">don't leave Craftestic Creator on read</h3>
          <p className="my-4 text-sm leading-6">
            cute drops. happy mail. a little main character energy for your inbox.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              try {
                localStorage.setItem(
                  "craftestic-creator-newsletter",
                  new FormData(e.currentTarget).get("email"),
                );
              } catch {}
              setDone(true);
            }}
            className="flex rounded-full border border-ink p-1"
          >
            <input
              aria-label="Newsletter email"
              required
              name="email"
              type="email"
              placeholder="your email goes here"
              className="min-h-11 w-full min-w-0 rounded-full px-3 text-sm outline-red"
            />
            <button
              aria-label="Join newsletter locally"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red text-white"
            >
              <Icon name="arrow" />
            </button>
          </form>
          <p aria-live="polite" className="mt-3 text-xs">
            {done
              ? "you’re on our local preview list!"
              : "preview signup saved on this device only."}
          </p>
        </div>
      </div>
      <div className={`${wrap} mt-8 flex items-end justify-between gap-4`}>
        <p className="pb-3 text-xs">
          © {new Date().getFullYear()} Craftestic Creator. Creating Handmade Gifts With Love.
        </p>
        
        <a
          href="https://www.instagram.com/craftestic_creator/"
          aria-label="Craftestic Creator Instagram"
          className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-ink font-bold"
        >
          <Icon name="instagram" className="h-5 w-5" />
        </a>
      </div>
    </footer>
  );
}
