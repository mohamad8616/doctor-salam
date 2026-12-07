import { MessageSquare, Star, User } from "lucide-react";
import { CommentForm } from "@/components/comments/CommentForm";
import { StarRating } from "@/components/comments/StarRating";
import { Card, CardContent } from "@/components/ui/card";
import { getSession } from "@/lib/actions";
import { getCommentSummary, getComments, type CommentTarget } from "@/lib/comments";
import { formatDate } from "@/lib/format";
import { HTML_LANG } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

/**
 * Comments block shared by articles, doctor profiles and facility pages: the
 * average rating, the comment form and the newest comments. `path` is the public
 * URL the action revalidates after saving.
 */
export const CommentSection = async ({
  target,
  path,
}: {
  target: CommentTarget;
  path: string;
}) => {
  const { t, locale } = await getI18n();
  const [comments, summary, session] = await Promise.all([
    getComments(target),
    getCommentSummary(target),
    getSession(),
  ]);

  const average = new Intl.NumberFormat(HTML_LANG[locale], {
    maximumFractionDigits: 1,
  }).format(summary.average);

  return (
    <section id="comments" className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <MessageSquare className="h-5 w-5 text-primary" aria-hidden="true" />
            {t("نظرات و امتیازها")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("{count} نظر ثبت شده است.", { count: summary.count })}
          </p>
        </div>

        {summary.count > 0 && (
          <div className="flex items-center gap-3 rounded-xl border bg-muted/40 px-4 py-2">
            <span className="flex items-center gap-1 text-2xl font-bold">
              {average}
              <Star className="h-4 w-4 text-amber-500" fill="currentColor" strokeWidth={0} aria-hidden="true" />
            </span>
            <div className="text-xs text-muted-foreground">
              <div className="flex text-amber-500">
                <StarRating rating={summary.average} />
              </div>
              <span>{t("میانگین امتیاز {rating} از ۵", { rating: average })}</span>
            </div>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-1">
            <h3 className="font-semibold">{t("نظر خود را بنویسید")}</h3>
            <p className="text-sm text-muted-foreground">
              {t("تجربه‌تان را با یک امتیاز از ۱ تا ۵ ثبت کنید.")}
            </p>
          </div>
          <CommentForm
            target={target}
            path={path}
            defaultName={session?.session.user.name ?? ""}
          />
        </CardContent>
      </Card>

      {comments.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          {t("هنوز نظری ثبت نشده است. اولین نظر را شما بنویسید.")}
        </p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {comments.map((comment) => (
            <li key={comment.id} className="space-y-2 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{comment.authorName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(comment.createdAt, locale)}
                    </p>
                  </div>
                </div>
                <div
                  role="img"
                  aria-label={t("امتیاز {rating} از ۵", { rating: comment.rating })}
                  className="flex text-amber-500"
                >
                  <StarRating rating={comment.rating} />
                </div>
              </div>
              <p className="text-sm leading-7 text-muted-foreground">
                {comment.body}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
