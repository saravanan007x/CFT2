import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { logout } from "@/features/admin/store/adminSlice";
import { closeSidebar } from "@/features/admin/store/uiSlice";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { Toasts } from "@/features/admin/components/Toasts";

export function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector((state) => state.admin.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/admin/login", {
        replace: true,
        state: { from: location.pathname, message: "Please sign in to open the back office." },
      });
    }
  }, [isAuthenticated, location.pathname, navigate]);

  useEffect(() => {
    dispatch(closeSidebar());
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [dispatch, location.pathname]);

  useEffect(() => {
    const onUnauthorized = () => {
      dispatch(logout());
      navigate("/admin/login", {
        replace: true,
        state: { message: "Your session ended. Please sign in again." },
      });
    };
    window.addEventListener("craftestic-creator:unauthorized", onUnauthorized);
    return () => window.removeEventListener("craftestic-creator:unauthorized", onUnauthorized);
  }, [dispatch, navigate]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-[#f1eee7] font-sans text-ink">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />
        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 md:px-6 md:py-8">
          <Outlet />
        </main>
        <footer className="border-t border-ink/10 px-4 py-4 text-center font-pixel text-[8px] uppercase tracking-[.18em] text-ink/30 md:px-6">
          craftestic creator · made with tiny happy things
        </footer>
      </div>
      <Toasts />
    </div>
  );
}
