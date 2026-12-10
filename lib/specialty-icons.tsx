import {
  Apple,
  Baby,
  Bone,
  Brain,
  ClipboardPlus,
  Eye,
  Footprints,
  Hand,
  HeartPulse,
  Mars,
  Scale,
  Scissors,
  ShieldCheck,
  Smile,
  Stethoscope,
  TestTube,
  UserRound,
  Users,
  Venus,
  Wind,
  type LucideIcon,
} from "lucide-react";

/**
 * Category rows store an icon *name*; this registry is the only place that
 * knows which component that maps to. Unknown or missing names fall back to a
 * stethoscope, so a category created from the admin panel still renders.
 *
 * Icons come from lucide-react, the set the rest of the app already ships, so
 * the page does not download a second icon library.
 */
const SPECIALTY_ICONS: Record<string, LucideIcon> = {
  "user-md": UserRound,
  heartbeat: HeartPulse,
  stethoscope: Stethoscope,
  eye: Eye,
  female: Venus,
  child: Baby,
  cut: Scissors,
  allergies: Hand,
  brain: Brain,
  "head-side-mask": ShieldCheck,
  vial: TestTube,
  "notes-medical": ClipboardPlus,
  weight: Scale,
  lungs: Wind,
  tooth: Smile,
  bone: Bone,
  // Health blog categories (blog_category.icon) share this registry.
  apple: Apple,
  running: Footprints,
  users: Users,
  venus: Venus,
  mars: Mars,
};

export const specialtyIcon = (icon: string | null | undefined): LucideIcon =>
  (icon ? SPECIALTY_ICONS[icon] : undefined) ?? Stethoscope;

/** Every pickable icon key, for the admin icon picker. */
export const SPECIALTY_ICON_KEYS = Object.keys(SPECIALTY_ICONS);

export const isSpecialtyIcon = (name: string) => name in SPECIALTY_ICONS;
