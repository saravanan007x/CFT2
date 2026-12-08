import { AdminIcon } from "./AdminIcon";
import { btnGhost } from "@/features/admin/utils/styles";

export function EmptyState({ icon = "search", title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 bg-butter text-ink">
        <AdminIcon name={icon} className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-xl text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-ink/55">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function TableMessage({ loading, error, empty, colSpan, onRetry, emptyProps }) {
  if (loading) {
    return (
      <tr>
        <td colSpan={colSpan} className="px-4 py-14">
          <div className="flex items-center justify-center gap-3 text-sm text-ink/55">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-red/30 border-t-red" />
            loading the good stuff…
          </div>
        </td>
      </tr>
    );
  }

  if (error) {
    return (
      <tr>
        <td colSpan={colSpan} className="px-4 py-14">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red/10 text-red">
              <AdminIcon name="warning" className="h-5 w-5" />
            </span>
            <p className="text-sm text-ink/65">{error}</p>
            {onRetry && (
              <button type="button" onClick={onRetry} className={btnGhost}>
                try again
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  }

  if (empty) {
    return (
      <tr>
        <td colSpan={colSpan}>
          <EmptyState {...emptyProps} />
        </td>
      </tr>
    );
  }

  return null;
}
