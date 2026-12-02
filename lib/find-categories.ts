import {
  Building2,
  Hospital,
  Microscope,
  Pill,
  Stethoscope,
  TestTube,
  type LucideIcon,
} from "lucide-react";

export type FindCategory = {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const findCategories: FindCategory[] = [
  {
    slug: "hospitals",
    title: "بیمارستان‌ها",
    description: "بیمارستان‌های معتبر",
    icon: Hospital,
  },
  {
    slug: "clinics",
    title: "کلینیک‌ها",
    description: "کلینیک‌های تخصصی",
    icon: Building2,
  },
  {
    slug: "specialists",
    title: "متخصصین",
    description: "پزشکان متخصص",
    icon: Stethoscope,
  },
  {
    slug: "pharmacies",
    title: "داروخانه‌ها",
    description: "داروخانه‌های معتبر",
    icon: Pill,
  },
  {
    slug: "labs",
    title: "آزمایشگاه‌ها",
    description: "آزمایشگاه‌های تشخیصی",
    icon: Microscope,
  },
  {
    slug: "paraclinics",
    title: "مراکز پاراکلینیک",
    description: "مراکز پاراکلینیک",
    icon: TestTube,
  },
];

export const getFindCategory = (slug: string) =>
  findCategories.find((category) => category.slug === slug);
