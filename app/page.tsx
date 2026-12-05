import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSession } from "@/lib/actions";
import { getI18n } from "@/lib/i18n/server";

import { Calendar, Clock, Shield, Stethoscope } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t("سیستم نوبت دهی آنلاین"),
    description: t(
      "سیستم نوبت دهی آنلاین برای مطب پزشکان، بیمارستان‌ها، کلینیک‌ها و مراکز درمانی"
    ),
  };
}

export default async function Home() {
  const session = await getSession();
  const { t } = await getI18n();

  console.log(session);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          {t("سیستم نوبت دهی آنلاین")}
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          {t("رزرو نوبت به راحتی و در سریع‌ترین زمان ممکن")}
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/find">{t("جستجو و رزرو نوبت")}</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/about">{t("درباره ما")}</Link>
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-12">
          {t("ویژگی‌های ما")}
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <Calendar className="h-10 w-10 text-primary mb-2" />
              <CardTitle>{t("رزرو آسان")}</CardTitle>
              <CardDescription>{t("رزرو نوبت در چند کلیک")}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Clock className="h-10 w-10 text-primary mb-2" />
              <CardTitle>{t("۲۴/۷")}</CardTitle>
              <CardDescription>{t("دسترسی همیشگی به سیستم")}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Stethoscope className="h-10 w-10 text-primary mb-2" />
              <CardTitle>{t("پزشکان معتبر")}</CardTitle>
              <CardDescription>{t("دسترسی به بهترین پزشکان")}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-10 w-10 text-primary mb-2" />
              <CardTitle>{t("امن و مطمئن")}</CardTitle>
              <CardDescription>{t("حفظ حریم خصوصی شما")}</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>
    </div>
  );
}
