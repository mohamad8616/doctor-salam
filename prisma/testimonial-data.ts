/**
 * Patient reviews shown in the homepage slider. Each row is upserted by its
 * slug; the doctor a review is attributed to is picked from the seeded doctors
 * at seed time, so the card can link to that doctor's booking form.
 */
export type TestimonialSeed = {
  slug: string;
  name: string;
  /** 1–5, rendered as stars on the card. */
  rating: number;
  body: string;
};

export const testimonials: TestimonialSeed[] = [
  {
    slug: "sara-ahmadi-tehran",
    name: "سارا احمدی",
    rating: 5,
    body: "نوبت دندان‌پزشکی را شبانه رزرو کردم و صبح همان روز تایید شد. دیگر لازم نبود پشت تلفن بمانم یا برای گرفتن نوبت به مطب بروم.",
  },
  {
    slug: "reza-karimi-isfahan",
    name: "رضا کریمی",
    rating: 5,
    body: "اینکه می‌توانم پزشک و بیمارستان را با هم ببینم و بدانم هر متخصص در کدام مرکز ویزیت می‌کند، انتخاب را خیلی ساده‌تر کرد.",
  },
  {
    slug: "marzieh-hosseini-shiraz",
    name: "مرضیه حسینی",
    rating: 5,
    body: "برای مادرم که سن بالا دارد، از راه دور نوبت گرفتم و با یک تماس تاییدش کردم. برخورد پشتیبانی هم صبورانه و دقیق بود.",
  },
  {
    slug: "amir-tehrani-tabriz",
    name: "امیر تهرانی",
    rating: 4,
    body: "آزمایشگاه نزدیک خانه را از همین سایت پیدا کردم و نوبت گرفتم. تنها نکته این بود که ساعت‌های خالی هفته دوم کمی دیر نمایش داده شد.",
  },
  {
    slug: "nasim-mohammadi-mashhad",
    name: "نسیم محمدی",
    rating: 5,
    body: "مقاله‌های سلامت بخش وبلاگ برای من که اولین بارداری‌ام بود بسیار کمک‌کننده بود؛ سؤال‌هایم را قبل از مراجعه به پزشک مرتب کرد.",
  },
  {
    slug: "hossein-jafari-qom",
    name: "حسین جعفری",
    rating: 5,
    body: "لغو و جابه‌جایی نوبت بدون تماس تلفنی انجام شد و یادآوری نوبت هم به موبایلم آمد. تجربه‌ای منظم و شفاف بود.",
  },
  {
    slug: "elham-kazemi-karaj",
    name: "الهام کاظمی",
    rating: 4,
    body: "رزرو نوبت کلینیک پوست بسیار سریع بود و پروفایل پزشک با شماره نظام پزشکی و سابقه‌اش اعتماد لازم را می‌داد.",
  },
  {
    slug: "mehdi-rahimi-ahvaz",
    name: "مهدی رحیمی",
    rating: 5,
    body: "از بیمارستان‌های شهر خودمان چند گزینه دیدم و همان روز نوبت گرفتم. فهرست پزشکان هر بیمارستان دقیق و به‌روز بود.",
  },
];
