import {
  BookOpen,
  CalendarDays,
  CircleHelp,
  FlaskConical,
  Hospital,
  Instagram,
  Linkedin,
  Pill,
  Send,
  Twitter,
  Youtube,
} from "lucide-react";

import { FooterLink, SocialLink } from "./footer.types";

/* ---------------- Health Categories ---------------- */

// Health blog categories are database rows, fetched in `app/layout.tsx` and
// passed down to `<TopGrid healthCategories={…} />`; they link to /blog.

/* ---------------- Medical Specialties ---------------- */

// Specialty tiles are database rows, fetched in `app/layout.tsx` and passed
// down to `<TopGrid specialties={…} />`, so the footer cannot drift from the
// admin-managed categories.

/* ---------------- Useful Links ---------------- */

// Icons come from lucide-react, the only icon set the app ships.
const iconClass = "h-4 w-4";

export const USEFUL_LINKS: FooterLink[] = [
  { id: 1, name: "مقالات سلامت", href: "/blog", icon: <BookOpen className={iconClass} /> },
  {
    id: 2,
    name: "پرسش و پاسخ پزشکی",
    href: "/qa",
    icon: <CircleHelp className={iconClass} />,
  },
  {
    id: 3,
    name: "نوبت دهی اینترنتی",
    href: "/appointment",
    icon: <CalendarDays className={iconClass} />,
  },
  { id: 4, name: "داروخانه آنلاین", href: "/pharmacy", icon: <Pill className={iconClass} /> },
  {
    id: 5,
    name: "تست آنلاین سلامت",
    href: "/tests",
    icon: <FlaskConical className={iconClass} />,
  },
  {
    id: 6,
    name: "بیمارستان‌ها",
    href: "/hospitals",
    icon: <Hospital className={iconClass} />,
  },
];

/* ---------------- Social Links ---------------- */

const socialClass = "h-4 w-4";

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 1, label: "اینستاگرام", href: "#", icon: <Instagram className={socialClass} /> },
  { id: 2, label: "تلگرام", href: "#", icon: <Send className={socialClass} /> },
  { id: 3, label: "توییتر", href: "#", icon: <Twitter className={socialClass} /> },
  { id: 4, label: "لینکدین", href: "#", icon: <Linkedin className={socialClass} /> },
  { id: 5, label: "یوتیوب", href: "#", icon: <Youtube className={socialClass} /> },
];
