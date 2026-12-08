import { Link } from "react-router-dom";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { btnGhost, btnPrimary } from "@/features/admin/utils/styles";

export function AdminNotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-10">
      <div className="w-full max-w-md rounded-2xl border border-ink bg-white p-8 text-center shadow-[4px_4px_0_#5B0F1B]">
        <p className="font-pixel text-[9px] uppercase tracking-[.2em] text-red">404 · lost in the back office</p>
        <h1 className="mt-3 font-display text-4xl leading-none text-ink">oops, no page here.</h1>
        <p className="mt-3 text-sm leading-6 text-ink/50">
          The admin page you asked for does not exist. It may have moved, or the link was mistyped.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to="/admin" className={btnPrimary}>
            <AdminIcon name="grid" className="h-4 w-4" />
            back to dashboard
          </Link>
          <Link to="/" className={btnGhost}>
            view the shop
          </Link>
        </div>
      </div>
    </div>
  );
}
