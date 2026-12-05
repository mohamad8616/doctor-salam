"use server";

import { headers } from "next/headers";
import { auth } from "./auth";
import {
  isAuthField,
  resolveAuthError,
  VALIDATION_ERROR_MESSAGE,
  type AuthField,
} from "./auth-errors";
import { getTranslator } from "./i18n/server";
import type { Translate } from "./i18n/translate";
import { loginSchema, signupSchema } from "./validations";

export type AuthFieldErrors = Partial<Record<AuthField, string>>;

export type AuthActionResult =
  | { status: "success"; role: string | null }
  | { status: "error"; message: string; fieldErrors: AuthFieldErrors };

/** Turns a Zod failure into per-field messages keyed by the input name. */
const toFieldErrors = (
  issues: readonly { path: PropertyKey[]; message: string }[],
  t: Translate
): AuthFieldErrors => {
  const fieldErrors: AuthFieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    // Keep the first message per field; nested paths are not used by the auth forms.
    if (isAuthField(key) && !fieldErrors[key]) {
      fieldErrors[key] = t(issue.message);
    }
  }
  return fieldErrors;
};

const failedValidation = (
  issues: { path: PropertyKey[]; message: string }[],
  t: Translate
) => {
  const fieldErrors = toFieldErrors(issues, t);
  return {
    status: "error" as const,
    message:
      Object.keys(fieldErrors).length > 0
        ? t(VALIDATION_ERROR_MESSAGE)
        : t(issues[0]?.message ?? VALIDATION_ERROR_MESSAGE),
    fieldErrors,
  };
};

const failedAuth = (error: unknown, t: Translate): AuthActionResult => {
  const { message, field } = resolveAuthError(error);
  const translated = t(message);
  return {
    status: "error",
    message: translated,
    fieldErrors: field ? { [field]: translated } : {},
  };
};

// Signup
export const signup = async (formData: FormData): Promise<AuthActionResult> => {
  const t = await getTranslator();
  const validateData = signupSchema.safeParse(Object.fromEntries(formData));
  if (!validateData.success) {
    return failedValidation(validateData.error.issues, t);
  }

  try {
    const res = await auth.api.signUpEmail({
      body: {
        name: validateData.data.name.trim(),
        email: validateData.data.email.trim().toLowerCase(),
        password: validateData.data.password,
        callbackURL: process.env.BETTER_AUTH_URL,
        rememberMe: true,
      },
    });

    // Only the role is needed on the client; the session lives in a cookie.
    return { status: "success", role: res.user.role ?? null };
  } catch (error) {
    console.error("Signup failed:", error);
    return failedAuth(error, t);
  }
};

// Login
export const signIn = async (formData: FormData): Promise<AuthActionResult> => {
  const t = await getTranslator();
  const validateData = loginSchema.safeParse(Object.fromEntries(formData));
  if (!validateData.success) {
    return failedValidation(validateData.error.issues, t);
  }

  try {
    const res = await auth.api.signInEmail({
      body: {
        email: validateData.data.email.trim().toLowerCase(),
        password: validateData.data.password,
      },
    });

    return { status: "success", role: res.user.role ?? null };
  } catch (error) {
    console.error("Sign in failed:", error);
    return failedAuth(error, t);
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
