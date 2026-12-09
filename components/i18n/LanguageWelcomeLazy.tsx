"use client";

import dynamic from "next/dynamic";

/**
 * The language dialog pulls in Radix Dialog and a session check, which every
 * page would otherwise ship in its first bundle. It appears 400ms after load
 * anyway, so the code can follow: `ssr: false` keeps it out of the server HTML
 * and out of the hydration path.
 */
export const LanguageWelcomeLazy = dynamic(
  () =>
    import("@/components/i18n/LanguageWelcome").then(
      (module) => module.LanguageWelcome
    ),
  { ssr: false }
);
