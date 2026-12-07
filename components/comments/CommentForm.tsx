"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Loader2, Send, Star } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { addComment } from "@/lib/comment-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import type { CommentTarget } from "@/lib/comments";

/**
 * Comment box: a name, a 1–5 star picker (a real radiogroup, so arrow keys and
 * screen readers work), the text and the id of the page being commented on.
 */
export const CommentForm = ({
  target,
  path,
  defaultName,
}: {
  target: CommentTarget;
  path: string;
  defaultName?: string;
}) => {
  const { t } = useI18n();
  const [rating, setRating] = useState(0);
  const [state, formAction, pending] = useActionState(
    addComment,
    IDLE_FORM_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);
  const starRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (state.status !== "success") return;
    formRef.current?.reset();
    // Clear the stars after paint; setting state straight from the effect body
    // is discouraged (cascading render).
    const frame = window.requestAnimationFrame(() => setRating(0));
    return () => window.cancelAnimationFrame(frame);
  }, [state]);

  // Roving focus across the stars, as a radiogroup is expected to behave.
  const onStarKeyDown = (event: React.KeyboardEvent, index: number) => {
    const keys: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowUp: 1,
    };
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setRating(index + 1);
      return;
    }
    const step = keys[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(Math.max(index + step, 0), 4);
    setRating(next + 1);
    starRefs.current[next]?.focus();
  };

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      {"blogId" in target && (
        <input type="hidden" name="blogId" value={target.blogId} />
      )}
      {"doctorId" in target && (
        <input type="hidden" name="doctorId" value={target.doctorId} />
      )}
      {"facilityId" in target && (
        <input type="hidden" name="facilityId" value={target.facilityId} />
      )}
      <input type="hidden" name="path" value={path} />
      <input type="hidden" name="rating" value={rating || ""} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={t("نام شما")}
          htmlFor="comment-name"
          error={state.fieldErrors?.authorName}
        >
          <Input
            id="comment-name"
            name="authorName"
            defaultValue={defaultName}
            required
            maxLength={50}
            autoComplete="name"
          />
        </Field>

        <Field
          label={t("امتیاز شما")}
          htmlFor="comment-rating"
          error={state.fieldErrors?.rating}
        >
          <div
            id="comment-rating"
            role="radiogroup"
            aria-label={t("امتیاز شما")}
            dir="ltr"
            className="flex h-9 items-center gap-1 text-amber-500"
          >
            {Array.from({ length: 5 }, (_, index) => {
              const value = index + 1;
              const selected = value <= rating;
              return (
                <button
                  key={value}
                  ref={(node) => {
                    starRefs.current[index] = node;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={t("امتیاز {rating} از ۵", { rating: value })}
                  tabIndex={rating === value || (rating === 0 && index === 0) ? 0 : -1}
                  onClick={() => setRating(value)}
                  onKeyDown={(event) => onStarKeyDown(event, index)}
                  className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Star
                    className="h-6 w-6"
                    fill={selected ? "currentColor" : "none"}
                    strokeWidth={selected ? 0 : 1.5}
                  />
                </button>
              );
            })}
          </div>
        </Field>
      </div>

      <Field
        label={t("متن نظر")}
        htmlFor="comment-body"
        error={state.fieldErrors?.body}
      >
        <Textarea
          id="comment-body"
          name="body"
          rows={4}
          required
          maxLength={1000}
          placeholder={t("تجربه خود را با دیگران به اشتراک بگذارید…")}
        />
      </Field>

      {state.status !== "idle" && state.message && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "text-sm font-medium text-destructive"
              : "text-sm font-medium text-emerald-600 dark:text-emerald-400"
          }
        >
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4" aria-hidden="true" />
        )}
        {t("ثبت نظر")}
      </Button>
    </form>
  );
};
