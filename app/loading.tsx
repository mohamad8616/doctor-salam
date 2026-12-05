/**
 * Shown by the App Router while a page segment loads, so navigating between
 * database-backed pages keeps the page shape instead of a blank screen.
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-6xl animate-pulse space-y-8">
        <div className="space-y-3">
          <div className="h-4 w-20 rounded bg-muted" />
          <div className="h-9 w-2/5 rounded-lg bg-muted" />
          <div className="h-4 w-3/5 rounded bg-muted" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-40 rounded-lg border bg-card/70"
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
