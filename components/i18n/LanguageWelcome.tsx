"use client";

import { useEffect, useState } from "react";
import { Check, Globe } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import {
  HTML_LANG,
  LOCALE_COOKIE,
  LOCALE_LABELS,
  LOCALES,
  dirOf,
  type Locale,
} from "@/lib/i18n/config";

/** Marks that the visitor already answered, so the dialog never comes back. */
const WELCOME_COOKIE = "locale-welcome";
const ONE_YEAR = 60 * 60 * 24 * 365;

const hasCookie = (name: string) =>
  document.cookie
    .split("; ")
    .some((entry) => entry === `${name}=` || entry.startsWith(`${name}=`));

/** Records that the visitor has answered, whichever option they picked. */
const rememberChoice = () => {
  document.cookie = `${WELCOME_COOKIE}=1; path=/; max-age=${ONE_YEAR}; samesite=lax`;
};

/**
 * First-visit language picker: a guest with no language cookie sees a modal
 * after the page loads and picks Persian, Kurdish Sorani or English. The choice
 * goes into the same `locale` cookie the header switcher uses (so the server
 * renders the next request in that language), and a `locale-welcome` cookie
 * remembers the answer — including a dismissal — so it only shows once.
 */
export const LanguageWelcome = () => {
  const { t, locale, setLocale, dir } = useI18n();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isPending || session?.user) return;
    if (hasCookie(LOCALE_COOKIE) || hasCookie(WELCOME_COOKIE)) return;
    // Let the page paint first; a modal on top of a half-rendered page is jarring.
    const timer = window.setTimeout(() => setOpen(true), 400);
    return () => window.clearTimeout(timer);
  }, [isPending, session]);

  const choose = (next: Locale) => {
    rememberChoice();
    setOpen(false);
    if (next !== locale) setLocale(next);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) rememberChoice();
        setOpen(next);
      }}
    >
      <DialogContent dir={dir} className="max-w-md">
        <DialogHeader className="space-y-2">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary sm:mx-0">
            <Globe className="h-5 w-5" aria-hidden="true" />
          </span>
          <DialogTitle>{t("انتخاب زبان")}</DialogTitle>
          <DialogDescription>
            {t("زبان مورد نظر خود را برای ادامه انتخاب کنید.")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
          {LOCALES.map((code) => (
            <Button
              key={code}
              type="button"
              variant={code === locale ? "default" : "outline"}
              className="h-12 w-full justify-between text-base"
              lang={HTML_LANG[code]}
              dir={dirOf(code)}
              onClick={() => choose(code)}
            >
              <span>{LOCALE_LABELS[code]}</span>
              {code === locale && (
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
