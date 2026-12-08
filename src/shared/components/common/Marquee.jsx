export function Marquee() {
  return (
    <div className="overflow-hidden border-b border-ink/15 bg-yellow py-2">
      <div className="flex w-max motion-safe:animate-[scroll_35s_linear_infinite]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="pr-8 font-tape text-base tracking-[.14em]">
            HANDMADE WITH LOVE <span className="px-6">♡</span> THOUGHTFUL GIFTS, MADE FOR YOU{" "}
            <span className="px-6">♡</span> PERSONALISE YOUR LITTLE SURPRISE <span className="px-6">♡</span>
            FINDS HAPPY MINDS <span className="px-6">✳</span>
          </span>
        ))}
      </div>
    </div>
  );
}
