"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { FaqItem } from "@/lib/faqs";
import { cn } from "@/lib/utils";

const AUDIENCES = ["PATIENT", "DOCTOR", "GENERAL"] as const;
type Audience = (typeof AUDIENCES)[number];

const AUDIENCE_LABELS: Record<Audience, string> = {
  PATIENT: "بیماران",
  DOCTOR: "پزشکان",
  GENERAL: "عمومی",
};

/**
 * «سوالات شما، پاسخ‌های شفاف ما» — one tab per audience that actually has
 * questions, then a single-open accordion. Everything comes from the `faq`
 * table the admin panel writes.
 */
export const FaqSection = ({ items }: { items: FaqItem[] }) => {
  const { t } = useI18n();
  const groups = AUDIENCES.map((audience) => ({
    audience,
    items: items.filter((item) => item.audience === audience),
  })).filter((group) => group.items.length > 0);

  const [tab, setTab] = useState<Audience>(groups[0]?.audience ?? "PATIENT");
  const [openId, setOpenId] = useState<string | null>(
    groups[0]?.items[0]?.id ?? null
  );

  if (groups.length === 0) return null;

  const active = groups.find((group) => group.audience === tab) ?? groups[0];

  return (
    <section className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="space-y-4 text-center">
          <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            {t("سوالات متداول")}
          </span>
          <h2 className="text-3xl font-bold sm:text-4xl">
            {t("سوالات شما، پاسخ‌های شفاف ما")}
          </h2>
        </div>

        <div
          role="tablist"
          aria-label={t("سوالات متداول")}
          className="flex items-center justify-center gap-6 border-b"
        >
          {groups.map((group) => (
            <button
              key={group.audience}
              type="button"
              role="tab"
              aria-selected={active.audience === group.audience}
              onClick={() => setTab(group.audience)}
              className={cn(
                "-mb-px border-b-2 pb-3 text-sm font-medium transition-colors",
                active.audience === group.audience
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t(AUDIENCE_LABELS[group.audience])}
            </button>
          ))}
        </div>

        <ul className="space-y-3">
          {active.items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <li
                key={item.id}
                className={cn(
                  "overflow-hidden rounded-xl border transition-colors",
                  isOpen && "bg-muted/60"
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-start gap-3 px-5 py-4 text-start"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-45 border-primary text-primary"
                    )}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="flex-1 text-sm font-bold leading-6 sm:text-base">
                    {item.question}
                  </span>
                </button>
                {isOpen && (
                  <p className="px-5 pb-5 ps-14 text-sm leading-7 text-muted-foreground">
                    {item.answer}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
