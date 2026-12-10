import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import type { Translate } from "@/lib/i18n/translate";
import type { HomeSpecialty } from "@/lib/specialties";
import { specialtyTint } from "@/lib/specialty-tints";
import { cn } from "@/lib/utils";

type Props = {
  t: Translate;
  specialties: HomeSpecialty[];
};

/**
 * «به دنبال چه تخصصی هستید؟» — the home page entry point into the specialty
 * index. The tiles are `category` rows (icon + tint + order), so the admin
 * panel decides what shows here and every tile links to its listing page.
 */
export const SpecialtyGrid = ({ t, specialties }: Props) => {
  if (specialties.length === 0) return null;

  return (
    <section className="container mx-auto px-4 pb-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {t("به دنبال چه تخصصی هستید؟")}
        </h2>
        <Link
          href="/specialties"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-strong hover:underline"
        >
          {t("مشاهده لیست تخصص‌ها")}
          <ArrowLeft className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
        </Link>
      </div>

      <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10">
        {specialties.map((specialty) => {
          const tint = specialtyTint(specialty.tint);
          return (
            <li key={specialty.id}>
              <Link
                href={`/specialties/${specialty.slug}`}
                prefetch={false}
                className="group flex flex-col items-center gap-2 rounded-xl px-1 py-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span
                  className={cn(
                    "flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-200 ease-out group-hover:-translate-y-0.5",
                    tint.tile
                  )}
                >
                  <CategoryIcon name={specialty.icon} className={cn("h-6 w-6", tint.icon)} />
                </span>
                <span className="text-xs font-medium leading-5">{t(specialty.name)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
