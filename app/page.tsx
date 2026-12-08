import { BlogShowcase } from "@/components/home/BlogShowcase";
import { FaqSection } from "@/components/home/FaqSection";
import { HealthShowcase } from "@/components/home/HealthShowcase";
import { SpecialtyGrid } from "@/components/home/SpecialtyGrid";
import { TestimonialsSlider } from "@/components/home/TestimonialsSlider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSession } from "@/lib/actions";
import { getI18n } from "@/lib/i18n/server";
import { getHomeBlogPosts } from "@/lib/blog";
import { getPublishedFaqs } from "@/lib/faqs";
import { getHomeSpecialties } from "@/lib/specialties";
import { getTestimonials } from "@/lib/testimonials";
import { prisma } from "@/prisma/prisma";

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
  const [
    doctors,
    facilities,
    specialties,
    homeSpecialties,
    blogPosts,
    faqs,
    testimonials,
    testimonialCount,
  ] = await Promise.all([
    prisma.doctorProfile.count(),
    prisma.facility.count(),
    prisma.category.count(),
    getHomeSpecialties(),
    getHomeBlogPosts(8),
    getPublishedFaqs(),
    getTestimonials(12),
    prisma.testimonial.count({ where: { published: true } }),
  ]);

  console.log(session);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="animate-fade-up text-4xl md:text-6xl font-bold mb-6">
          {t("سیستم نوبت دهی آنلاین")}
        </h1>
        <p className="animate-fade-up text-xl text-muted-foreground mb-8 max-w-2xl mx-auto [animation-delay:100ms]">
          {t("رزرو نوبت به راحتی و در سریع‌ترین زمان ممکن")}
        </p>
        <div className="animate-fade-up flex gap-4 justify-center [animation-delay:200ms]">
          <Button size="lg" asChild>
            <Link href="/find">{t("جستجو و رزرو نوبت")}</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/about">{t("درباره ما")}</Link>
          </Button>
        </div>
      </section>

      <SpecialtyGrid t={t} specialties={homeSpecialties} />

      <HealthShowcase
        t={t}
        counts={{ doctors, facilities, specialties }}
      />

      {/* Patient reviews */}
      {testimonials.length > 0 && (
        <TestimonialsSlider items={testimonials} count={testimonialCount} />
      )}

      {/* Health magazine */}
      <BlogShowcase posts={blogPosts} />

      {/* Frequently asked questions */}
      <FaqSection items={faqs} />

      {/* Features Section */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="reveal text-3xl font-bold text-center mb-12">
          {t("ویژگی‌های ما")}
        </h2>
        <div className="reveal grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="card-lift">
            <CardHeader>
              <Calendar className="h-10 w-10 text-primary mb-2" />
              <CardTitle>{t("رزرو آسان")}</CardTitle>
              <CardDescription>{t("رزرو نوبت در چند کلیک")}</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-lift">
            <CardHeader>
              <Clock className="h-10 w-10 text-primary mb-2" />
              <CardTitle>{t("۲۴/۷")}</CardTitle>
              <CardDescription>{t("دسترسی همیشگی به سیستم")}</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-lift">
            <CardHeader>
              <Stethoscope className="h-10 w-10 text-primary mb-2" />
              <CardTitle>{t("پزشکان معتبر")}</CardTitle>
              <CardDescription>{t("دسترسی به بهترین پزشکان")}</CardDescription>
            </CardHeader>
          </Card>

          <Card className="card-lift">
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
