"use server";

import { prisma } from "@/prisma/prisma";
import { BOOKING_HORIZON_DAYS } from "./booking-slots";

/** Far enough to cover the eight weeks the wizard shows, not a free API. */
const MAX_RANGE_DAYS = BOOKING_HORIZON_DAYS + 7;

/**
 * Which instants the doctor already has taken (pending or confirmed) between
 * two dates. The wizard subtracts them from the slot grid it renders.
 */
export async function loadDoctorAvailability(input: {
  doctorId: string;
  from: string;
  to: string;
}): Promise<{ booked: string[] }> {
  const from = new Date(input.from);
  const to = new Date(input.to);
  const days = (to.getTime() - from.getTime()) / 86_400_000;

  if (
    !input.doctorId ||
    Number.isNaN(from.getTime()) ||
    Number.isNaN(to.getTime()) ||
    days <= 0 ||
    days > MAX_RANGE_DAYS
  ) {
    return { booked: [] };
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: input.doctorId,
      scheduledAt: { gte: from, lt: to },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    select: { scheduledAt: true },
  });

  return {
    booked: appointments.map((appointment) => appointment.scheduledAt.toISOString()),
  };
}
