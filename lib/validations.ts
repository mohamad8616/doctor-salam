import { z } from "zod";
import { toLatinDigits } from "./digits";

const emailField = z.email("ایمیل معتبر نیست").max(254, "ایمیل بیش از حد طولانی است");

const passwordField = z
  .string("رمز عبور الزامی است")
  .min(1, "رمز عبور الزامی است")
  .max(50, "رمز عبور باید حداکثر ۵۰ کاراکتر باشد");

// Sign in only checks presence: accounts created earlier may have a shorter
// password than the current signup minimum, and length must not lock them out.
export const loginSchema = z.object({
  email: emailField,
  password: passwordField,
});

// Shared by the signup server action and the register form.
export const signupSchema = z.object({
  name: z
    .string("نام الزامی است")
    .min(2, "نام باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام باید حداکثر ۵۰ کاراکتر باشد"),
  email: emailField,
  password: passwordField.min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
});

export const registerSchema = signupSchema
  .extend({
    confirmPassword: z
      .string("تکرار رمز عبور الزامی است")
      .min(1, "تکرار رمز عبور الزامی است"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "رمزهای عبور مطابقت ندارند",
    path: ["confirmPassword"],
  });

export const appointmentSchema = z.object({
  doctorId: z.string().min(1, "لطفا پزشک را انتخاب کنید"),

  // Single datetime used everywhere (API + Prisma)
  scheduledAt: z.coerce
    .date()
    .refine(
      (date) => date instanceof Date && !isNaN(date.getTime()),
      "لطفا تاریخ و زمان را انتخاب کنید"
    ),

  reason: z.string().optional(),
});

export const prescriptionSchema = z.object({
  appointmentId: z.string().min(1, "لطفا نوبت را انتخاب کنید"),
  diagnosis: z.string().optional(),
  medications: z.array(
    z.object({
      name: z.string().min(1, "نام دارو الزامی است"),
      dosage: z.string().optional(),
      frequency: z.string().optional(),
      duration: z.string().optional(),
    })
  ),
  instructions: z.string().optional(),
});

export const adminCreateUserSchema = signupSchema.extend({
  role: z.enum(["PATIENT", "DOCTOR"]).optional(),
});

// Admin: add a doctor manually (account + doctor profile in one step).
export const createDoctorSchema = z.object({
  name: z
    .string("نام پزشک الزامی است")
    .trim()
    .min(2, "نام باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام باید حداکثر ۵۰ کاراکتر باشد"),
  email: emailField,
  password: passwordField.min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
  specialty: z
    .string("تخصص پزشک الزامی است")
    .trim()
    .min(2, "تخصص باید حداقل ۲ کاراکتر باشد")
    .max(60, "تخصص باید حداکثر ۶۰ کاراکتر باشد"),
  licenseId: z.string().trim().max(40, "شماره نظام پزشکی حداکثر ۴۰ کاراکتر است").optional(),
  categoryId: z.string().optional(),
});

// Admin: categories (medical specialties) shown on the site.
export const categorySchema = z.object({
  name: z
    .string("نام دسته‌بندی الزامی است")
    .trim()
    .min(2, "نام دسته‌بندی باید حداقل ۲ کاراکتر باشد")
    .max(60, "نام دسته‌بندی باید حداکثر ۶۰ کاراکتر باشد"),
  description: z
    .string()
    .trim()
    .max(200, "توضیح دسته‌بندی حداکثر ۲۰۰ کاراکتر است")
    .optional(),
});

// Patient: book an appointment. `scheduledAt` is the ISO instant of a slot the
// wizard offers, and the contact fields let the doctor reach the patient.
export const bookingSchema = z.object({
  doctorId: z.string("لطفا پزشک را انتخاب کنید").min(1, "لطفا پزشک را انتخاب کنید"),
  scheduledAt: z
    .string("لطفا تاریخ و زمان نوبت را انتخاب کنید")
    .min(1, "لطفا تاریخ و زمان نوبت را انتخاب کنید"),
  patientName: z
    .string()
    .trim()
    .min(2, "نام و نام خانوادگی را کامل بنویسید")
    .max(60, "نام حداکثر ۶۰ نویسه است"),
  patientPhone: z
    .string()
    .min(1, "شماره موبایل را بنویسید")
    // Digits typed on a Persian keyboard are stored as ASCII.
    .transform((value) => toLatinDigits(value).replace(/\D/g, ""))
    .refine(
      (value) => /^09\d{9}$/.test(value),
      "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود"
    ),
  reason: z
    .string()
    .trim()
    .max(300, "توضیحات حداکثر ۳۰۰ کاراکتر است")
    .optional(),
});

// Doctor: write a prescription for a visit.
export const prescriptionFormSchema = z.object({
  appointmentId: z.string().min(1, "لطفا نوبت بیمار را انتخاب کنید"),
  diagnosis: z
    .string("تشخیص بیماری الزامی است")
    .trim()
    .min(3, "تشخیص بیماری را بنویسید")
    .max(200, "تشخیص بیماری حداکثر ۲۰۰ کاراکتر است"),
  notes: z
    .string("متن نسخه الزامی است")
    .trim()
    .min(3, "داروها و توصیه‌های درمانی را بنویسید")
    .max(1000, "متن نسخه حداکثر ۱۰۰۰ کاراکتر است"),
});

// Public comment on an article, a doctor or a facility: name, text and 1–5
// stars, plus the id of exactly one target.
export const commentSchema = z.object({
  authorName: z
    .string("نام الزامی است")
    .trim()
    .min(2, "نام باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام باید حداکثر ۵۰ کاراکتر باشد"),
  body: z
    .string("متن نظر الزامی است")
    .trim()
    .min(3, "متن نظر باید حداقل ۳ کاراکتر باشد")
    .max(1000, "متن نظر حداکثر ۱۰۰۰ کاراکتر است"),
  rating: z.coerce
    .number("امتیاز را انتخاب کنید")
    .int("امتیاز باید بین ۱ تا ۵ باشد")
    .min(1, "امتیاز را انتخاب کنید")
    .max(5, "امتیاز باید بین ۱ تا ۵ باشد"),
  blogId: z.string().optional(),
  doctorId: z.string().optional(),
  facilityId: z.string().optional(),
  path: z.string().optional(),
});

export type CommentInput = z.infer<typeof commentSchema>;

export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type PrescriptionFormInput = z.infer<typeof prescriptionFormSchema>;

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type PrescriptionInput = z.infer<typeof prescriptionSchema>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
