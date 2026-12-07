import {
  FaBook,
  FaCalendarAlt,
  FaFlask,
  FaHospitalAlt,
  FaPills,
  FaQuestionCircle,
} from "react-icons/fa";

import {
  FaInstagram,
  FaLinkedin,
  FaTelegram,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";

import { FooterLink, SocialLink } from "./footer.types";

/* ---------------- Health Categories ---------------- */

// Health blog categories are database rows, fetched in `app/layout.tsx` and
// passed down to `<TopGrid healthCategories={…} />`; they link to /blog.

/* ---------------- Medical Specialties ---------------- */

// Specialty tiles are database rows, fetched in `app/layout.tsx` and passed
// down to `<TopGrid specialties={…} />`, so the footer cannot drift from the
// admin-managed categories.

/* ---------------- Useful Links ---------------- */

export const USEFUL_LINKS: FooterLink[] = [
  { id: 1, name: "مقالات سلامت", href: "/blog", icon: <FaBook /> },
  { id: 2, name: "پرسش و پاسخ پزشکی", href: "/qa", icon: <FaQuestionCircle /> },
  {
    id: 3,
    name: "نوبت دهی اینترنتی",
    href: "/appointment",
    icon: <FaCalendarAlt />,
  },
  { id: 4, name: "داروخانه آنلاین", href: "/pharmacy", icon: <FaPills /> },
  { id: 5, name: "تست آنلاین سلامت", href: "/tests", icon: <FaFlask /> },
  { id: 6, name: "بیمارستان‌ها", href: "/hospitals", icon: <FaHospitalAlt /> },
];

/* ---------------- Social Links ---------------- */

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 1, label: "اینستاگرام", href: "#", icon: <FaInstagram /> },
  { id: 2, label: "تلگرام", href: "#", icon: <FaTelegram /> },
  { id: 3, label: "توییتر", href: "#", icon: <FaTwitter /> },
  { id: 4, label: "لینکدین", href: "#", icon: <FaLinkedin /> },
  { id: 5, label: "یوتیوب", href: "#", icon: <FaYoutube /> },
];
