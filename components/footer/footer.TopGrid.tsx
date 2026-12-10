import Link from "next/link";
import { ChevronLeft, HeartPulse, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { specialtyIcon } from "@/lib/specialty-icons";
import { useI18n } from "../i18n/I18nProvider";
import type { FooterBlogCategory, FooterSpecialty } from "./footer.types";
import NewsLetter from "./footer.NewsLetter";
import UsefulLinks from "./footer.UsefulLinks";

const TopGrid = ({
  specialties,
  healthCategories,
}: {
  specialties: FooterSpecialty[];
  healthCategories: FooterBlogCategory[];
}) => {
  const { t } = useI18n();

  return (
    <div className="grid gap-12 lg:grid-cols-4">
      {/* Newsletter – LEFT SIDE */}
      <NewsLetter />

      {/* Health Categories */}
      <nav aria-labelledby="health-title">
        <h4
          id="health-title"
          className="mb-4 flex items-center gap-2 font-semibold"
        >
          <HeartPulse className="h-4 w-4 text-primary" aria-hidden="true" />
          {t("دسته‌بندی سلامت")}
        </h4>

        <ul className="space-y-2">
          {healthCategories.map((item) => {
            const Icon = specialtyIcon(item.icon);
            return (
              <li key={item.slug}>
                <Link
                  href={`/blog/category/${item.slug}`}
                  prefetch={false}
                  className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <Icon aria-hidden="true" />
                  <span>{t(item.name)}</span>
                  <ChevronLeft className="ms-auto h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>

        <Button asChild variant="outline" size="sm" className="mt-3 w-full">
          <Link href="/blog">{t("مشاهده همه مقالات")}</Link>
        </Button>
      </nav>

      {/* Medical Specialties */}
      <nav aria-labelledby="specialty-title">
        <h4
          id="specialty-title"
          className="mb-4 flex items-center gap-2 font-semibold"
        >
          <UserRound className="h-4 w-4 text-primary" aria-hidden="true" />
          {t("تخصص‌های پزشکی")}
        </h4>

        <ul className="grid grid-cols-2 gap-3">
          {specialties.map((specialty) => {
            const Icon = specialtyIcon(specialty.icon);
            return (
              <li key={specialty.slug}>
                <Link
                  href={`/specialties/${specialty.slug}`}
                  prefetch={false}
                  className="flex flex-col items-center rounded-lg border bg-card p-3 text-xs hover:bg-accent transition"
                >
                  <Icon />
                  <span className="mt-1">{t(specialty.name)}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <Button asChild variant="outline" size="sm" className="mt-3 w-full">
          <Link href="/specialties">{t("مشاهده همه تخصص‌ها")}</Link>
        </Button>
      </nav>

      {/* Useful Links */}
      <UsefulLinks />
    </div>
  );
};

export default TopGrid;
