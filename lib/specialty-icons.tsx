import type { IconType } from "react-icons";
import {
  FaAllergies,
  FaAppleAlt,
  FaBone,
  FaBrain,
  FaChild,
  FaCut,
  FaEye,
  FaFemale,
  FaHeadSideMask,
  FaHeartbeat,
  FaLungs,
  FaMars,
  FaNotesMedical,
  FaRunning,
  FaStethoscope,
  FaTooth,
  FaUserMd,
  FaUsers,
  FaVenus,
  FaVial,
  FaWeight,
} from "react-icons/fa";

/**
 * Category rows store an icon *name*; this registry is the only place that
 * knows which component that maps to. Unknown or missing names fall back to a
 * stethoscope, so a category created from the admin panel still renders.
 */
const SPECIALTY_ICONS: Record<string, IconType> = {
  "user-md": FaUserMd,
  heartbeat: FaHeartbeat,
  stethoscope: FaStethoscope,
  eye: FaEye,
  female: FaFemale,
  child: FaChild,
  cut: FaCut,
  allergies: FaAllergies,
  brain: FaBrain,
  "head-side-mask": FaHeadSideMask,
  vial: FaVial,
  "notes-medical": FaNotesMedical,
  weight: FaWeight,
  lungs: FaLungs,
  tooth: FaTooth,
  bone: FaBone,
  // Health blog categories (blog_category.icon) share this registry.
  apple: FaAppleAlt,
  running: FaRunning,
  users: FaUsers,
  venus: FaVenus,
  mars: FaMars,
};

export const specialtyIcon = (icon: string | null | undefined): IconType =>
  (icon ? SPECIALTY_ICONS[icon] : undefined) ?? FaStethoscope;

/** Every pickable icon key, for the admin icon picker. */
export const SPECIALTY_ICON_KEYS = Object.keys(SPECIALTY_ICONS);

export const isSpecialtyIcon = (name: string) => name in SPECIALTY_ICONS;
