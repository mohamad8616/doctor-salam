import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Takes an admin from a row/detail page to the same item on the public site,
 * so a just-saved change can be checked without hunting for the URL.
 */
export function ViewOnSiteLink({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="ghost" size="sm">
      <Link href={href} target="_blank" rel="noopener noreferrer">
        <ExternalLink className="me-1.5 h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </Link>
    </Button>
  );
}
