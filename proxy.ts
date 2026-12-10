import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from "@/lib/i18n/config";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Language in the URL.
 *
 * `/fa/...`, `/en/...` and `/ckb/...` are the real pages, and each one is built
 * once. A path without a language (`/blog`, an old bookmark, a link inside the
 * site) is rewritten to the visitor's language, so those links keep working
 * without a redirect. The cookie follows the URL, so a page and the links
 * inside it never disagree.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segment = pathname.split("/")[1];

  // The blog used to page with `?page=N`. Those links still work.
  const page = request.nextUrl.searchParams.get("page");
  const trimmed = pathname.replace(/\/+$/, "");
  if (page && /^[0-9]+$/.test(page) && Number(page) > 1 && /^\/(fa|ckb|en)?\/?blog$/.test(trimmed)) {
    const url = request.nextUrl.clone();
    url.pathname = `${trimmed}/page/${page}`;
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (isLocale(segment)) {
    const response = NextResponse.next();
    response.cookies.set(LOCALE_COOKIE, segment, {
      path: "/",
      maxAge: ONE_YEAR,
      sameSite: "lax",
    });
    return response;
  }

  const stored = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

// The signed-in area, the API and Next's own files have no language segment.
export const config = {
  matcher: ["/((?!api/|_next/|_vercel/|admin/|doctor/|patient/|dashboard/|.*\\..*).*)"],
};
