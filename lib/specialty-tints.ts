/**
 * Accent palette for the specialty tiles on the home page (and the swatches in
 * the admin form). A `Category.tint` row stores one of these *keys*, never the
 * classes, so the colours can be restyled without a migration while Tailwind
 * still sees every literal class in the source.
 */
export const SPECIALTY_TINTS = {
  primary: {
    tile: "bg-primary/10",
    icon: "text-primary",
    swatch: "bg-primary",
  },
  rose: {
    tile: "bg-rose-100 dark:bg-rose-500/15",
    icon: "text-rose-600 dark:text-rose-400",
    swatch: "bg-rose-400",
  },
  red: {
    tile: "bg-red-100 dark:bg-red-500/15",
    icon: "text-red-600 dark:text-red-400",
    swatch: "bg-red-500",
  },
  orange: {
    tile: "bg-orange-100 dark:bg-orange-500/15",
    icon: "text-orange-600 dark:text-orange-400",
    swatch: "bg-orange-400",
  },
  amber: {
    tile: "bg-amber-100 dark:bg-amber-500/15",
    icon: "text-amber-600 dark:text-amber-400",
    swatch: "bg-amber-400",
  },
  lime: {
    tile: "bg-lime-100 dark:bg-lime-500/15",
    icon: "text-lime-600 dark:text-lime-400",
    swatch: "bg-lime-500",
  },
  emerald: {
    tile: "bg-emerald-100 dark:bg-emerald-500/15",
    icon: "text-emerald-600 dark:text-emerald-400",
    swatch: "bg-emerald-500",
  },
  teal: {
    tile: "bg-teal-100 dark:bg-teal-500/15",
    icon: "text-teal-600 dark:text-teal-400",
    swatch: "bg-teal-500",
  },
  cyan: {
    tile: "bg-cyan-100 dark:bg-cyan-500/15",
    icon: "text-cyan-600 dark:text-cyan-400",
    swatch: "bg-cyan-500",
  },
  sky: {
    tile: "bg-sky-100 dark:bg-sky-500/15",
    icon: "text-sky-600 dark:text-sky-400",
    swatch: "bg-sky-500",
  },
  indigo: {
    tile: "bg-indigo-100 dark:bg-indigo-500/15",
    icon: "text-indigo-600 dark:text-indigo-400",
    swatch: "bg-indigo-500",
  },
  violet: {
    tile: "bg-violet-100 dark:bg-violet-500/15",
    icon: "text-violet-600 dark:text-violet-400",
    swatch: "bg-violet-500",
  },
  fuchsia: {
    tile: "bg-fuchsia-100 dark:bg-fuchsia-500/15",
    icon: "text-fuchsia-600 dark:text-fuchsia-400",
    swatch: "bg-fuchsia-500",
  },
  pink: {
    tile: "bg-pink-100 dark:bg-pink-500/15",
    icon: "text-pink-600 dark:text-pink-400",
    swatch: "bg-pink-500",
  },
  slate: {
    tile: "bg-slate-100 dark:bg-slate-500/15",
    icon: "text-slate-600 dark:text-slate-400",
    swatch: "bg-slate-500",
  },
} as const;

export type SpecialtyTint = keyof typeof SPECIALTY_TINTS;

export const SPECIALTY_TINT_KEYS = Object.keys(SPECIALTY_TINTS) as SpecialtyTint[];

export const isSpecialtyTint = (value: string): value is SpecialtyTint =>
  value in SPECIALTY_TINTS;

/** Unknown or missing tints fall back to the theme's primary colour. */
export const specialtyTint = (tint: string | null | undefined) =>
  tint && isSpecialtyTint(tint) ? SPECIALTY_TINTS[tint] : SPECIALTY_TINTS.primary;
