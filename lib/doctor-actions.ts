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
import { getTranslator } from "./i18n/server";
import type { Translate } from "./i18n/translate";
import { prescriptionFormSchema } from "./validations";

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

const refuse = (message: string, t: Translate) => failure(t(message));

// DOCTOR - ACCEPT A WAITING PATIENT
export const acceptPatient = async (appointmentId: string): Promise<FormState> => {
  const t = await getTranslator();
  const doctor = await requireDoctor();
  if (!doctor.ok) return refuse(doctor.message, t);

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { patient: { select: { name: true } } },
  });

  if (!appointment || appointment.doctorId !== doctor.profile.id) {
    return refuse("این نوبت پیدا نشد یا به شما تعلق ندارد.", t);
  }
  if (appointment.status === "CONFIRMED") {
    return refuse("این بیمار قبلا پذیرش شده است.", t);
  }
  if (appointment.status !== "PENDING") {
    return refuse("این نوبت در وضعیتی نیست که بتوانید بپذیرید.", t);
  }

  try {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: "CONFIRMED" },
    });
  } catch (error) {
    console.error("Accept patient failed:", error);
    return refuse("پذیرش بیمار انجام نشد. دوباره تلاش کنید.", t);
  }

  refreshDoctorPages();
  revalidatePath("/patient/appointments");
  return success(t("بیمار {name} پذیرش شد.", { name: appointment.patient.name }));
};

// DOCTOR - CLOSE A VISIT
export const completeAppointment = async (
  appointmentId: string
): Promise<FormState> => {
  const t = await getTranslator();
  const doctor = await requireDoctor();
  if (!doctor.ok) return refuse(doctor.message, t);

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });
  if (!appointment || appointment.doctorId !== doctor.profile.id) {
    return refuse("این نوبت پیدا نشد یا به شما تعلق ندارد.", t);
  }
  if (appointment.status === "COMPLETED") {
    return refuse("این ویزیت قبلا بسته شده است.", t);
  }
  if (appointment.status !== "CONFIRMED") {
    return refuse("فقط نوبت پذیرش‌شده را می‌توان بست.", t);
  }

  try {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: "COMPLETED" },
    });
  } catch (error) {
    console.error("Complete appointment failed:", error);
    return refuse("بستن ویزیت انجام نشد. دوباره تلاش کنید.", t);
  }

  refreshDoctorPages();
  revalidatePath("/patient/appointments");
  return success(t("ویزیت به‌عنوان انجام‌شده ثبت شد."));
};

// DOCTOR - WRITE A PRESCRIPTION FOR A PATIENT
export const issuePrescription = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const doctor = await requireDoctor();
  if (!doctor.ok) return refuse(doctor.message, t);

  const parsed = prescriptionFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return failure(
      t(VALIDATION_ERROR_MESSAGE),
      fieldErrorsOf(parsed.error.issues, t)
    );
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: parsed.data.appointmentId },
    include: { patient: { select: { name: true } } },
  });

  if (!appointment || appointment.doctorId !== doctor.profile.id) {
    return failure(t("نوبت انتخاب‌شده پیدا نشد یا به شما تعلق ندارد."), {
      appointmentId: t("نوبت معتبر نیست"),
    });
  }
  if (appointment.status === "CANCELLED") {
    return failure(t("برای نوبت لغوشده نمی‌توان نسخه نوشت."), {
      appointmentId: t("این نوبت لغو شده است"),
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
    return refuse("ثبت نسخه انجام نشد. دوباره تلاش کنید.", t);
  }

  refreshDoctorPages();
  revalidatePath("/patient/prescriptions");
  revalidatePath("/patient/dashboard");
  return success(t("نسخه برای {name} ثبت شد.", { name: appointment.patient.name }));
};
