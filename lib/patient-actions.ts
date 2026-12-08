"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "./actions";
import { prisma } from "@/prisma/prisma";
import {
  failure,
  fieldErrorsOf,
  optionalText,
  success,
  type FormState,
} from "./form-state";
import { VALIDATION_ERROR_MESSAGE } from "./auth-errors";
import { getTranslator } from "./i18n/server";
import { bookingSchema } from "./validations";

type PatientContext =
  | { ok: false; message: string }
  | { ok: true; userId: string };

const requirePatient = async (): Promise<PatientContext> => {
  const session = await getSession();
  if (!session?.session) {
    return { ok: false, message: "برای رزرو نوبت ابتدا وارد حساب خود شوید." };
  }
  if (session.role !== "PATIENT") {
    return {
      ok: false,
      message: "رزرو نوبت فقط برای حساب‌های بیمار در دسترس است.",
    };
  }
  return { ok: true, userId: session.session.user.id };
};

// PATIENT - BOOK AN APPOINTMENT WITH A DOCTOR
export const bookAppointment = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const patient = await requirePatient();
  if (!patient.ok) return failure(t(patient.message));

  const parsed = bookingSchema.safeParse({
    ...Object.fromEntries(formData),
    reason: optionalText(formData.get("reason")),
  });
  if (!parsed.success) {
    return failure(t(VALIDATION_ERROR_MESSAGE), fieldErrorsOf(parsed.error.issues, t));
  }

  const scheduledAt = new Date(parsed.data.scheduledAt);
  if (Number.isNaN(scheduledAt.getTime())) {
    return failure(t("تاریخ و زمان انتخابی معتبر نیست."), {
      scheduledAt: t("تاریخ و زمان معتبر انتخاب کنید"),
    });
  }
  if (scheduledAt.getTime() < Date.now()) {
    return failure(t("زمان انتخابی گذشته است. زمان دیگری انتخاب کنید."), {
      scheduledAt: t("زمان نوبت باید بعد از الان باشد"),
    });
  }

  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: parsed.data.doctorId },
    select: { id: true, specialty: true, user: { select: { name: true } } },
  });
  if (!doctor) {
    return failure(t("پزشک انتخاب‌شده پیدا نشد."), {
      doctorId: t("پزشک انتخاب‌شده پیدا نشد"),
    });
  }

  const clash = await prisma.appointment.findFirst({
    where: {
      doctorId: doctor.id,
      scheduledAt,
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    select: { id: true },
  });
  if (clash) {
    return failure(t("این زمان برای این پزشک قبلا رزرو شده است."), {
      scheduledAt: t("این زمان قبلا رزرو شده است؛ زمان دیگری انتخاب کنید"),
    });
  }

  try {
    await prisma.appointment.create({
      data: {
        patientId: patient.userId,
        doctorId: doctor.id,
        scheduledAt,
        reason: parsed.data.reason,
        patientName: parsed.data.patientName,
        patientPhone: parsed.data.patientPhone,
      },
    });
  } catch (error) {
    console.error("Book appointment failed:", error);
    return failure(t("ثبت نوبت انجام نشد. دوباره تلاش کنید."));
  }

  revalidatePath("/patient/dashboard");
  revalidatePath("/patient/appointments");
  revalidatePath("/patient/book");
  revalidatePath("/doctor/dashboard");
  revalidatePath("/doctor/patients");
  revalidatePath("/admin/appointments");
  return success(
    t("درخواست نوبت با {name} ثبت شد و در انتظار تایید پزشک است.", {
      name: doctor.user.name,
    })
  );
};
