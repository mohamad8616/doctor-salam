import { prisma } from "@/prisma/prisma";
import { getSession } from "./actions";

/**
 * The doctor profile of the signed-in user. Returns null when the user is not a
 * doctor or has no profile yet (the role can be set before a profile exists).
 */
export const getCurrentDoctorProfile = async () => {
  const session = await getSession();
  if (!session?.session || session.role !== "DOCTOR") return null;

  return prisma.doctorProfile.findUnique({
    where: { userId: session.session.user.id },
    include: { user: { select: { name: true, email: true } } },
  });
};
