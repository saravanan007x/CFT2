export function BrowserFrame({ title, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink bg-white shadow-[5px_5px_0_#F8C8D4]">
      <div className="flex items-center gap-3 border-b border-ink bg-cream px-4 py-3">
        <div className="flex gap-1.5">
          {["bg-red", "bg-yellow", "bg-pink"].map((c) => (
            <span key={c} className={`h-2.5 w-2.5 rounded-full border border-ink/40 ${c}`} />
          ))}
        </div>
        <span className="mx-auto rounded border border-ink/20 bg-white px-10 py-1 font-pixel text-xs">
          {title} →
        </span>
        <span className="text-sm">♡</span>
      </div>
      {children}
    </div>
  );
}
