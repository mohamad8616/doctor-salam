import type { FacilityType } from "@prisma/client";
import {
  Building2,
  FlaskConical,
  Hospital,
  Microscope,
  Pill,
  type LucideIcon,
} from "lucide-react";

/** Fallback photo icon when a facility has no uploaded image. */
const FACILITY_ICONS: Record<FacilityType, LucideIcon> = {
  HOSPITAL: Hospital,
  CLINIC: Building2,
  PHARMACY: Pill,
  LAB: FlaskConical,
  PARACLINIC: Microscope,
};

export const facilityIcon = (type: FacilityType): LucideIcon =>
  FACILITY_ICONS[type] ?? Building2;
