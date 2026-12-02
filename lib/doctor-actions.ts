"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "./actions";
import { prisma } from "@/prisma/prisma";
import {
  failure,
  fieldErrorsOf,
  success,
  type FormState,
} from "./form-state";
import { VALIDATION_ERROR_MESSAGE } from "./auth-errors";
import { prescriptionFormSchema } from "./validations";

const VALIDATION_MESSAGE = VALIDATION_ERROR_MESSAGE;

type DoctorContext =
  | { ok: false; message: string }
  | {
      ok: true;
      userId: string;
      profile: NonNullable<
        Awaited<ReturnType<typeof prisma.doctorProfile.findUnique>>
      >;
    };

/** The signed-in doctor and their profile, or a message explaining why not. */
const requireDoctor = async (): Promise<DoctorContext> => {
  const session = await getSession();
  if (!session?.session) {
    return { ok: false, message: "برای انجام این کار ابتدا وارد حساب خود شوید." };
  }
  if (session.role !== "DOCTOR") {
    return { ok: false, message: "این کار فقط برای پزشکان مجاز است." };
  }

  const profile = await prisma.doctorProfile.findUnique({
    where: { userId: session.session.user.id },
  });
  if (!profile) {
    return {
      ok: false,
      message:
        "پروفایل پزشکی برای حساب شما ساخته نشده است. با مدیر سیستم تماس بگیرید.",
    };
  }

  return { ok: true, profile, userId: session.session.user.id };
};

const refreshDoctorPages = () => {
  revalidatePath("/doctor/dashboard");
  revalidatePath("/doctor/patients");
  revalidatePath("/doctor/appointments");
  revalidatePath("/doctor/prescriptions");
};

// DOCTOR - ACCEPT A WAITING PATIENT
export const acceptPatient = async (appointmentId: string): Promise<FormState> => {
  const doctor = await requireDoctor();
  if (!doctor.ok) return failure(doctor.message);

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { patient: { select: { name: true } } },
  });

  if (!appointment || appointment.doctorId !== doctor.profile.id) {
    return failure("این نوبت پیدا نشد یا به شما تعلق ندارد.");
  }
  if (appointment.status === "CONFIRMED") {
    return failure("این بیمار قبلا پذیرش شده است.");
  }
  if (appointment.status !== "PENDING") {
    return failure("این نوبت در وضعیتی نیست که بتوانید بپذیرید.");
  }

  try {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: "CONFIRMED" },
    });
  } catch (error) {
    console.error("Accept patient failed:", error);
    return failure("پذیرش بیمار انجام نشد. دوباره تلاش کنید.");
  }

  refreshDoctorPages();
  revalidatePath("/patient/appointments");
  return success(`بیمار ${appointment.patient.name} پذیرش شد.`);
};

// DOCTOR - CLOSE A VISIT
export const completeAppointment = async (
  appointmentId: string
): Promise<FormState> => {
  const doctor = await requireDoctor();
  if (!doctor.ok) return failure(doctor.message);

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });
  if (!appointment || appointment.doctorId !== doctor.profile.id) {
    return failure("این نوبت پیدا نشد یا به شما تعلق ندارد.");
  }
  if (appointment.status === "COMPLETED") {
    return failure("این ویزیت قبلا بسته شده است.");
  }
  if (appointment.status !== "CONFIRMED") {
    return failure("فقط نوبت پذیرش‌شده را می‌توان بست.");
  }

  try {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: "COMPLETED" },
    });
  } catch (error) {
    console.error("Complete appointment failed:", error);
    return failure("بستن ویزیت انجام نشد. دوباره تلاش کنید.");
  }

  refreshDoctorPages();
  revalidatePath("/patient/appointments");
  return success("ویزیت به‌عنوان انجام‌شده ثبت شد.");
};

// DOCTOR - WRITE A PRESCRIPTION FOR A PATIENT
export const issuePrescription = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const doctor = await requireDoctor();
  if (!doctor.ok) return failure(doctor.message);

  const parsed = prescriptionFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return failure(VALIDATION_MESSAGE, fieldErrorsOf(parsed.error.issues));
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: parsed.data.appointmentId },
    include: { patient: { select: { name: true } } },
  });

  if (!appointment || appointment.doctorId !== doctor.profile.id) {
    return failure("نوبت انتخاب‌شده پیدا نشد یا به شما تعلق ندارد.", {
      appointmentId: "نوبت معتبر نیست",
    });
  }
  if (appointment.status === "CANCELLED") {
    return failure("برای نوبت لغوشده نمی‌توان نسخه نوشت.", {
      appointmentId: "این نوبت لغو شده است",
    });
  }

  try {
    await prisma.$transaction([
      prisma.prescription.create({
        data: {
          doctorId: doctor.profile.id,
          patientId: appointment.patientId,
          appointmentId: appointment.id,
          diagnosis: parsed.data.diagnosis,
          notes: parsed.data.notes,
        },
      }),
      prisma.appointment.update({
        where: { id: appointment.id },
        data: { status: "COMPLETED" },
      }),
    ]);
  } catch (error) {
    console.error("Issue prescription failed:", error);
    return failure("ثبت نسخه انجام نشد. دوباره تلاش کنید.");
  }

  refreshDoctorPages();
  revalidatePath("/patient/prescriptions");
  revalidatePath("/patient/dashboard");
  return success(`نسخه برای ${appointment.patient.name} ثبت شد.`);
};
