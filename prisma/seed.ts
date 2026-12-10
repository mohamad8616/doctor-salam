import { FacilityType } from "@prisma/client";
import { DEFAULT_MEDIA_FOLDERS } from "../lib/media";
import { blogCategories, blogPosts } from "./blog-data";
import { testimonials } from "./testimonial-data";
import { prisma } from "./prisma";

/**
 * Seeds the rows the public pages read: the 16 medical specialties (with their
 * URL slug and icon key) and the hospitals, clinics, pharmacies, labs and
 * paraclinical centres listed under /find.
 *
 * Run with: node --env-file=.env --import tsx prisma/seed.ts
 * Safe to re-run: every row is upserted by its natural key.
 */

const categories = [
  {
    name: "داخلی",
    slug: "internal",
    icon: "user-md",
    description: "تشخیص و درمان بیماری‌های داخلی",
  },
  {
    name: "قلب و عروق",
    slug: "cardiology",
    icon: "heartbeat",
    description: "بیماری‌های قلب، عروق و فشار خون",
  },
  {
    name: "ارتوپدی",
    slug: "orthopedics",
    icon: "stethoscope",
    description: "استخوان، مفاصل و آسیب‌های ورزشی",
  },
  {
    name: "گوارش",
    slug: "gastroenterology",
    icon: "stethoscope",
    description: "بیماری‌های گوارش، کبد و روده",
  },
  {
    name: "چشم پزشکی",
    slug: "ophthalmology",
    icon: "eye",
    description: "بینایی، چشم و عمل‌های چشمی",
  },
  {
    name: "زنان و زایمان",
    slug: "gynecology",
    icon: "female",
    description: "سلامت زنان، بارداری و زایمان",
  },
  {
    name: "اطفال",
    slug: "pediatrics",
    icon: "child",
    description: "سلامت کودکان و نوزادان",
  },
  {
    name: "جراحی",
    slug: "surgery",
    icon: "cut",
    description: "جراحی عمومی و تخصصی",
  },
  {
    name: "پوست و مو",
    slug: "dermatology",
    icon: "allergies",
    description: "پوست، مو و زیبایی",
  },
  {
    name: "مغز و اعصاب",
    slug: "neurology",
    icon: "brain",
    description: "اعصاب، سردرد و اختلالات حرکتی",
  },
  {
    name: "گوش و حلق و بینی",
    slug: "ent",
    icon: "head-side-mask",
    description: "گوش، حلق، بینی و سینوس",
  },
  {
    name: "اورولوژی",
    slug: "urology",
    icon: "vial",
    description: "کلیه، مجاری ادراری و دستگاه تناسلی",
  },
  {
    name: "روانپزشکی",
    slug: "psychiatry",
    icon: "notes-medical",
    description: "اختلالات روانی و درمان دارویی",
  },
  {
    name: "غدد درون‌ریز",
    slug: "endocrinology",
    icon: "weight",
    description: "دیابت، تیروئید و هورمون‌ها",
  },
  {
    name: "ریه",
    slug: "pulmonology",
    icon: "lungs",
    description: "ریه، تنفس و آلرژی تنفسی",
  },
  {
    name: "دندانپزشکی",
    slug: "dentistry",
    icon: "tooth",
    description: "دندان، لثه و درمان ریشه",
  },
];

// Tile colour (key in lib/specialty-tints.ts) and row order for the home page
// «به دنبال چه تخصصی هستید؟» section. Lower positions come first.
const categoryTiles: Record<string, { tint: string; position: number }> = {
  cardiology: { tint: "rose", position: 5 },
  internal: { tint: "emerald", position: 10 },
  surgery: { tint: "slate", position: 20 },
  ent: { tint: "cyan", position: 30 },
  orthopedics: { tint: "amber", position: 40 },
  ophthalmology: { tint: "sky", position: 50 },
  dermatology: { tint: "pink", position: 60 },
  pediatrics: { tint: "orange", position: 70 },
  gynecology: { tint: "violet", position: 80 },
  gastroenterology: { tint: "teal", position: 90 },
  neurology: { tint: "indigo", position: 100 },
  urology: { tint: "lime", position: 110 },
  psychiatry: { tint: "fuchsia", position: 120 },
  endocrinology: { tint: "red", position: 130 },
  pulmonology: { tint: "primary", position: 140 },
  dentistry: { tint: "cyan", position: 150 },
};

