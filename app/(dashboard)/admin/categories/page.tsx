import { CategoryEditDialog } from "@/components/dashboard/CategoryEditDialog";
import { CategoryForm } from "@/components/dashboard/CategoryForm";
import { DeleteCategoryButton } from "@/components/dashboard/DeleteCategoryButton";
import { CategoryIcon } from "@/components/category-icon";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ViewOnSiteLink } from "@/components/dashboard/ViewOnSiteLink";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { specialtyTint } from "@/lib/specialty-tints";
import { cn } from "@/lib/utils";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { doctors: true } } },
  });
  const { t, locale } = await getI18n();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مدیریت دسته‌بندی‌ها")}
        description={t(
          "دسته‌بندی‌های تخصصی که پزشکان و بخش جستجو از آن‌ها استفاده می‌کنند"
        )}
        actions={
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              {t("صفحه اصلی")}
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("دسته‌بندی جدید")}</CardTitle>
            <CardDescription>
              {t("مثلا «قلب و عروق» یا «پوست و مو». نام دسته‌بندی باید یکتا باشد.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("دسته‌بندی‌های موجود")}</CardTitle>
            <CardDescription>
              {t("حذف دسته‌بندی، پزشکان آن را بدون دسته نمی‌کند.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categories.length > 0 ? (
              <ul className="divide-y">
                {categories.map((category) => (
                  <li
                    key={category.id}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                            specialtyTint(category.tint).tile
                          )}
                        >
                          <CategoryIcon
                            name={category.icon}
                            className={cn(
                              "h-4 w-4",
                              specialtyTint(category.tint).icon
                            )}
                          />
                        </span>
                        <p className="font-medium">{category.name}</p>
                      </div>
                      {category.description && (
                        <p className="text-muted-foreground">{category.description}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {t("{count} پزشک — ساخته‌شده در {date}", {
                          count: category._count.doctors,
                          date: formatDate(category.createdAt, locale),
                        })}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Badge variant="outline">
                          {t("{count} پزشک", { count: category._count.doctors })}
                        </Badge>
                        {category.showOnHome && (
                          <Badge variant="secondary">{t("صفحه اصلی")}</Badge>
                        )}
                      </div>
                      {category.slug && (
                        <ViewOnSiteLink
                          href={`/specialties/${category.slug}`}
                          label={t("مشاهده در سایت")}
                        />
                      )}
                      <CategoryEditDialog
                        category={{
                          id: category.id,
                          name: category.name,
                          description: category.description,
                          icon: category.icon,
                          tint: category.tint,
                          position: category.position,
                          showOnHome: category.showOnHome,
                        }}
                      />
                      <DeleteCategoryButton
                        categoryId={category.id}
                        name={category.name}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title={t("هنوز دسته‌بندی‌ای ثبت نشده است")}
                description={t("از فرم کنار، اولین دسته‌بندی تخصصی را بسازید.")}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
