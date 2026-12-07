import { createElement } from "react";
import { specialtyIcon } from "@/lib/specialty-icons";

/**
 * Renders the icon stored on a category row. The icon name lives in the
 * database, so the component is resolved through the registry at render time;
 * `createElement` keeps this from looking like a component defined in render.
 */
export const CategoryIcon = ({
  name,
  className,
}: {
  name: string | null | undefined;
  className?: string;
}) =>
  createElement(specialtyIcon(name), { className, "aria-hidden": true });