// Home page FAQ section («سوالات شما، پاسخ‌های شفاف ما»). Upserted by question,
// so re-seeding refreshes the copy without duplicating rows.
const faqs: {
  question: string;
  answer: string;
  audience: "PATIENT" | "DOCTOR" | "GENERAL";
  position: number;
}[] = [
  {
    audience: "PATIENT",
    position: 10,
    question: "چگونه می‌توانم در سیستم نوبت‌دهی ثبت‌نام کنم؟",
    answer:
      "ثبت‌نام ساده است: وارد سایت شوید، «ثبت نام» را بزنید، نقش خود را به‌عنوان بیمار انتخاب کنید و شماره موبایل یا ایمیل خود را وارد کنید. پس از دریافت و تأیید کد، حساب شما فعال می‌شود و می‌توانید نوبت بگیرید.",
  },
  {
    audience: "PATIENT",
    position: 20,
    question: "چگونه می‌توانم پزشک موردنظر خود را پیدا کنم؟",
    answer:
      "از بخش «جستجو» تخصص، نام پزشک یا نام مرکز درمانی را وارد کنید. می‌توانید پروفایل پزشکان را با تخصص، مراکز فعالیت و نظر بیماران مقایسه کنید و مستقیم از همان صفحه نوبت بگیرید.",
  },
  {
    audience: "PATIENT",
    position: 30,
    question: "آیا نظرات نمایش‌داده‌شده واقعی هستند؟",
    answer:
      "بله. هر نظر را بیماری ثبت می‌کند که وارد حساب کاربری خود شده است و امتیاز ثبت‌شده او در پروفایل پزشک نمایش داده می‌شود؛ به همین دلیل می‌توانید به میانگین امتیازها اعتماد کنید.",
  },
  {
    audience: "PATIENT",
    position: 40,
    question: "چگونه می‌توانم نظرات خود را درباره پزشک ثبت کنم؟",
    answer:
      "وارد پروفایل پزشک شوید، در بخش نظرات امتیاز خود را انتخاب کنید و متن نظر را بنویسید. نظر شما بلافاصله در همان صفحه برای بیماران دیگر نمایش داده می‌شود.",
  },
  {
    audience: "PATIENT",
    position: 50,
    question: "آیا می‌توانم نوبت حضوری و آنلاین رزرو کنم؟",
    answer:
      "بله. هنگام رزرو نوبت، نوع ویزیت را انتخاب می‌کنید: حضوری در مطب یا مرکز درمانی، یا ویزیت آنلاین. اگر پزشک هر دو نوع ویزیت را ارائه دهد، هر دو گزینه در دسترس است.",
  },
  {
    audience: "PATIENT",
    position: 60,
    question: "هزینه استفاده از سیستم برای بیماران چقدر است؟",
    answer:
      "ثبت‌نام، جستجو و رزرو نوبت برای بیماران رایگان است. هزینه ویزیت را طبق تعرفه مطب یا مرکز درمانی هنگام مراجعه یا ویزیت آنلاین پرداخت می‌کنید.",
  },
  {
    audience: "PATIENT",
    position: 70,
    question: "چطور از وضعیت نوبت خود مطلع شوم؟",
    answer:
      "از بخش «نوبت‌های من» در پنل کاربری، وضعیت هر نوبت را می‌بینید: در انتظار تأیید، تأییدشده، انجام‌شده یا لغوشده. تغییر وضعیت توسط پزشک هم در همان صفحه به‌روز می‌شود.",
  },
  {
    audience: "PATIENT",
    position: 80,
    question: "آیا می‌توانم رزروهای خود را لغو یا تغییر دهم؟",
    answer:
      "تا پیش از زمان نوبت می‌توانید از صفحه «نوبت‌های من» درخواست لغو ثبت کنید و زمان دیگری انتخاب کنید. پیشنهاد می‌کنیم لغو را هرچه زودتر انجام دهید تا نوبت به بیمار دیگری برسد.",
  },
  {
    audience: "GENERAL",
    position: 10,
    question: "آیا اطلاعات من امن است؟",
    answer:
      "اطلاعات حساب و سوابق نوبت‌ها فقط برای خودتان و پزشک مربوطه قابل مشاهده است. رمز عبور به‌صورت رمزنگاری‌شده ذخیره می‌شود و داده‌های پزشکی شما در اختیار دیگران قرار نمی‌گیرد.",
  },
  {
    audience: "DOCTOR",
    position: 10,
    question: "چگونه می‌توانم به‌عنوان پزشک عضو شوم؟",
    answer:
      "با همان فرم ثبت‌نام، نقش «پزشک» را انتخاب کنید و مشخصات حرفه‌ای و مدارک خود را تکمیل کنید. پس از تأیید مدارک توسط مدیر سیستم، پروفایل شما در جستجو و صفحه تخصص نمایش داده می‌شود.",
  },
  {
    audience: "DOCTOR",
    position: 20,
    question: "چگونه پروفایل و نوبت‌هایم را مدیریت کنم؟",
    answer:
      "از پنل پزشک می‌توانید تخصص، بیوگرافی و مراکز فعالیت خود را ویرایش کنید، نوبت‌های بیماران را تأیید یا لغو کنید و برای بیماران خود نسخه ثبت کنید.",
  },
];

// English and Kurdish copy for the questions above, keyed by the Persian
// question. The admin panel writes the same three columns.
const faqTranslations: Record<
  string,
  { questionEn: string; answerEn: string; questionCkb: string; answerCkb: string }
