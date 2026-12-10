import React from "react";
import Link from "next/link";
import { ChevronLeft, Link2 } from "lucide-react";
import { useI18n } from "../i18n/I18nProvider";
import { USEFUL_LINKS } from "./footer.constants";

const UsefulLinks = () => {
  const { t } = useI18n();

  return (
    <nav aria-labelledby="useful-title">
      <h4
        id="useful-title"
        className="mb-4 flex items-center gap-2 font-semibold"
      >
        <Link2 className="h-4 w-4 text-primary" aria-hidden="true" />
        {t("لینک‌های مفید")}
      </h4>

      <ul className="space-y-2">
        {USEFUL_LINKS.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              prefetch={false}
              className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              {item.icon}
              <span>{t(item.name)}</span>
              <ChevronLeft className="ms-auto h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default UsefulLinks;
