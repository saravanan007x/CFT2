import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { logout } from "@/features/admin/store/adminSlice";
import { closeSidebar } from "@/features/admin/store/uiSlice";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { NAV_ITEMS } from "@/features/admin/utils/constants";
import { USE_MOCK } from "@/features/admin/api/config";
import { initials } from "@/features/admin/utils/format";

function SidebarContent({ onNavigate }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.admin.user);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink/10 px-5 py-5">
        <Link to="/admin" onClick={onNavigate} className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink bg-red text-white shadow-[2px_2px_0_#5B0F1B]">
            <AdminIcon name="sparkle" className="h-5 w-5" />
          </span>
          <span>
            <span className="block font-display text-2xl leading-none text-ink">craftestic creator</span>
            <span className="mt-1 block font-pixel text-[8px] uppercase tracking-[.22em] text-ink/45">
              happy back office
            </span>
          </span>
        </Link>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        <p className="px-3 pb-2 font-pixel text-[8px] uppercase tracking-[.2em] text-ink/35">
          manage
        </p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold capitalize transition ${
                    isActive
                      ? "border border-ink bg-red text-white shadow-[2px_2px_0_#5B0F1B]"
                      : "border border-transparent text-ink/65 hover:border-ink/10 hover:bg-butter hover:text-ink"
                  }`
                }
              >
                <AdminIcon name={item.icon} className="h-[18px] w-[18px]" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-ink/10 px-3 py-4">
        {USE_MOCK && (
          <p className="mb-3 rounded-xl border border-ink/10 bg-butter px-3 py-2 text-[10px] font-semibold uppercase tracking-[.12em] text-ink/60">
            demo data · saved in this browser
          </p>
        )}
        <div className="mb-3 flex items-center gap-2.5 rounded-xl px-2 py-1.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-pink font-display text-sm text-ink">
            {initials(user?.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-bold text-ink">{user?.name || "Admin"}</span>
            <span className="block truncate text-[10px] text-ink/45">{user?.role || "store owner"}</span>
          </span>
        </div>
        <div className="flex gap-2">
          <Link
            to="/"
            className="flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-white px-2 text-[10px] font-semibold text-ink transition hover:border-red hover:bg-butter"
          >
            <AdminIcon name="external" className="h-3.5 w-3.5" />
            store
          </Link>
          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              navigate("/admin/login", { replace: true });
            }}
            className="flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-white px-2 text-[10px] font-semibold text-ink transition hover:border-red hover:text-red"
          >
            <AdminIcon name="logout" className="h-3.5 w-3.5" />
            sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar() {
  const dispatch = useDispatch();
  const open = useSelector((state) => state.adminUi.sidebarOpen);
  const close = () => dispatch(closeSidebar());

  return (
    <>
      <aside className="hidden h-screen w-64 shrink-0 border-r border-ink/10 bg-ivory lg:sticky lg:top-0 lg:block">
        <SidebarContent />
      </aside>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={close}
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
          />
          <aside className="relative h-full w-64 max-w-[82vw] border-r border-ink bg-ivory shadow-[4px_0_0_#5B0F1B]">
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 bg-white text-ink"
            >
              <AdminIcon name="close" className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={close} />
          </aside>
        </div>
      )}
    </>
  );
}
