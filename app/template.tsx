/**
 * Next.js re-mounts a template on every navigation (a layout does not), so this
 * is where each new page fades in. The animation itself lives in globals.css and
 * is skipped when the visitor prefers reduced motion.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
