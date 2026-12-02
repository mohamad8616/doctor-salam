import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatusPageProps = {
  icon: LucideIcon;
  /** Short status label, e.g. ۴۰۴ / ۴۰۳. */
  code?: string;
  title: string;
  description: string;
  /** Extra, smaller guidance line. */
  hint?: ReactNode;
  actions?: ReactNode;
  /** Optional extra block below the actions (e.g. a list of valid links). */
  children?: ReactNode;
  className?: string;
};

/**
 * Shared layout for every "something went wrong / nothing here" screen so all
 * of them look the same and always offer a way back.
 */
export function StatusPage({
  icon: Icon,
  code,
  title,
  description,
  hint,
  actions,
  children,
  className,
}: StatusPageProps) {
  return (
    <div
      className={cn(
        "flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center",
        className
      )}
    >
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        {code && (
          <p
            dir="ltr"
            className="text-5xl font-black tracking-tight text-muted-foreground/40"
          >
            {code}
          </p>
        )}

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Icon className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm leading-6 text-muted-foreground">{description}</p>
          {hint && (
            <div className="text-xs leading-5 text-muted-foreground/80">{hint}</div>
          )}
        </div>

        {actions && (
          <div className="flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
            {actions}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