> = {
  "چگونه می‌توانم در سیستم نوبت‌دهی ثبت‌نام کنم؟": {
    questionEn: "How do I register on the appointment system?",
    answerEn:
      "Registration is simple: open the site, click “Sign up”, choose patient as your role and enter your mobile number or email. After you receive and confirm the code, your account becomes active and you can book.",
    questionCkb: "چۆن دەتوانم لە سیستەمی نۆرەدان تۆمار بکەم؟",
    answerCkb:
      "تۆمارکردن سادەیە: بچۆ ماڵپەڕەکە، «تۆمارکردن» دابگرە، ڕۆڵی خۆت وەک نەخۆش هەڵبژێرە و ژمارەی مۆبایل یان ئیمەیڵەکەت بنووسە. دوای وەرگرتن و پشتڕاستکردنەوەی کۆدەکە، هەژمارەکەت چالاک دەبێت و دەتوانی نۆرە بگریت.",
  },
  "چگونه می‌توانم پزشک موردنظر خود را پیدا کنم؟": {
    questionEn: "How do I find the doctor I need?",
    answerEn:
      "In “Search”, enter a specialty, a doctor's name or the name of a care centre. You can compare doctors by specialty, the centres they work in and patient reviews, and book right from that page.",
    questionCkb: "چۆن دەتوانم ئەو پزیشکە بدۆزمەوە کە پێویستم پێیەتی؟",
    answerCkb:
      "لە بەشی «گەڕان» پسپۆڕی، ناوی پزیشک یان ناوی ناوەندی چارەسەر بنووسە. دەتوانی پرۆفایلی پزیشکان بەپێی پسپۆڕی، ناوەندەکانی کارکردن و ڕای نەخۆشان بەراورد بکەیت و ڕاستەوخۆ لەو لاپەڕەیە نۆرە بگریت.",
  },
  "آیا نظرات نمایش‌داده‌شده واقعی هستند؟": {
    questionEn: "Are the reviews that appear real?",
    answerEn:
      "Yes. Every review comes from a patient who signed in to their account, and their rating appears on the doctor's profile, so you can trust the average scores.",
    questionCkb: "ئایا ئەو ڕاگانەی نیشان دەدرێن ڕاستەقینەن؟",
    answerCkb:
      "بەڵێ. هەموو ڕایەک لەلایەن نەخۆشێکەوە تۆمار دەکرێت کە چووەتە ژوورەوەی هەژمارەکەی، و نمرەکەی لە پرۆفایلی پزیشکدا نیشان دەدرێت؛ بۆیە دەتوانی متمانە بە ناوەندی نمرەکان بکەیت.",
  },
  "چگونه می‌توانم نظرات خود را درباره پزشک ثبت کنم؟": {
    questionEn: "How can I leave a review about a doctor?",
    answerEn:
      "Open the doctor's profile, pick your rating in the reviews section and write your text. Your review appears on that page for other patients straight away.",
    questionCkb: "چۆن دەتوانم ڕای خۆم دەربارەی پزیشک تۆمار بکەم؟",
    answerCkb:
      "بچۆ پرۆفایلی پزیشک، لە بەشی ڕاکان نمرەکەت هەڵبژێرە و دەقی ڕاکەت بنووسە. ڕاکەت دەستبەجێ لە هەمان لاپەڕە بۆ نەخۆشانی تر نیشان دەدرێت.",
  },
  "آیا می‌توانم نوبت حضوری و آنلاین رزرو کنم؟": {
    questionEn: "Can I book in-person and online visits?",
    answerEn:
      "Yes. When you book, you choose the visit type: in person at the office or care centre, or an online visit. If the doctor offers both, both options are available.",
    questionCkb: "ئایا دەتوانم نۆرەی حازری و ئۆنلاین بگرم؟",
    answerCkb:
      "بەڵێ. کاتی نۆرە گرتن، جۆری سەردان هەڵدەبژێریت: حازری لە کلینیک یان ناوەندی چارەسەر، یان سەردانی ئۆنلاین. ئەگەر پزیشک هەردوو جۆرە بکات، هەردوو هەڵبژاردن بەردەستە.",
  },
  "هزینه استفاده از سیستم برای بیماران چقدر است؟": {
    questionEn: "How much does the system cost for patients?",
    answerEn:
      "Registration, search and booking are free for patients. You pay the visit fee at the office or care centre rate when you attend or join the online visit.",
    questionCkb: "تێچووی بەکارهێنانی سیستەم بۆ نەخۆشان چەندە؟",
    answerCkb:
      "تۆمارکردن، گەڕان و نۆرە گرتن بۆ نەخۆشان بەخۆڕاییە. تێچووی سەردان بەپێی نرخی کلینیک یان ناوەندی چارەسەر لە کاتی سەردان یان سەردانی ئۆنلاین دەدەیت.",
  },
  "چطور از وضعیت نوبت خود مطلع شوم؟": {
    questionEn: "How do I check the status of my appointment?",
    answerEn:
      "Under “My appointments” in your dashboard you see the status of each appointment: pending approval, confirmed, completed or cancelled. A change made by the doctor shows up on the same page.",
    questionCkb: "چۆن لە دۆخی نۆرەکەم ئاگادار ببم؟",
    answerCkb:
      "لە بەشی «نۆرەکانم» لە پانێلی بەکارهێنەر، دۆخی هەر نۆرەیەک دەبینی: چاوەڕوانی پەسەندکردن، پەسەندکراو، ئەنجامدراو یان هەڵوەشێنراو. گۆڕانکاری لەلایەن پزیشکەوە لە هەمان لاپەڕە نوێ دەبێتەوە.",
  },
  "آیا می‌توانم رزروهای خود را لغو یا تغییر دهم؟": {
    questionEn: "Can I cancel or change my bookings?",
    answerEn:
      "Before the appointment time you can send a cancellation from “My appointments” and pick another time. Please cancel as early as you can, so another patient can take the time.",
    questionCkb: "ئایا دەتوانم نۆرەکانم هەڵوەشێنم یان بگۆڕم؟",
    answerCkb:
      "پێش کاتی نۆرە دەتوانی لە لاپەڕەی «نۆرەکانم» داواکاری هەڵوەشاندن تۆمار بکەیت و کاتێکی تر هەڵبژێریت. پێشنیار دەکەین هەڵوەشاندن زوو بکەیت تا نۆرە بۆ نەخۆشێکی تر بچێت.",
  },
  "آیا اطلاعات من امن است؟": {
    questionEn: "Is my information safe?",
    answerEn:
      "Your account details and appointment history are visible only to you and the doctor involved. Passwords are stored encrypted, and your medical data is not given to anyone else.",
    questionCkb: "ئایا زانیاریەکانم پارێزراون؟",
    answerCkb:
      "زانیاری هەژمار و مێژووی نۆرەکان تەنها بۆ خۆت و پزیشکی پەیوەندیدار دیارە. وشەی نهێنی بە شێوەی شفرەکراو هەڵدەگیرێت و داتای پزیشکی تۆ لە کەسانی تر نادرێت.",
  },
  "چگونه می‌توانم به‌عنوان پزشک عضو شوم؟": {
    questionEn: "How can I join as a doctor?",
    answerEn:
      "Use the doctor sign-up, add your professional details and your documents. After the administrator checks them, your profile appears in search and on your specialty page.",
    questionCkb: "چۆن دەتوانم وەک پزیشک بەشدار بم؟",
    answerCkb:
      "لە تۆمارکردنی پزیشکان بەشدار بە و زانیاری و بەڵگەنامەکانی پیشەیی خۆت پڕ بکەرەوە. دوای پشکنینیان لەلایەن بەڕێوەبەری سیستەم، پرۆفایلەکەت لە گەڕان و لاپەڕەی پسپۆڕیدا نیشان دەدرێت.",
  },
  "چگونه پروفایل و نوبت‌هایم را مدیریت کنم؟": {
    questionEn: "How do I manage my profile and my appointments?",
    answerEn:
      "In the doctor panel you can edit your specialty, biography and the centres you work in, confirm or cancel patient appointments, and save prescriptions for your patients.",
    questionCkb: "چۆن پرۆفایل و نۆرەکانم بەڕێوە ببەم؟",
    answerCkb:
      "لە پانێلی پزیشک دەتوانی پسپۆڕی، ژیاننامە و ناوەندەکانی کارکردن بگۆڕیت، نۆرەی نەخۆشان پەسەند بکەیت یان هەڵوەشێنیت و بۆ نەخۆشەکانت نوسخە تۆمار بکەیت.",
  },
};

