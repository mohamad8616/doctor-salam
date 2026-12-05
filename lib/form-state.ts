import type { Translate } from "./i18n/translate";

// Shared shape for every dashboard form that talks to a server action.
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

export const IDLE_FORM_STATE: FormState = { status: "idle" };

export const failure = (
  message: string,
  fieldErrors?: Record<string, string>
): FormState => ({ status: "error", message, fieldErrors });

export const success = (message: string): FormState => ({
  status: "success",
  message,
});

/** First Zod message per field, keyed by the input name. */
export const fieldErrorsOf = (
  issues: readonly { path: PropertyKey[]; message: string }[],
  t?: Translate
): Record<string, string> => {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) {
      fieldErrors[key] = t ? t(issue.message) : issue.message;
    }
  }
  return fieldErrors;
};

/** Translates every field message of a parsed form (Zod messages are keys). */
export const translateFieldErrors = (
  fieldErrors: Record<string, string> | undefined,
  t: Translate
): Record<string, string> | undefined =>
  fieldErrors
    ? Object.fromEntries(
        Object.entries(fieldErrors).map(([field, message]) => [field, t(message)])
      )
    : undefined;

/** Turns an empty FormData value into `undefined` so `.optional()` accepts it. */
export const optionalText = (value: FormDataEntryValue | null) => {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length > 0 ? text : undefined;
};
