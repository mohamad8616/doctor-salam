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
};

export const specialtyIcon = (icon: string | null | undefined): IconType =>
  (icon ? SPECIALTY_ICONS[icon] : undefined) ?? FaStethoscope;
