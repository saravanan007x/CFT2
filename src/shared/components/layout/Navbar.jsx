import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCart } from "@/features/cart/useCart";
import { Icon } from "../art/Art";
import { wrap } from "@/shared/utils/site";
import { asset } from "@/shared/utils/asset";

export function Navbar({ onSignIn, onSearch }) {
  const { count } = useCart();
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-red/10 bg-ivory/75 shadow-sm backdrop-blur-xl">
      <div className={`${wrap} relative z-50 flex h-23 items-center justify-between gap-4`}>
        <Link
          to="/"
          aria-label="Craftestic Creator home"
          className="flex items-center gap-3"
        >
          <img src={asset("/images/craftestic-logo.png")} alt="Craftestic Creator — Creating Handmade Gifts With Love" className="h-[68px] w-[68px] rounded-full object-cover" />
          <span className="hidden font-hand text-2xl text-ink sm:block">Creating Handmade Gifts With Love</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {[
            ["shop", "/shop"],
            ["best sellers", "/shop?tab=bestsellers"],
            ["new in", "/shop?tab=new"],
            ["our story", "/about"],
            ["FAQs", "/faq"],
          ].map(([t, l]) => (
            <NavLink
              key={t}
              to={l}
              className="flex min-h-11 items-center text-sm font-semibold hover:text-red"
            >
              {t}
              {t === "shop" && <span className="ml-2 text-xs">⌄</span>}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 md:gap-3">
          <button
            onClick={onSignIn}
            aria-label="Account"
            className="hidden min-h-11 min-w-11 items-center justify-center sm:flex"
          >
            <Icon name="user" />
          </button>
          <button
            onClick={onSearch}
            aria-label="Search products"
            className="flex min-h-11 min-w-11 items-center justify-center"
          >
            <Icon name="search" />
          </button>
          <Link
            to="/cart"
            aria-label={`Bag with ${count} items`}
            className="relative flex min-h-11 min-w-11 items-center justify-center"
          >
            <Icon name="bag" />
            <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-red px-1 text-xs font-bold text-white">
              {count}
            </span>
          </Link>
          <button
            aria-label="Toggle menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
            className="flex min-h-11 min-w-11 items-center justify-center md:hidden"
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
      </header>
      {menu && (
        <nav className="fixed inset-0 z-30 grid content-start gap-1 border-t border-white/40 bg-white/30 px-5 pt-24 shadow-xl backdrop-blur-2xl backdrop-saturate-150 md:hidden">
          {[
            ["shop", "/shop"],
            ["best sellers", "/shop?tab=bestsellers"],
            ["new in", "/shop?tab=new"],
            ["our story", "/about"],
            ["contact", "/contact"],
            ["FAQs", "/faq"],
          ].map(([t, l]) => (
            <Link key={l} to={l} className="py-3">
              {t}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
