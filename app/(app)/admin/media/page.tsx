import { FolderOpen, ImageIcon, Images } from "lucide-react";
import Link from "next/link";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { MediaCard } from "@/components/dashboard/MediaCard";
import { MediaFolderForm } from "@/components/dashboard/MediaFolderForm";
import { MediaUploader } from "@/components/dashboard/MediaUploader";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { SortSelect } from "@/components/dashboard/SortSelect";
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
import {
  DEFAULT_MEDIA_FOLDERS,
  MEDIA_SORT_LABELS,
  mediaOrderBy,
  parseMediaSort,
} from "@/lib/media";
import { isBlobConfigured } from "@/lib/storage";
import { prisma } from "@/prisma/prisma";

type PageProps = {
  searchParams: Promise<{ folder?: string; sort?: string }>;
};

export default async function AdminMediaPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const sort = parseMediaSort(params.sort);
  const folderSlug = params.folder;
  const { t, locale } = await getI18n();

  const activeFolder = folderSlug
    ? await prisma.mediaFolder.findUnique({ where: { slug: folderSlug } })
    : null;

  const [folders, files, total] = await Promise.all([
    prisma.mediaFolder.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { files: true } } },
    }),
    prisma.mediaFile.findMany({
      where: activeFolder ? { folderId: activeFolder.id } : {},
      orderBy: mediaOrderBy(sort),
      include: { folder: { select: { name: true } } },
    }),
    prisma.mediaFile.count(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مدیریت رسانه")}
        description={t("آپلود و مدیریت تصاویر بلاگ، پروفایل و مراکز درمانی")}
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/blog">
              <ImageIcon className="me-2 h-4 w-4" aria-hidden="true" />
              {t("مدیریت بلاگ")}
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("آپلود تصویر")}</CardTitle>
            <CardDescription>
              {t("فایل را در پوشه دلخواه ذخیره کنید؛ نشانی آن در بلاگ و پروفایل‌ها قابل استفاده است.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MediaUploader
              folders={
                folders.length > 0
                  ? folders.map((folder) => ({
                      slug: folder.slug,
                      name: folder.name,
                    }))
                  : DEFAULT_MEDIA_FOLDERS.map((folder) => ({
                      slug: folder.slug,
                      name: folder.name,
                    }))
              }
              configured={isBlobConfigured()}
              defaultFolder={activeFolder?.slug ?? "blog"}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("پوشه‌ها")}</CardTitle>
            <CardDescription>
              {t("هر رسانه در یک پوشه نگهداری می‌شود تا پیدا کردنش آسان باشد.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {folders.map((folder) => (
                <Badge
                  key={folder.id}
                  variant={activeFolder?.id === folder.id ? "default" : "outline"}
                  className="px-3 py-1"
                >
                  <Link href={`/admin/media?folder=${folder.slug}&sort=${sort}`}>
                    {t(folder.name)} ({folder._count.files})
                  </Link>
                </Badge>
              ))}
            </div>
            <MediaFolderForm />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant={activeFolder ? "outline" : "default"}>
            <Link href={`/admin/media?sort=${sort}`}>
              <Images className="me-2 h-4 w-4" aria-hidden="true" />
              {t("همه تصاویر")} ({total})
            </Link>
          </Button>
          {activeFolder && (
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              {t(activeFolder.name)}
            </span>
          )}
        </div>

        <SortSelect
          value={sort}
          params={{ folder: activeFolder?.slug }}
          options={Object.entries(MEDIA_SORT_LABELS).map(([value, label]) => ({
            value,
            label,
          }))}
        />
      </div>

      {files.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {files.map((file) => (
            <MediaCard
              key={file.id}
              file={{
                id: file.id,
                name: file.name,
                url: file.url,
                size: file.size,
                alt: file.alt,
                folderName: file.folder?.name ?? null,
                date: formatDate(file.createdAt, locale),
              }}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <EmptyList
              title={t("تصویری در این پوشه نیست")}
              description={t(
                "با فرم آپلود بالا اولین تصویر را اضافه کنید. پس از آپلود، نشانی آن برای کاور مقاله یا عکس پروفایل قابل استفاده است."
              )}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
