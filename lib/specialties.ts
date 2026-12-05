import type { IconType } from "react-icons";
import {
  FaAllergies,
  FaBrain,
  FaChild,
  FaCut,
  FaEye,
  FaFemale,
  FaHeadSideMask,
  FaHeartbeat,
  FaLungs,
  FaNotesMedical,
  FaStethoscope,
  FaTooth,
  FaUserMd,
  FaVial,
  FaWeight,
} from "react-icons/fa";

export type Specialty = {
  /** Slug used by the public URL: /specialties/<slug>. */
  slug: string;
  /**
   * Persian name. It is also the `Category.name` in the database and the key
   * used by the i18n dictionaries, so the footer tile, the listing page and the
   * admin-managed category always agree.
   */
  name: string;
  icon: IconType;
};

export const SPECIALTIES: Specialty[] = [
  { slug: "internal", name: "داخلی", icon: FaUserMd },
  { slug: "cardiology", name: "قلب و عروق", icon: FaHeartbeat },
  { slug: "orthopedics", name: "ارتوپدی", icon: FaStethoscope },
  { slug: "gastroenterology", name: "گوارش", icon: FaStethoscope },
  { slug: "ophthalmology", name: "چشم پزشکی", icon: FaEye },
  { slug: "gynecology", name: "زنان و زایمان", icon: FaFemale },
  { slug: "pediatrics", name: "اطفال", icon: FaChild },
  { slug: "surgery", name: "جراحی", icon: FaCut },
  { slug: "dermatology", name: "پوست و مو", icon: FaAllergies },
  { slug: "neurology", name: "مغز و اعصاب", icon: FaBrain },
  { slug: "ent", name: "گوش و حلق و بینی", icon: FaHeadSideMask },
  { slug: "urology", name: "اورولوژی", icon: FaVial },
  { slug: "psychiatry", name: "روانپزشکی", icon: FaNotesMedical },
  { slug: "endocrinology", name: "غدد درون‌ریز", icon: FaWeight },
  { slug: "pulmonology", name: "ریه", icon: FaLungs },
  { slug: "dentistry", name: "دندانپزشکی", icon: FaTooth },
];

export const getSpecialty = (slug: string) =>
  SPECIALTIES.find((specialty) => specialty.slug === slug);
