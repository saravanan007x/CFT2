import { Link } from "react-router-dom";
import { Icon } from "../art/Art";

export function Heading({ children, note, link }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 font-pixel text-xs tracking-wider text-ink">
          {note || "little things. big happy."}
        </p>
        <h2 className="font-display text-3xl leading-tight text-red md:text-[42px]">{children}</h2>
      </div>
      {link && (
        <Link
          to={link}
          className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold underline underline-offset-4"
        >
          shop all the cuteness <Icon name="arrow" />
        </Link>
      )}
    </div>
  );
}
