import { PageHeader } from "@/components/dashboard/PageHeader";
import { BlogPostForm } from "@/components/dashboard/BlogPostForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createBlogPost } from "@/lib/blog-actions";
import { getI18n } from "@/lib/i18n/server";
import { isBlobConfigured } from "@/lib/storage";
import { prisma } from "@/prisma/prisma";

export default async function NewBlogPostPage() {
  const { t } = await getI18n();
  const [categories, doctors] = await Promise.all([
    prisma.blogCategory.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.doctorProfile.findMany({
      orderBy: { user: { name: "asc" } },
      select: {
        id: true,
        specialty: true,
        user: { select: { name: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مقاله جدید")}
        description={t("مقاله سلامت جدید بنویسید و منتشر کنید")}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("اطلاعات مقاله")}</CardTitle>
          <CardDescription>
            {t("نشانی یکتا به‌طور خودکار از عنوان ساخته می‌شود؛ می‌توانید آن را تغییر دهید.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BlogPostForm
            action={createBlogPost}
            categories={categories}
            doctors={doctors.map((doctor) => ({
              id: doctor.id,
              name: doctor.user.name,
              specialty: doctor.specialty,
            }))}
            configured={isBlobConfigured()}
          />
        </CardContent>
      </Card>
    </div>
  );
}
