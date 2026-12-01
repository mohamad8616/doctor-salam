import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("ایمیل معتبر نیست"),
  password: z.string().min(8, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
});

// Shared by the signup server action and the register form.
export const signupSchema = z.object({
  name: z
    .string("نام الزامی است")
    .min(2, "نام باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام باید حداکثر ۵۰ کاراکتر باشد"),
  email: z.email("ایمیل معتبر نیست"),
  password: z
    .string("رمز عبور الزامی است")
    .min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد")
    .max(50, "رمز عبور باید حداکثر ۵۰ کاراکتر باشد"),
});

export const registerSchema = signupSchema
  .extend({ confirmPassword: z.string() })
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
