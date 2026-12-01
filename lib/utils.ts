import { Role } from "@prisma/client";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { getSession } from "./actions";
import { UserWithDoctorProfile } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function requireRole(role: Role) {
  return async () => {
    const session = await getSession();
    if (!session || session.role !== role) {
      throw new Error("Forbidden");
    }
    return session;
  };
}

export const isDoctor = (user: UserWithDoctorProfile) =>
  user.role === "DOCTOR" && user.doctorProfile !== null;
