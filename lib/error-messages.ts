export type ErrorKind = "database" | "network" | "forbidden" | "unknown";

export type ErrorInfo = {
  kind: ErrorKind;
  title: string;
  description: string;
};

const DATABASE_PATTERN =
  /ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EHOSTUNREACH|P1001|P1002|P1017|PrismaClientInitializationError|PrismaClientRustPanicError|Can't reach database server|connect ECONNREFUSED/i;

const NETWORK_PATTERN = /Failed to fetch|NetworkError|Load failed|fetch failed/i;

const FORBIDDEN_PATTERN = /\bForbidden\b|\bUnauthorized\b|not authorized|permission denied/i;

/**
 * Maps a thrown error to a message a normal user can act on. The error text is
 * only used for classification; nothing technical is shown to the user.
 */
export const describeError = (error: unknown): ErrorInfo => {
  const text =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === "string"
        ? error
        : "";

  if (DATABASE_PATTERN.test(text)) {
    return {
      kind: "database",
      title: "ارتباط با پایگاه داده برقرار نشد",
      description:
        "در حال حاضر امکان خواندن اطلاعات وجود ندارد. چند لحظه صبر کنید و دوباره تلاش کنید.",
    };
  }

  if (NETWORK_PATTERN.test(text)) {
    return {
      kind: "network",
      title: "ارتباط با سرور برقرار نشد",
      description:
        "اتصال اینترنت شما قطع شده یا سرور پاسخ نمی‌دهد. اتصال خود را بررسی کنید و دوباره تلاش کنید.",
    };
  }

  if (FORBIDDEN_PATTERN.test(text)) {
    return {
      kind: "forbidden",
      title: "اجازه دسترسی به این بخش را ندارید",
      description:
        "حساب شما مجوز مشاهده این صفحه را ندارد. اگر فکر می‌کنید اشتباهی رخ داده با پشتیبانی تماس بگیرید.",
    };
  }

  return {
    kind: "unknown",
    title: "خطای غیرمنتظره‌ای رخ داد",
    description:
      "مشکلی در نمایش این صفحه پیش آمد. یک‌بار دیگر تلاش کنید؛ اگر تکرار شد کمی بعد سر بزنید.",
  };
};
