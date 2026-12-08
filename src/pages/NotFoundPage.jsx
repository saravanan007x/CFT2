import { Link } from "react-router-dom";
import { Icon, Photo } from "@/shared/components/art/Art";
import { button, wrap } from "@/shared/utils/site";

export function NotFoundPage() {
  return (
    <main className={`${wrap} py-16 text-center`}>
      <p className="font-pixel text-5xl text-red">404</p>
      <div className="mx-auto my-5 h-56 w-56">
        <Photo src="/images/craftestic/164812.png" alt="Handmade gifts" className="h-full w-full object-contain" />
      </div>
      <h1 className="font-display text-3xl text-red">page not found, craftestic creator is looking...</h1>
      <p className="my-5 font-hand text-2xl">looks like this little happy wandered off.</p>
      <Link to="/" className={button}>
        take me home <Icon name="arrow" />
      </Link>
    </main>
  );
}
