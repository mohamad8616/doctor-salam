import { notFound } from "next/navigation";

/**
 * An address inside a language that matches no page. Without this catch-all,
 * Next would answer with its own English 404 instead of the site's page.
 */
export default function CatchAll() {
  notFound();
}
