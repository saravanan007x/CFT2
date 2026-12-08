import { AdminIcon } from "./AdminIcon";
import { btnIcon } from "@/features/admin/utils/styles";

export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total === 0) return null;
  const { currentPage, lastPage, total, perPage } = meta;
  const from = (currentPage - 1) * perPage + 1;
  const to = Math.min(currentPage * perPage, total);

  const start = Math.max(1, Math.min(currentPage - 1, lastPage - 2));
  const pages = Array.from({ length: Math.min(3, lastPage) }, (_, index) => start + index).filter(
    (page) => page <= lastPage,
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-4 py-3 text-xs text-ink/55">
      <p>
        Showing <strong className="text-ink">{from}–{to}</strong> of{" "}
        <strong className="text-ink">{total}</strong>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className={btnIcon}
        >
          <AdminIcon name="arrowLeft" className="h-4 w-4" />
        </button>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? "page" : undefined}
            className={`h-9 min-w-9 rounded-full border px-2 text-xs font-bold transition ${
              page === currentPage
                ? "border-ink bg-red text-white"
                : "border-ink/15 bg-white text-ink hover:border-red hover:bg-butter"
            }`}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
          className={btnIcon}
        >
          <AdminIcon name="arrow" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
