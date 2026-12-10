import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/**
 * Crawlers may read the public site and must stay out of the signed-in areas,
 * the auth screens and the API. The sitemap is announced here as well.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Trailing slashes matter: a bare "/doctor" also blocks the public
        // "/doctors/<id>" profile pages, because robots rules are prefixes.
        disallow: [
          "/admin/",
          "/doctor/",
          "/patient/",
          "/login",
          "/register",
          "/en/login",
          "/en/register",
          "/ckb/login",
          "/ckb/register",
          "/api/",
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
