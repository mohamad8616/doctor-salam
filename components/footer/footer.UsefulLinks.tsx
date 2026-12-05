import React from "react";
import Link from "next/link";
import { FaChevronLeft, FaLink } from "react-icons/fa";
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
        <FaLink className="text-primary" />
        {t("لینک‌های مفید")}
      </h4>

      <ul className="space-y-2">
        {USEFUL_LINKS.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              {item.icon}
              <span>{t(item.name)}</span>
              <FaChevronLeft className="ms-auto opacity-0 transition group-hover:opacity-100 rtl:rotate-0 ltr:rotate-180" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default UsefulLinks;