// Public /about page: the hero copy and the alternating text/photo bands. The
// admin panel writes these rows; seeding gives the page real content on a
// fresh database. Bands are matched by heading, so a re-run never duplicates.
const aboutPage = {
  title: "درباره ما",
  subtitle: "سیستم نوبت‌دهی آنلاین، برای دسترسی آسان‌تر به خدمات درمانی",
};

const aboutSections: {
  eyebrow: string;
  heading: string;
  body: string;
  position: number;
}[] = [
  {
    eyebrow: "درباره سیستم",
    heading: "یک پلتفرم، همه مراکز درمانی",
    position: 10,
    body: "سیستم نوبت‌دهی آنلاین یک پلتفرم جامع برای رزرو نوبت در مراکز درمانی مختلف است. با استفاده از این سیستم می‌توانید به راحتی نوبت خود را در بیمارستان‌ها، کلینیک‌ها، مطب پزشکان، داروخانه‌ها، آزمایشگاه‌ها و مراکز پاراکلینیک رزرو کنید.\n\nاین سیستم با هدف تسهیل دسترسی به خدمات درمانی و کاهش زمان انتظار برای دریافت نوبت طراحی شده است.",
  },
  {
    eyebrow: "چرا ما",
    heading: "نوبت‌گیری بدون تماس تلفنی و انتظار",
    position: 20,
    body: "کافی است تخصص، نام پزشک یا نام مرکز درمانی را جستجو کنید؛ پروفایل پزشکان، مراکز فعالیت و نظر بیماران را مقایسه کنید و همان‌جا زمان مناسب خود را انتخاب کنید.\n\nنوبت شما بلافاصله ثبت می‌شود و وضعیت آن در پنل کاربری قابل پیگیری است؛ اگر برنامه‌تان تغییر کرد، تا پیش از زمان ویزیت می‌توانید نوبت را لغو یا جابه‌جا کنید.",
  },
  {
    eyebrow: "برای پزشکان",
    heading: "مدیریت نوبت‌ها در یک پنل ساده",
    position: 30,
    body: "پزشکان با تأیید مدارک، پروفایل تخصصی خود را در سایت می‌گیرند و از پنل شخصی، نوبت‌های بیماران را تأیید یا لغو می‌کنند، برای آن‌ها نسخه ثبت می‌کنند و مقاله‌های سلامت می‌نویسند.\n\nهمه این کارها در یک پنل انجام می‌شود تا وقت مطب صرف کارهای اداری نشود.",
  },
  {
    eyebrow: "حریم خصوصی",
    heading: "اطلاعات شما فقط برای خودتان و پزشک شما",
    position: 40,
    body: "اطلاعات حساب و سوابق نوبت‌ها فقط برای خودتان و پزشک مربوطه قابل مشاهده است. رمز عبور به‌صورت رمزنگاری‌شده ذخیره می‌شود و داده‌های پزشکی شما در اختیار دیگران قرار نمی‌گیرد.",
  },
];

