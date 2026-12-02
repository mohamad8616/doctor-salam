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
import { bookingSchema } from "./validations";

const VALIDATION_MESSAGE = VALIDATION_ERROR_MESSAGE;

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
  const patient = await requirePatient();
  if (!patient.ok) return failure(patient.message);

  const parsed = bookingSchema.safeParse({
    ...Object.fromEntries(formData),
    reason: optionalText(formData.get("reason")),
  });
  if (!parsed.success) {
    return failure(VALIDATION_MESSAGE, fieldErrorsOf(parsed.error.issues));
  }

  const scheduledAt = new Date(parsed.data.scheduledAt);
  if (Number.isNaN(scheduledAt.getTime())) {
    return failure("تاریخ و زمان انتخابی معتبر نیست.", {
      scheduledAt: "تاریخ و زمان معتبر انتخاب کنید",
    });
  }
  if (scheduledAt.getTime() < Date.now()) {
    return failure("زمان انتخابی گذشته است. زمان دیگری انتخاب کنید.", {
      scheduledAt: "زمان نوبت باید بعد از الان باشد",
    });
  }

  const doctor = await prisma.doctorProfile.findUnique({
    where: { id: parsed.data.doctorId },
    select: { id: true, specialty: true, user: { select: { name: true } } },
  });
  if (!doctor) {
    return failure("پزشک انتخاب‌شده پیدا نشد.", {
      doctorId: "پزشک انتخاب‌شده پیدا نشد",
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
    return failure("این زمان برای این پزشک قبلا رزرو شده است.", {
      scheduledAt: "این زمان قبلا رزرو شده است؛ زمان دیگری انتخاب کنید",
    });
  }

  try {
    await prisma.appointment.create({
      data: {
        patientId: patient.userId,
        doctorId: doctor.id,
        scheduledAt,
        reason: parsed.data.reason,
      },
    });
  } catch (error) {
    console.error("Book appointment failed:", error);
    return failure("ثبت نوبت انجام نشد. دوباره تلاش کنید.");
  }

  revalidatePath("/patient/dashboard");
  revalidatePath("/patient/appointments");
  revalidatePath("/patient/book");
  revalidatePath("/doctor/dashboard");
  revalidatePath("/doctor/patients");
  revalidatePath("/admin/appointments");
  return success(
    `درخواست نوبت با ${doctor.user.name} ثبت شد و در انتظار تایید پزشک است.`
  );
};
