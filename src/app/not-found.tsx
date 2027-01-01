import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main-content" className="container-editorial grid min-h-[80vh] place-items-center py-24">
      <div className="text-center">
        <p className="eyebrow">404</p>
        <h1 className="display mt-6 text-7xl md:text-9xl">Lost signal.</h1>
        <p className="mx-auto mt-6 max-w-md text-sm leading-6 text-muted">The page you are looking for does not exist or has moved.</p>
        <Link href="/" className={buttonClass({ variant: "outline" }, "mt-10")}>
          Back home
        </Link>
      </div>
    </main>
  );
}
