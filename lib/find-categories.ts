import { FacilityType } from "@prisma/client";
import {
  Building2,
  Hospital,
  Microscope,
  Pill,
  Stethoscope,
  TestTube,
  type LucideIcon,
} from "lucide-react";

/**
 * The fixed set of sections in the search area. Only routes and presentation
 * live here — every item shown on those routes is read from the database.
 */
export type FindCategory = {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Which facility rows this page lists; absent for the specialists page. */
  facilityType?: FacilityType;
};

export const findCategories: FindCategory[] = [
  {
    slug: "hospitals",
    title: "بیمارستان‌ها",
    description: "بیمارستان‌های معتبر",
    icon: Hospital,
    facilityType: FacilityType.HOSPITAL,
  },
  {
    slug: "clinics",
    title: "کلینیک‌ها",
    description: "کلینیک‌های تخصصی",
    icon: Building2,
    facilityType: FacilityType.CLINIC,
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
    facilityType: FacilityType.PHARMACY,
  },
  {
    slug: "labs",
    title: "آزمایشگاه‌ها",
    description: "آزمایشگاه‌های تشخیصی",
    icon: Microscope,
    facilityType: FacilityType.LAB,
  },
  {
    slug: "paraclinics",
    title: "مراکز پاراکلینیک",
    description: "مراکز پاراکلینیک",
    icon: TestTube,
    facilityType: FacilityType.PARACLINIC,
  },
];

export const getFindCategory = (slug: string) =>
  findCategories.find((category) => category.slug === slug);

/** The /find section that lists one kind of facility, used for links. */
export const getFindCategoryByFacilityType = (type: FacilityType) =>
  findCategories.find((category) => category.facilityType === type);
