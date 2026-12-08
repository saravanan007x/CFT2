import { STATUS_MAP } from "@/features/admin/utils/constants";

export function StatusBadge({ status, className = "" }) {
  const meta = STATUS_MAP[status] || {
    label: status || "—",
    pill: "border-ink/20 bg-ivory text-ink",
    dot: "bg-ink/40",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.1em] ${meta.pill} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
