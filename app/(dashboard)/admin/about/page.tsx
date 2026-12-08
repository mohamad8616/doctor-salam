import { ImageIcon } from "lucide-react";
import Image from "next/image";
import {
  AboutSectionCreateForm,
  AboutSectionEditDialog,
  AboutSettingsForm,
  DeleteAboutSectionButton,
} from "@/components/dashboard/AboutForms";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ViewOnSiteLink } from "@/components/dashboard/ViewOnSiteLink";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAboutForAdmin } from "@/lib/about";
import { getI18n } from "@/lib/i18n/server";
import { isBlobConfigured } from "@/lib/storage";
import { prisma } from "@/prisma/prisma";

/**
 * Editor for the public /about page: the hero copy on top and, below it, the
 * alternating text/photo bands in their display order.
 */
export default async function AdminAboutPage() {
  const { t } = await getI18n();

  const [{ page, sections }, library] = await Promise.all([
    getAboutForAdmin(),
    prisma.mediaFile.findMany({
      orderBy: { createdAt: "desc" },
      take: 24,
      select: { id: true, url: true, name: true },
    }),
  ]);

  const configured = isBlobConfigured();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("صفحه درباره ما")}
        description={t(
          "متن و تصویرهای صفحه «درباره ما» را بسازید و ویرایش کنید."
        )}
        actions={<ViewOnSiteLink href="/about" label={t("مشاهده در سایت")} />}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("سرصفحه صفحه")}</CardTitle>
          <CardDescription>
            {t("عنوان و زیرعنوانی که بالای صفحه درباره ما دیده می‌شود.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AboutSettingsForm
            title={page?.title}
            subtitle={page?.subtitle}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("بخش جدید")}</CardTitle>
            <CardDescription>
              {t(
                "هر بخش یک متن و یک تصویر دارد؛ بخش‌ها یکی‌درمیان متن‌اول و تصویراول چیده می‌شوند."
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AboutSectionCreateForm
              library={library}
              configured={configured}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("بخش‌های صفحه")}</CardTitle>
            <CardDescription>
              {t("{count} بخش ثبت شده است", { count: sections.length })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sections.length > 0 ? (
              <ul className="divide-y">
                {sections.map((section) => (
                  <li key={section.id} className="space-y-2 py-3 text-sm">
                    <div className="flex items-start gap-3">
                      <div className="relative flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                        {section.image ? (
                          <Image
                            src={section.image}
                            alt=""
                            fill
                            unoptimized
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <ImageIcon
                            className="h-5 w-5 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="font-medium">{section.heading}</p>
                        {section.eyebrow && (
                          <p className="text-xs text-muted-foreground">
                            {section.eyebrow}
                          </p>
                        )}
                        <p className="line-clamp-2 text-muted-foreground">
                          {section.body}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        {!section.published && (
                          <Badge variant="secondary">{t("منتشر نشده")}</Badge>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {t("ترتیب {order}", { order: section.position })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <AboutSectionEditDialog
                        section={{
                          id: section.id,
                          eyebrow: section.eyebrow,
                          heading: section.heading,
                          body: section.body,
                          image: section.image,
                          position: section.position,
                          published: section.published,
                        }}
                        library={library}
                        configured={configured}
                      />
                      <DeleteAboutSectionButton
                        id={section.id}
                        heading={section.heading}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title={t("هنوز بخشی ساخته نشده است")}
                description={t(
                  "از فرم کنار، اولین بخش صفحه درباره ما را بسازید."
                )}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
