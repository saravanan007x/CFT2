import { AdminIcon } from "./AdminIcon";
import { adminCard } from "@/features/admin/utils/styles";

const tones = {
  red: "bg-red text-white border-deep",
  butter: "bg-butter text-ink border-ink/15",
  pink: "bg-pink text-ink border-ink/15",
  cream: "bg-cream text-ink border-ink/15",
  ink: "bg-ink text-ivory border-ink",
};

export function StatCard({ label, value, detail, icon = "sparkle", tone = "butter" }) {
  return (
    <article className={`${adminCard} ${tones[tone] || tones.butter} overflow-hidden p-4`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-[.16em] opacity-65">{label}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-current/15 bg-white/20">
          <AdminIcon name={icon} className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl leading-none md:text-[28px]">{value}</p>
      {detail && <p className="mt-2 text-xs leading-5 opacity-60">{detail}</p>}
    </article>
  );
}
