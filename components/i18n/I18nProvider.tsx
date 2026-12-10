"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  dirOf,
  HTML_LANG,
  LOCALE_COOKIE,
  type Locale,
} from "@/lib/i18n/config";
import { switchLocalePath } from "@/lib/i18n/paths";

/** The signed-in area keeps its language in the cookie, not in the address. */
const PRIVATE_PREFIXES = ["admin", "doctor", "patient", "dashboard"];
import { createTranslator, type Translate } from "@/lib/i18n/translate";

type I18nContextValue = {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: Translate;
  setLocale: (locale: Locale) => void;
};

const I18nContext = createContext<I18nContextValue | null>(null);

const ONE_YEAR = 60 * 60 * 24 * 365;

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // The server re-reads the cookie on every navigation, so keep in sync.
  useEffect(() => {
    setLocaleState(initialLocale);
  }, [initialLocale]);

  const setLocale = useCallback(
    (next: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
      // Flip the page immediately, then go to the same page in that language:
      // the address carries the language, so it is a prerendered page.
      document.documentElement.lang = HTML_LANG[next];
      document.documentElement.dir = dirOf(next);
      setLocaleState(next);

      const section = pathname.split("/")[1];
      if (PRIVATE_PREFIXES.includes(section)) {
        router.refresh();
        return;
      }
      router.push(switchLocalePath(pathname, next));
    },
    [pathname, router]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir: dirOf(locale),
      t: createTranslator(locale),
      setLocale,
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    // Safety net for components rendered outside the provider (e.g. isolated tests).
    return {
      locale: DEFAULT_LOCALE,
      dir: "rtl",
      t: createTranslator(DEFAULT_LOCALE),
      setLocale: () => {},
    };
  }
  return context;
}

/** Shortcut for the common case. */
export const useTranslate = (): Translate => useI18n().t;