const facilities: {
  name: string;
  slug: string;
  type: FacilityType;
  city: string;
  address: string;
  phone: string;
  description: string;
  verified: boolean;
}[] = [
  {
    name: "بیمارستان میلاد",
    slug: "milad-hospital",
    type: FacilityType.HOSPITAL,
    city: "تهران",
    address: "اتوبان همت، خیابان سرو غربی",
    phone: "021-23550",
    description: "بیمارستان عمومی با اورژانس شبانه‌روزی و بخش‌های تخصصی",
    verified: true,
  },
  {
    name: "بیمارستان امام خمینی",
    slug: "imam-khomeini-hospital",
    type: FacilityType.HOSPITAL,
    city: "تهران",
    address: "خیابان کشاورز، پلاک ۱",
    phone: "021-61191",
    description: "بیمارستان آموزشی و درمانی با کلینیک‌های تخصصی",
    verified: true,
  },
  {
    name: "بیمارستان رضوی",
    slug: "razavi-hospital",
    type: FacilityType.HOSPITAL,
    city: "مشهد",
    address: "بلوار وکیل‌آباد، نبش دانشجو ۱۴",
    phone: "051-38440000",
    description: "مرکز درمانی با اورژانس، تصویربرداری و آزمایشگاه",
    verified: true,
  },
  {
    name: "بیمارستان نمازی",
    slug: "namazi-hospital",
    type: FacilityType.HOSPITAL,
    city: "شیراز",
    address: "خیابان زند، ابتدای خیابان نمازی",
    phone: "071-32123000",
    description: "بیمارستان عمومی با بخش قلب و پیوند",
    verified: true,
  },
  {
    name: "بیمارستان نور",
    slug: "noor-isfahan-hospital",
    type: FacilityType.HOSPITAL,
    city: "اصفهان",
    address: "خیابان شمس آبادی، پلاک ۲۴۰",
    phone: "031-32230400",
    description: "بیمارستان تخصصی چشم و جراحی",
    verified: false,
  },
  {
    name: "بیمارستان شمس",
    slug: "shams-tabriz-hospital",
    type: FacilityType.HOSPITAL,
    city: "تبریز",
    address: "خیابان آذربایجان، جنب برج بلور",
    phone: "041-33770000",
    description: "بیمارستان عمومی با اورژانس ۲۴ ساعته",
    verified: true,
  },
  {
    name: "کلینیک تخصصی آریا",
    slug: "aria-clinic",
    type: FacilityType.CLINIC,
    city: "تهران",
    address: "سعادت‌آباد، بلوار دریا، پلاک ۱۲",
    phone: "021-22140000",
    description: "کلینیک چندتخصصی با پزشکان داخلی، قلب و ارتوپدی",
    verified: true,
  },
  {
    name: "کلینیک قلب پارس",
    slug: "pars-heart-clinic",
    type: FacilityType.CLINIC,
    city: "تهران",
    address: "خیابان ولیعصر، بالاتر از پارک ساعی",
    phone: "021-88990000",
    description: "تست ورزش، اکو و ویزیت تخصصی قلب",
    verified: true,
  },
  {
    name: "کلینیک پوست و مو بهار",
    slug: "bahar-skin-clinic",
    type: FacilityType.CLINIC,
    city: "اصفهان",
    address: "خیابان چهارباغ بالا، پلاک ۸۸",
    phone: "031-36680000",
    description: "درمان بیماری‌های پوست، مو و خدمات زیبایی",
    verified: true,
  },
  {
    name: "کلینیک اطفال مهر",
    slug: "mehr-pediatric-clinic",
    type: FacilityType.CLINIC,
    city: "مشهد",
    address: "بلوار سجاد، بین معلم ۲ و ۴",
    phone: "051-36060000",
    description: "ویزیت کودکان، رشد و تغذیه",
    verified: false,
  },
  {
    name: "کلینیک ارتوپدی رازی",
    slug: "razi-orthopedic-clinic",
    type: FacilityType.CLINIC,
    city: "شیراز",
    address: "بلوار کریم‌خان زند، پلاک ۳۴",
    phone: "071-32340000",
    description: "درمان آسیب‌های استخوانی و فیزیوتراپی",
    verified: true,
  },
  {
    name: "کلینیک زنان و زایمان نیکان",
    slug: "nikan-gynecology-clinic",
    type: FacilityType.CLINIC,
    city: "تبریز",
    address: "خیابان ولیعصر، نرسیده به میدان دانشسرا",
    phone: "041-33340000",
    description: "مراقبت بارداری، سونوگرافی و سلامت زنان",
    verified: true,
  },
  {
    name: "داروخانه شبانه‌روزی دکتر صادقی",
    slug: "sadeghi-24h-pharmacy",
    type: FacilityType.PHARMACY,
    city: "تهران",
    address: "خیابان انقلاب، پلاک ۸۸۰",
    phone: "021-66560000",
    description: "داروخانه شبانه‌روزی با ارسال دارو",
    verified: true,
  },
  {
    name: "داروخانه هلال احمر",
    slug: "hilal-pharmacy",
    type: FacilityType.PHARMACY,
    city: "تهران",
    address: "خیابان آزادی، نبش خیابان بهبودی",
    phone: "021-66020000",
    description: "داروهای تخصصی و تجهیزات پزشکی",
    verified: true,
  },
  {
    name: "داروخانه دکتر رضایی",
    slug: "rezaei-pharmacy",
    type: FacilityType.PHARMACY,
    city: "مشهد",
    address: "بلوار احمدآباد، پلاک ۱۲",
    phone: "051-38470000",
    description: "داروخانه روزانه با مشاوره دارویی",
    verified: false,
  },
  {
    name: "داروخانه ۱۳ آبان",
    slug: "13-aban-pharmacy",
    type: FacilityType.PHARMACY,
    city: "اصفهان",
    address: "خیابان شیخ صدوق شمالی، پلاک ۵۶",
    phone: "031-36630000",
    description: "داروهای گیاهی و مکمل",
    verified: true,
  },
  {
    name: "داروخانه دکتر کریمی",
    slug: "karimi-pharmacy",
    type: FacilityType.PHARMACY,
    city: "شیراز",
    address: "خیابان کریم‌خان زند، جنب بیمارستان نمازی",
    phone: "071-32330000",
    description: "داروخانه شبانه‌روزی",
    verified: true,
  },
  {
    name: "داروخانه مرکزی تبریز",
    slug: "tabriz-central-pharmacy",
    type: FacilityType.PHARMACY,
    city: "تبریز",
    address: "خیابان امام خمینی، چهارراه شهناز",
    phone: "041-35220000",
    description: "داروهای خارجی و نسخه‌های تخصصی",
    verified: false,
  },
  {
    name: "آزمایشگاه نیلوفر",
    slug: "niloofar-lab",
    type: FacilityType.LAB,
    city: "تهران",
    address: "خیابان شریعتی، نبش میرداماد",
    phone: "021-22220000",
    description: "آزمایش‌های عمومی، هورمونی و پاتولوژی",
    verified: true,
  },
  {
    name: "آزمایشگاه پاتوبیولوژی رضوان",
    slug: "rezvan-pathology-lab",
    type: FacilityType.LAB,
    city: "تهران",
    address: "بلوار کشاورز، پلاک ۵۶",
    phone: "021-88900000",
    description: "نمونه‌گیری در محل و پاسخ آنلاین",
    verified: true,
  },
  {
    name: "آزمایشگاه دکتر جعفری",
    slug: "jafari-lab",
    type: FacilityType.LAB,
    city: "مشهد",
    address: "بلوار وکیل‌آباد، نبش خیابان عارف",
    phone: "051-38670000",
    description: "آزمایش‌های تشخیص طبی و ژنتیک",
    verified: false,
  },
  {
    name: "آزمایشگاه تشخیص طبی اصفهان",
    slug: "isfahan-diagnostic-lab",
    type: FacilityType.LAB,
    city: "اصفهان",
    address: "خیابان توحید، پلاک ۱۸",
    phone: "031-36620000",
    description: "آزمایشگاه شبانه‌روزی با نوبت اینترنتی",
    verified: true,
  },
  {
    name: "آزمایشگاه سینا",
    slug: "sina-lab",
    type: FacilityType.LAB,
    city: "شیراز",
    address: "خیابان قصردشت، نبش کوچه ۴۵",
    phone: "071-32250000",
    description: "آزمایش خون، ادرار و بیوشیمی",
    verified: true,
  },
  {
    name: "مرکز تصویربرداری آرامش",
    slug: "aramesh-imaging-center",
    type: FacilityType.PARACLINIC,
    city: "تهران",
    address: "سعادت‌آباد، میدان کاج، پلاک ۳",
    phone: "021-22350000",
    description: "سونوگرافی، رادیولوژی و ماموگرافی",
    verified: true,
  },
  {
    name: "مرکز MRI و CT پارس",
    slug: "pars-mri-center",
    type: FacilityType.PARACLINIC,
    city: "تهران",
    address: "خیابان ولیعصر، پلاک ۱۲۰۰",
    phone: "021-88660000",
    description: "ام‌آر‌آی و سی‌تی‌اسکن با نوبت‌دهی تلفنی",
    verified: true,
  },
  {
    name: "مرکز سونوگرافی مهر",
    slug: "mehr-sonography-center",
    type: FacilityType.PARACLINIC,
    city: "مشهد",
    address: "بلوار سجاد، پلاک ۲۲",
    phone: "051-36050000",
    description: "سونوگرافی بارداری و داخلی",
    verified: false,
  },
  {
    name: "مرکز رادیولوژی نور",
    slug: "noor-radiology-center",
    type: FacilityType.PARACLINIC,
    city: "اصفهان",
    address: "خیابان هزارجریب، پلاک ۷",
    phone: "031-36610000",
    description: "رادیولوژی دیجیتال و سنجش تراکم استخوان",
    verified: true,
  },
  {
    name: "مرکز نوار قلب و اکو سینا",
    slug: "sina-ecg-center",
    type: FacilityType.PARACLINIC,
    city: "شیراز",
    address: "بلوار زند، پلاک ۴۴",
    phone: "071-32240000",
    description: "نوار قلب، اکوکاردیوگرافی و تست ورزش",
    verified: true,
  },
];

