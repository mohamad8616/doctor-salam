// Translates the errors better-auth raises for email/password auth into Persian
// messages, and says which form field should show the message.

export type AuthField = "name" | "email" | "password" | "confirmPassword";

export const AUTH_FIELDS: readonly AuthField[] = [
  "name",
  "email",
  "password",
  "confirmPassword",
];

export const isAuthField = (value: unknown): value is AuthField =>
  typeof value === "string" && (AUTH_FIELDS as readonly string[]).includes(value);

type AuthErrorInfo = {
  message: string;
  field?: AuthField;
};

const AUTH_ERROR_MESSAGES: Record<string, AuthErrorInfo> = {
  // Sign in
  INVALID_EMAIL_OR_PASSWORD: {
    message: "ایمیل یا رمز عبور اشتباه است",
  },
  CREDENTIAL_ACCOUNT_NOT_FOUND: {
    message: "حسابی با این ایمیل پیدا نشد",
    field: "email",
  },
  // Sign up
  USER_ALREADY_EXISTS: {
    message: "این ایمیل قبلا ثبت شده است. وارد شوید یا ایمیل دیگری انتخاب کنید",
    field: "email",
  },
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: {
    message: "این ایمیل قبلا ثبت شده است. وارد شوید یا ایمیل دیگری انتخاب کنید",
    field: "email",
  },
  PASSWORD_TOO_SHORT: {
    message: "رمز عبور باید حداقل ۶ کاراکتر باشد",
    field: "password",
  },
  PASSWORD_TOO_LONG: {
    message: "رمز عبور باید حداکثر ۵۰ کاراکتر باشد",
    field: "password",
  },
  INVALID_EMAIL: {
    message: "ایمیل معتبر نیست",
    field: "email",
  },
  INVALID_PASSWORD: {
    message: "رمز عبور معتبر نیست",
    field: "password",
  },
  EMAIL_NOT_VERIFIED: {
    message: "ایمیل شما تایید نشده است. ابتدا ایمیل خود را تایید کنید",
    field: "email",
  },
  // Shared
  BANNED_USER: {
    message: "حساب شما مسدود شده است",
  },
  TOO_MANY_REQUESTS: {
    message: "تعداد تلاش‌ها زیاد بود. کمی صبر کنید و دوباره تلاش کنید",
  },
  SESSION_EXPIRED: {
    message: "نشست شما منقضی شده است. دوباره وارد شوید",
  },
};

export const VALIDATION_ERROR_MESSAGE = "لطفا خطاهای مشخص‌شده را برطرف کنید";

export const UNEXPECTED_AUTH_ERROR =
  "خطای غیرمنتظره‌ای رخ داد. لطفا دوباره تلاش کنید";

const isPersian = (text: string) => /[\u0600-\u06FF]/.test(text);

type BetterAuthError = {
  body?: { code?: unknown; message?: unknown };
  status?: unknown;
};

/**
 * better-auth throws `APIError`s whose `body.code` identifies the failure
 * (`INVALID_EMAIL_OR_PASSWORD`, `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`, …).
 * Codes we do not know fall back to the library message when it is already
 * Persian (e.g. the admin plugin's `bannedUserMessage`), then to a generic one.
 */
export const resolveAuthError = (error: unknown): AuthErrorInfo => {
  const { body, status } = (error ?? {}) as BetterAuthError;

  const code = typeof body?.code === "string" ? body.code : undefined;
  if (code && AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code];
  }

  if (status === 429) {
    return AUTH_ERROR_MESSAGES.TOO_MANY_REQUESTS;
  }

  if (typeof body?.message === "string" && isPersian(body.message)) {
    return { message: body.message };
  }

  return { message: UNEXPECTED_AUTH_ERROR };
};
