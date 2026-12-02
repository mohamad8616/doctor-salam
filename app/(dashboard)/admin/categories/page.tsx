import { CategoryForm } from "@/components/dashboard/CategoryForm";
import { DeleteCategoryButton } from "@/components/dashboard/DeleteCategoryButton";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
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
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { doctors: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="مدیریت دسته‌بندی‌ها"
        description="دسته‌بندی‌های تخصصی که پزشکان و بخش جستجو از آن‌ها استفاده می‌کنند"
        actions={
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              صفحه اصلی
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">دسته‌بندی جدید</CardTitle>
            <CardDescription>
              مثلا «قلب و عروق» یا «پوست و مو». نام دسته‌بندی باید یکتا باشد.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">دسته‌بندی‌های موجود</CardTitle>
            <CardDescription>حذف دسته‌بندی، پزشکان آن را بدون دسته نمی‌کند.</CardDescription>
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
                      <p className="font-medium">{category.name}</p>
                      {category.description && (
                        <p className="text-muted-foreground">{category.description}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {category._count.doctors} پزشک — ساخته‌شده در{" "}
                        {formatDate(category.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline">{category._count.doctors} پزشک</Badge>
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
                title="هنوز دسته‌بندی‌ای ثبت نشده است"
                description="از فرم کنار، اولین دسته‌بندی تخصصی را بسازید."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
