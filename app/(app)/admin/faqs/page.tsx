import { FaqCreateForm, FaqEditDialog, DeleteFaqButton } from "@/components/dashboard/FaqForms";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFaqsForAdmin } from "@/lib/faqs";
import { getI18n } from "@/lib/i18n/server";

const AUDIENCE_LABELS = {
  PATIENT: "بیماران",
  DOCTOR: "پزشکان",
  GENERAL: "عمومی",
} as const;

/** Every question of the home page FAQ section, grouped by audience. */
export default async function AdminFaqsPage() {
  const { t } = await getI18n();
  const faqs = await getFaqsForAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("سوالات متداول")}
        description={t(
          "پرسش‌های بخش «سوالات شما، پاسخ‌های شفاف ما» در صفحه اصلی را بسازید و ویرایش کنید."
        )}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("پرسش جدید")}</CardTitle>
            <CardDescription>
              {t(
                "پرسش را همراه پاسخ کوتاه بنویسید و مشخص کنید برای بیماران، پزشکان یا همه است."
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FaqCreateForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("پرسش‌های موجود")}</CardTitle>
            <CardDescription>
              {t("{count} پرسش ثبت شده است", { count: faqs.length })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {faqs.length > 0 ? (
              <ul className="divide-y">
                {faqs.map((faq) => (
                  <li key={faq.id} className="space-y-2 py-3 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-medium">{faq.question}</p>
                        <p className="line-clamp-2 text-muted-foreground">
                          {faq.answer}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant="outline">
                          {t(AUDIENCE_LABELS[faq.audience])}
                        </Badge>
                        {!faq.published && (
                          <Badge variant="secondary">{t("منتشر نشده")}</Badge>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {t("ترتیب {order}", { order: faq.position })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <FaqEditDialog
                        faq={{
                          id: faq.id,
                          question: faq.question,
                          answer: faq.answer,
                          questionEn: faq.questionEn,
                          answerEn: faq.answerEn,
                          questionCkb: faq.questionCkb,
                          answerCkb: faq.answerCkb,
                          audience: faq.audience,
                          position: faq.position,
                          published: faq.published,
                        }}
                      />
                      <DeleteFaqButton id={faq.id} question={faq.question} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title={t("هنوز پرسشی ثبت نشده است")}
                description={t("از فرم کنار، اولین پرسش متداول را بسازید.")}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
