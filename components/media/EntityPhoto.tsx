import type { LucideIcon } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/**
 * Photo for a doctor, facility or author with an icon fallback. Radix swaps in
 * the fallback when the URL is missing or fails to load, so a broken upload
 * never leaves an empty circle.
 */
export const EntityPhoto = ({
  src,
  alt,
  icon: Icon,
  className,
  fallbackClassName,
}: {
  src?: string | null;
  alt: string;
  icon: LucideIcon;
  className?: string;
  fallbackClassName?: string;
}) => (
  <Avatar className={cn("h-11 w-11", className)}>
    {src ? <AvatarImage src={src} alt={alt} /> : null}
    <AvatarFallback
      className={cn(
        "bg-primary/10 text-primary transition-transform duration-300 ease-out",
        fallbackClassName
      )}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </AvatarFallback>
  </Avatar>
);
