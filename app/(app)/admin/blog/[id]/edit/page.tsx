import { notFound } from "next/navigation";
import { BlogPostForm } from "@/components/dashboard/BlogPostForm";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ViewOnSiteLink } from "@/components/dashboard/ViewOnSiteLink";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { updateBlogPost } from "@/lib/blog-actions";
import { getI18n } from "@/lib/i18n/server";
import { isBlobConfigured } from "@/lib/storage";
import { prisma } from "@/prisma/prisma";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditBlogPostPage({ params }: PageProps) {
  const { id } = await params;
  const { t } = await getI18n();

  const [post, categories, doctors] = await Promise.all([
    prisma.blog.findUnique({ where: { id } }),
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

  if (!post) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("ویرایش مقاله")}
        description={post.title}
        actions={
          post.published ? (
            <ViewOnSiteLink
              href={`/blog/${post.slug}`}
              label={t("مشاهده در سایت")}
            />
          ) : undefined
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("اطلاعات مقاله")}</CardTitle>
          <CardDescription>
            {t("تغییرها پس از ذخیره در سایت عمومی نمایش داده می‌شوند.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BlogPostForm
            action={updateBlogPost}
            categories={categories}
            doctors={doctors.map((doctor) => ({
              id: doctor.id,
              name: doctor.user.name,
              specialty: doctor.specialty,
            }))}
            post={{
              id: post.id,
              title: post.title,
              slug: post.slug,
              excerpt: post.excerpt,
              content: post.content,
              coverImage: post.coverImage,
              readingMinutes: post.readingMinutes,
              categoryId: post.categoryId,
              doctorId: post.doctorId,
              published: post.published,
            }}
            configured={isBlobConfigured()}
          />
        </CardContent>
      </Card>
    </div>
  );
}
