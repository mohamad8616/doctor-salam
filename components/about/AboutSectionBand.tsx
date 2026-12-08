import { HeartPulse } from "lucide-react";
import Image from "next/image";
import type { AboutSectionItem } from "@/lib/about";
import { cn } from "@/lib/utils";

/**
 * One band of the /about page. Bands alternate sides («Z» layout): the first
 * shows the text on the start side and its photo on the end side, the next one
 * flips them, and so on with the row's index.
 */
export const AboutSectionBand = ({
  section,
  index,
}: {
  section: AboutSectionItem;
  index: number;
}) => {
  const flipped = index % 2 === 1;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
      <div className={cn("space-y-4", flipped && "lg:order-2")}>
        {section.eyebrow && (
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {section.eyebrow}
          </span>
        )}
        <h2 className="text-2xl font-bold sm:text-3xl">{section.heading}</h2>
        <p className="whitespace-pre-line text-base leading-8 text-muted-foreground">
          {section.body}
        </p>
      </div>

      <div
        className={cn(
          "relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted shadow-sm",
          flipped && "lg:order-1"
        )}
      >
        {section.image ? (
          <Image
            src={section.image}
            alt={section.heading}
            fill
            unoptimized
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
            <HeartPulse
              className="h-14 w-14 text-primary/50"
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </div>
  );
};
