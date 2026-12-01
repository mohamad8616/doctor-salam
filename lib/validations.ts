import { z } from "zod";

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

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type PrescriptionInput = z.infer<typeof prescriptionSchema>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
