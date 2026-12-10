/**
 * Dashboard segment loading state. The dashboard header and sidebar keep their
 * place (they live in the layout), so this only sketches the page inside them:
 * a title, a row of stat cards and a table. Without it the panel would flash an
 * empty white area while the database answers.
 */
export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="h-8 w-48 rounded-lg bg-muted" />
          <div className="h-4 w-64 rounded bg-muted" />
        </div>
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-28 rounded-xl border bg-card/70"
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/70 p-4" aria-hidden="true">
        <div className="h-5 w-40 rounded bg-muted" />
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-12 rounded-lg bg-muted/70" />
        ))}
      </div>

      <span className="sr-only" role="status">
        در حال بارگذاری…
      </span>
    </div>
  );
}