const main = async () => {
  for (const category of categories) {
    const tile = categoryTiles[category.slug] ?? { tint: "primary", position: 0 };
    await prisma.category.upsert({
      where: { name: category.name },
      update: {
        slug: category.slug,
        icon: category.icon,
        description: category.description,
        tint: tile.tint,
        position: tile.position,
        showOnHome: true,
      },
      create: { ...category, ...tile, showOnHome: true },
    });
  }

  for (const facility of facilities) {
    await prisma.facility.upsert({
      where: { slug: facility.slug },
      update: facility,
      create: facility,
    });
  }

  // Link the seeded doctors to real facility rows so every doctor card shows
  // where they practise and every facility lists its doctors.
  const [doctorProfiles, facilityRows] = await Promise.all([
    prisma.doctorProfile.findMany({ orderBy: { id: "asc" }, select: { id: true } }),
    prisma.facility.findMany({
      orderBy: { slug: "asc" },
      select: { id: true, type: true },
    }),
  ]);

  const facilitiesOfType = (type: FacilityType) =>
    facilityRows.filter((row) => row.type === type);
  const hospitals = facilitiesOfType(FacilityType.HOSPITAL);
  const clinics = facilitiesOfType(FacilityType.CLINIC);
  const labs = facilitiesOfType(FacilityType.LAB);
  const paraclinics = facilitiesOfType(FacilityType.PARACLINIC);

  // Round-robin over each pool so the doctors spread evenly across centres
  // instead of piling into the first few rows.
  const cursors = new Map<FacilityType, number>();
  const nextFacility = (pool: { id: string }[], type: FacilityType) => {
    const cursor = cursors.get(type) ?? 0;
    cursors.set(type, cursor + 1);
    return pool[cursor % pool.length].id;
  };

  // A fresh run rebuilds the links, so stale pairings cannot survive.
  await prisma.doctorFacility.deleteMany();

  let affiliations = 0;
  for (const [index, doctor] of doctorProfiles.entries()) {
    // Everyone works in a hospital and a clinic; some also collaborate with an
    // imaging centre or a lab.
    const assignments: { facilityId: string; role: string }[] = [
      { facilityId: nextFacility(hospitals, FacilityType.HOSPITAL), role: "ویزیت حضوری" },
      { facilityId: nextFacility(clinics, FacilityType.CLINIC), role: "ویزیت حضوری" },
    ];
    if (index % 4 === 0) {
      assignments.push({
        facilityId: nextFacility(paraclinics, FacilityType.PARACLINIC),
        role: "همکاری تشخیصی",
      });
    }
    if (index % 6 === 0) {
      assignments.push({
        facilityId: nextFacility(labs, FacilityType.LAB),
        role: "همکاری تشخیصی",
      });
    }

    for (const assignment of assignments) {
      await prisma.doctorFacility.upsert({
        where: {
          doctorId_facilityId: {
            doctorId: doctor.id,
            facilityId: assignment.facilityId,
          },
        },
        update: { role: assignment.role },
        create: { ...assignment, doctorId: doctor.id },
      });
      affiliations += 1;
    }
  }

  // Media library folders; the Blob path prefix matches the folder slug.
  for (const folder of DEFAULT_MEDIA_FOLDERS) {
    await prisma.mediaFolder.upsert({
      where: { slug: folder.slug },
      update: { name: folder.name, description: folder.description },
      create: folder,
    });
  }

  // Health blog: the eight categories the footer links to and doctors'
  // articles per category.
  for (const category of blogCategories) {
    await prisma.blogCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  const [blogCategoryRows, blogDoctors] = await Promise.all([
    prisma.blogCategory.findMany({ select: { id: true, slug: true } }),
    prisma.doctorProfile.findMany({ orderBy: { id: "asc" }, select: { id: true } }),
  ]);
  const categoryIdBySlug = new Map(
    blogCategoryRows.map((row) => [row.slug, row.id])
  );

  let posts = 0;
  if (blogDoctors.length === 0) {
    console.log(
      "Skipped blog posts: no doctor profiles exist yet, seed the doctors first."
    );
  } else {
    for (const [index, post] of blogPosts.entries()) {
      const data = {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        readingMinutes: post.readingMinutes,
        categoryId: categoryIdBySlug.get(post.categorySlug) ?? null,
        doctorId: blogDoctors[index % blogDoctors.length].id,
        published: true,
      };
      await prisma.blog.upsert({
        where: { slug: post.slug },
        update: data,
        create: {
          ...data,
          slug: post.slug,
          // Stagger the dates so the blog has a real newest-first order.
          createdAt: new Date(Date.now() - index * 18 * 60 * 60 * 1000),
        },
      });
      posts += 1;
    }
  }

  // Homepage reviews. The linked doctor rotates over the seeded profiles so the
  // card's «مراجعه به …» link has a real booking target.
  for (const [index, review] of testimonials.entries()) {
    const doctor =
      blogDoctors.length > 0
        ? blogDoctors[index % blogDoctors.length]
        : undefined;
    const data = {
      name: review.name,
      body: review.body,
      rating: review.rating,
      doctorId: doctor?.id ?? null,
      published: true,
    };
    await prisma.testimonial.upsert({
      where: { slug: review.slug },
      update: data,
      create: {
        ...data,
        slug: review.slug,
        // Stagger the dates so the slider has a real newest-first order.
        createdAt: new Date(Date.now() - index * 4 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // Public comments on articles, facilities and doctors. Only written when the
  // table is empty, so a re-run never touches comments real visitors left.
  let comments = 0;
  if ((await prisma.comment.count()) === 0) {
    const [posts, places] = await Promise.all([
      prisma.blog.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true },
      }),
      prisma.facility.findMany({
        orderBy: { name: "asc" },
        take: 3,
        select: { id: true },
      }),
    ]);

    const seeds: {
      authorName: string;
      rating: number;
      body: string;
      target: { blogId?: string; facilityId?: string; doctorId?: string };
    }[] = [];

    posts.forEach((post, index) => {
      seeds.push({
        authorName: ["سارا احمدی", "رضا کریمی", "نسیم محمدی"][index],
        rating: [5, 4, 5][index],
        body: [
          "مقاله خیلی روان نوشته شده بود؛ سؤال‌هایی که داشتم بعد از خواندنش جواب داده شد و دیگر لازم نبود همه را از پزشک بپرسم.",
          "اطلاعات مفید بود، فقط دوست داشتم منابع بیشتری برای مطالعه معرفی شود.",
          "توضیح‌ها ساده و کاربردی بود. ممنون از تیم پزشکی که این مطلب را نوشت.",
        ][index],
        target: { blogId: post.id },
      });
    });

    places.forEach((place, index) => {
      seeds.push({
        authorName: ["مهدی رحیمی", "الهام کاظمی", "حسین جعفری"][index],
        rating: [5, 4, 5][index],
        body: [
          "پذیرش مرتب بود و نوبتی که از سایت گرفته بودم بدون معطلی انجام شد.",
          "پزشکان خوبی دارند؛ تنها مشکل پارکینگ بود که آن هم حل شد.",
          "برخورد پرسنل محترمانه بود و ساعت انتظار کوتاه. حتما دوباره از همین‌جا نوبت می‌گیرم.",
        ][index],
        target: { facilityId: place.id },
      });
    });

    if (blogDoctors.length > 0) {
      seeds.push({
        authorName: "امیر تهرانی",
        rating: 5,
        body: "با حوصله توضیح دادند و داروها را کامل شرح دادند. راضی بودم و به آشنایان هم معرفی کردم.",
        target: { doctorId: blogDoctors[0].id },
      });
    }

    for (const [index, seed] of seeds.entries()) {
      await prisma.comment.create({
        data: {
          authorName: seed.authorName,
          rating: seed.rating,
          body: seed.body,
          ...seed.target,
          createdAt: new Date(Date.now() - (index + 1) * 26 * 60 * 60 * 1000),
        },
      });
      comments += 1;
    }
  }

  for (const faq of faqs) {
    const translations = faqTranslations[faq.question];
    await prisma.faq.upsert({
      where: { question: faq.question },
      update: {
        answer: faq.answer,
        audience: faq.audience,
        position: faq.position,
        ...translations,
      },
      create: { ...faq, ...translations, published: true },
    });
  }

  await prisma.aboutPage.upsert({
    where: { id: "about" },
    update: aboutPage,
    create: { id: "about", ...aboutPage },
  });

  let aboutBands = 0;
  for (const section of aboutSections) {
    const existing = await prisma.aboutSection.findFirst({
      where: { heading: section.heading },
    });
    if (existing) {
      await prisma.aboutSection.update({
        where: { id: existing.id },
        data: { ...section, published: true },
      });
    } else {
      await prisma.aboutSection.create({
        data: { ...section, published: true },
      });
    }
    aboutBands += 1;
  }

  console.log(
    `Seeded ${categories.length} categories, ${facilities.length} facilities, ${affiliations} doctor–facility links, ${blogCategories.length} blog categories, ${posts} blog posts, ${testimonials.length} testimonials, ${comments} comments, ${faqs.length} FAQs, ${aboutBands} about sections and ${DEFAULT_MEDIA_FOLDERS.length} media folders.`
  );
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
