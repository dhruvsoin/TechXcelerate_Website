import { Suspense, type ReactNode } from "react";

// A page heading, with a "Loading…" line while the server fetches what is below it.
export function PageSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold text-(--navy)">{title}</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>{children}</Suspense>
    </>
  );
}
