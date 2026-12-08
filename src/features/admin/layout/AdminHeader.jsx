import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleSidebar } from "@/features/admin/store/uiSlice";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { NAV_ITEMS } from "@/features/admin/utils/constants";
import { initials } from "@/features/admin/utils/format";

function currentLabel(pathname) {
  const match = [...NAV_ITEMS]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
  return match?.label || "admin";
}

export function AdminHeader() {
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((state) => state.admin.user);
  const label = currentLabel(location.pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-ivory/90 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        <button
          type="button"
          aria-label="Open admin menu"
          onClick={() => dispatch(toggleSidebar())}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white text-ink lg:hidden"
        >
          <AdminIcon name="menu" className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <p className="font-pixel text-[8px] uppercase tracking-[.2em] text-ink/35">craftestic creator admin</p>
          <p className="truncate font-display text-lg leading-tight text-ink">{label}</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/"
            className="hidden min-h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 text-[11px] font-semibold text-ink transition hover:border-red hover:bg-butter sm:inline-flex"
          >
            <AdminIcon name="external" className="h-3.5 w-3.5" />
            view store
          </Link>
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-white text-ink/65">
            <AdminIcon name="bell" className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red" />
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink bg-pink font-display text-xs text-ink">
            {initials(user?.name)}
          </span>
        </div>
      </div>
    </header>
  );
}
