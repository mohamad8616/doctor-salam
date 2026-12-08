import {
  Calendar,
  ClipboardList,
  FileText,
  FolderTree,
  HelpCircle,
  Hospital,
  Images,
  Info,
  LayoutDashboard,
  Newspaper,
  Sparkles,
  Stethoscope,
  User,
  Users,
} from "lucide-react";

export const adminMenuItems = [
  {
    title: "داشبورد",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "پزشکان",
    href: "/admin/doctors",
    icon: Stethoscope,
  },
  {
    title: "بیماران",
    href: "/admin/patients",
    icon: Users,
  },
  {
    title: "دسته‌بندی‌ها",
    href: "/admin/categories",
    icon: FolderTree,
  },
  {
    title: "مراکز درمانی",
    href: "/admin/facilities",
    icon: Hospital,
  },
  {
    title: "بلاگ",
    href: "/admin/blog",
    icon: Newspaper,
  },
  {
    title: "مجله صفحه اصلی",
    href: "/admin/magazine",
    icon: Sparkles,
  },
  {
    title: "سوالات متداول",
    href: "/admin/faqs",
    icon: HelpCircle,
  },
  {
    title: "درباره ما",
    href: "/admin/about",
    icon: Info,
  },
  {
    title: "رسانه",
    href: "/admin/media",
    icon: Images,
  },
  {
    title: "نوبت‌ها",
    href: "/admin/appointments",
    icon: Calendar,
  },
];

export const doctorMenuItems = [
  {
    title: "داشبورد",
    href: "/doctor/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "بیماران من",
    href: "/doctor/patients",
    icon: Users,
  },
  {
    title: "نوبت‌ها",
    href: "/doctor/appointments",
    icon: Calendar,
  },
  {
    title: "نسخه‌ها",
    href: "/doctor/prescriptions",
    icon: FileText,
  },
  {
    title: "پروفایل",
    href: "/doctor/profile",
    icon: User,
  },
];

export const patientMenuItems = [
  {
    title: "داشبورد",
    href: "/patient/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "نوبت‌های من",
    href: "/patient/appointments",
    icon: Calendar,
  },
  {
    title: "رزرو نوبت",
    href: "/patient/book",
    icon: ClipboardList,
  },
  {
    title: "نسخه‌های من",
    href: "/patient/prescriptions",
    icon: FileText,
  },
];
