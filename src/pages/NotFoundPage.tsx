import { Link } from "react-router-dom";
import { Button } from "@/components/ui";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        404
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-ink">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-ink-muted">
        The gallery room you requested could not be found.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="primary">Return Home</Button>
      </Link>
    </div>
  );
}

export default NotFoundPage;
