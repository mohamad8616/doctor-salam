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
import { JsonLd } from "@/components/seo/json-ld";
import { getI18n } from "@/lib/i18n/server";
import { getHomeBlogPosts } from "@/lib/blog";
import { getPublishedFaqs } from "@/lib/faqs";
import { getHomeSpecialties } from "@/lib/specialties";
import { getTestimonials } from "@/lib/testimonials";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { prisma } from "@/prisma/prisma";

import { Calendar, Clock, Shield, Stethoscope } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return pageMetadata({
    title: t(SITE_NAME),
    description: t(SITE_DESCRIPTION),
    path: "/",
    locale,
  });
}

export default async function Home() {
  const { t, locale } = await getI18n();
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

  return (
    <div className="min-h-screen">
      {/* The FAQ section is visible content, so search engines may show these
          questions and answers directly in the results. */}
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: t(faq.question),
              acceptedAnswer: { "@type": "Answer", text: t(faq.answer) },
            })),
          }}
        />
      )}

      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-12 pb-14 text-center sm:pt-24 sm:pb-16">
        {/* No entrance animation on the h1: with `opacity: 0` at the start the
            browser records a later Largest Contentful Paint. */}
        <h1 className="mb-6 text-4xl font-extrabold leading-[1.25] tracking-tight md:text-6xl">
          <span className="text-gradient">{t("سیستم نوبت دهی آنلاین")}</span>
        </h1>
        <p className="animate-fade-up mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl [animation-delay:100ms]">
          {t("رزرو نوبت به راحتی و در سریع‌ترین زمان ممکن")}
        </p>
        <div className="animate-fade-up flex flex-wrap items-center justify-center gap-3 [animation-delay:200ms]">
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
        locale={locale}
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
        <h2 className="reveal mb-3 text-center text-3xl font-extrabold tracking-tight">
          {t("ویژگی‌های ما")}
        </h2>
        <p className="reveal mx-auto mb-12 max-w-xl text-center text-muted-foreground">
          {t("رزرو نوبت به راحتی و در سریع‌ترین زمان ممکن")}
        </p>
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
