"use server";

import { headers } from "next/headers";
import { auth } from "./auth";
import { loginSchema, signupSchema } from "./validations";

// Signup
export const signup = async (formData: FormData) => {
  const validateData = signupSchema.safeParse(Object.fromEntries(formData));
  if (!validateData.success) {
    throw new Error(validateData.error.message);
  }

  try {
    const res = await auth.api.signUpEmail({
      body: {
        name: validateData.data.name,
        email: validateData.data.email.toLowerCase(),
        password: validateData.data.password,
        callbackURL: process.env.BETTER_AUTH_URL,
        rememberMe: true,
      },
    });

    return { status: "success" as const, response: res };
  } catch (error) {
    console.error("Signup failed:", error);
    return { status: "error" as const, response: error };
  }
};

// Login
export const signIn = async (formData: FormData) => {
  const validateData = loginSchema.safeParse(Object.fromEntries(formData));
  if (!validateData.success) {
    throw new Error(validateData.error.message);
  }

  try {
    const res = await auth.api.signInEmail({
      body: {
        email: validateData.data.email.toLowerCase(),
        password: validateData.data.password,
      },
    });

    return { status: "success" as const, response: res, role: res.user.role };
  } catch (error) {
    console.error("Sign in failed:", error);
    return { status: "error" as const, response: error };
  }
};

export const getSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    return null;
  }
  return { session, role: session.user.role };
};
