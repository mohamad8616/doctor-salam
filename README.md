# سیستم نوبت دهی آنلاین (Doctor Salam)

A full-stack appointment booking system for clinics and doctors' offices, built with
Next.js 16 (App Router), Prisma 7, PostgreSQL and better-auth. The UI is multilingual —
Persian (default, RTL), English (LTR) and Kurdish Sorani (RTL) — and built with
Tailwind CSS 4 and shadcn/ui components.

### Addresses and languages

Persian is the default and keeps the short address. The other two languages carry a prefix:
`/about`, `/en/about`, `/ckb/about`. `proxy.ts` (in the repository root) rewrites an address
without a language to the visitor's language and keeps the `locale` cookie equal to the address, so
old links and links inside a page keep working. Each public page is built once per language and
refreshed every five minutes; pages with an address parameter (an article, a doctor, a facility) are
rendered on demand so new content never waits for a build.

Public pages live in `app/(site)/[locale]`, the dashboards in `app/(app)`. Both root layouts render
`components/layout/root-shell.tsx`. Do not add `app/layout.tsx`: it would wrap both.

## Features

- Email/password sign-up and sign-in (better-auth), plus optional Google/GitHub sign-in.
- Three roles with separate dashboards: `PATIENT`, `DOCTOR` and `ADMIN`.
- Patients: book an appointment with any doctor, follow its status, and read the
  prescriptions written for them.
- Doctors: accept (or wait on) patients who requested an appointment, close a visit, and
  write a prescription (diagnosis + medications) for a patient.
- Admins: add a doctor manually, promote a patient to doctor, manage the medical
  categories, see every appointment, publish health articles from a blog dashboard, and
  manage the media library (folders, uploads, alt text, sorting).
- Home FAQ section («سوالات شما، پاسخ‌های شفاف ما»): questions from the `faq` table, grouped
  into patients / doctors / general tabs as an accordion; managed in «سوالات متداول»
  (`/admin/faqs`), where a new question can be created, edited or removed.
  Every question and answer is stored in Persian, English and Kurdish (`question`,
  `questionEn`, `questionCkb` and the same for `answer`); the admin form shows one group of
  inputs per language, and a missing translation falls back to the Persian text.
- Home magazine row («مجله سلامت آنلاین»): the articles picked in «مجله صفحه اصلی»
  (`/admin/magazine`) as cover cards, one card advancing every 5 seconds in a looping slider.
  That admin screen chooses which posts appear, their order and each post's picture (upload or
  pick from the media library).
- About page (`/about`): hero copy plus alternating text/photo bands (text–photo, then
  photo–text) read from the `about_page` and `about_section` tables; the «درباره ما» screen in the
  admin panel (`/admin/about`) edits the title/subtitle and creates, reorders, hides or removes
  each band, including its photo (upload or pick from the media library).
- Home specialty row («به دنبال چه تخصصی هستید؟»): the specialties come from the database,
  each with its own icon, accent colour and display order; the admin panel's
  «مدیریت دسته‌بندی‌ها» screen edits them and decides which ones appear on the home page.
- First-visit language modal: a guest with no language cookie gets a «انتخاب زبان» dialog on
  load (Persian / Kurdish / English); the answer is stored in the `locale` cookie (the same one
  the switcher uses) and a `locale-welcome` cookie keeps the dialog from appearing twice.
- Three languages — Persian, English, Kurdish Sorani — with a switcher next to the
dark/light toggle in the navbar and in the dashboard header (see
[Languages](#languages-i18n)). The whole UI, server-action messages, validation errors,
status badges, dates and page metadata switch together.
- Landing showcase below the hero: platform summary with live doctor / facility / specialty
  counts from the database, a CSS phone mock-up of the booking screen, a 3-step «راهنمای
  نوبت‌گیری» card and a support card with a call link.
- Homepage patient-reviews slider: published rows of the `testimonial` table, newest
  first, with name, date, star rating, the review text and a «مراجعه به {پزشک}» booking
  link; arrows page through it, native swipe/wheel scrolling works too.
- Public health blog at `/blog` with category pages and doctor-authored articles.
- Comments with a 1–5 star rating on every article (`/blog/<slug>`), doctor profile
  (`/doctors/<id>`) and facility page (`/find/<section>/<slug>`): each page shows the
  average rating, the newest comments and a form with a name, a star picker and the text
  (signed-in visitors comment under their account name). Stored in the `comment` table.
- Doctor, patient and facility photos with icon fallbacks when no image is set.
- Every admin record has a «مشاهده در سایت» link straight to its public page: a published
  article to `/blog/<slug>`, a doctor to `/specialties/<slug>`, a specialty to the same page,
  and a facility to `/find/<section>/<slug>`.
- Every dashboard has a «بازگشت به صفحه اصلی» button back to the public site.
- SEO: per-page title/description/canonical/OpenGraph from `lib/seo.ts`, `robots.txt`
  (`app/robots.ts`) that keeps crawlers out of the dashboards, login and API, a database-driven
  `sitemap.xml` (`app/sitemap.ts`), a web app manifest, and schema.org JSON-LD (WebSite +
  MedicalOrganization, FAQPage, Article, Physician, MedicalClinic). Signed-in areas and the auth
  pages send `noindex`.
- Light/dark theme, Persian typography (`Vazirmatn`), responsive navbar and sidebar. Below
  1024px the dashboard menu becomes a drawer that the header's menu button opens; the phone
  navigation bar sits at the bottom edge and the footer reserves room for it.
- Navigation aids: a «رفتن به محتوای اصلی» skip link appears on the first Tab press and jumps
  past the navbar, the dashboard has its own skip link to the panel content, and the long public
  pages get a «بازگشت به بالا» button after 600px of scrolling.
- Dashboard pages show a skeleton while their data loads (`app/(dashboard)/loading.tsx`), and
  the booking wizard scrolls back to the top and announces each step for screen readers.
- Visual design comes from CSS variables in `app/globals.css`: a teal brand (`--primary`,
  `--primary-strong`, `--brand-2`) on tinted neutrals, a larger corner-radius scale and
  typographic defaults (extra-bold, balanced headings; 1.8 body line height; `.text-gradient`
  and `.tnum` helpers). Change a token there to restyle the whole app.

### Roles and routes

| Role      | Dashboard                    | Other pages                                        |
| --------- | ---------------------------- | -------------------------------------------------- |
| `PATIENT` | `/patient/dashboard`         | `/patient/appointments`, `/patient/book`, `/patient/prescriptions` |
| `DOCTOR`  | `/doctor/dashboard`          | `/doctor/patients`, `/doctor/appointments`, `/doctor/prescriptions`, `/doctor/profile` |
| `ADMIN`   | `/admin/dashboard`           | `/admin/doctors`, `/admin/patients`, `/admin/categories`, `/admin/appointments`, `/admin/blog`, `/admin/media`, `/admin/facilities` |
| everyone  | —                            | `/`, `/about`, `/find`, `/specialties`, `/specialties/[slug]`, `/doctors/[id]`, `/find/[category]`, `/find/[category]/[slug]`, `/blog`, `/blog/category/[slug]`, `/blog/[slug]`, `/login`, `/register` |

The `(dashboard)` layout redirects unauthenticated visitors to `/login` and passes the
session role to the sidebar; each role has its own layout
(`app/(dashboard)/{admin,doctor,patient}/layout.tsx`) that renders a 403 page instead of
another role's content. Every server action re-checks the session and role before writing
(`requireAdmin` in `lib/admin-actions.ts`, `requireDoctor` in `lib/doctor-actions.ts`,
`requirePatient` in `lib/patient-actions.ts`).

### Dashboards and workflows

| Role | Dashboard shows | Actions available |
| --- | --- | --- |
| Patient | upcoming/past appointment counts, prescription count, next appointment, latest prescriptions | book (`/patient/book`), read appointments and prescriptions |
| Doctor | waiting requests, today's appointments, patient count, prescription count | accept a waiting patient, close a visit (`/doctor/patients`, `/doctor/appointments`), write a prescription (`/doctor/prescriptions`) |
| Admin | doctor/patient/appointment/category counts, latest appointments | add a doctor with an initial password and specialty, promote a patient to doctor by picking a category, create/delete categories, review all appointments |

### Booking flow (`/patient/book`)

Three steps, all of them driven by real data:

1. **انتخاب زمان** — a week strip (Saturday-first, Persian calendar) where each day shows how
   many slots are still free, and a grid of 20-minute slots in three windows (صبح ۰۹:۰۰–۱۲:۲۰،
   بعدازظهر ۱۴:۰۰–۱۸:۴۰، شب ۱۹:۰۰–۲۱:۲۰). Days and slots already taken by a `PENDING` or
   `CONFIRMED` appointment, and anything in the past, are not offered. The doctor picker and the
   chosen day/time sit in a sticky card; booking is open eight weeks ahead.
2. **اطلاعات کاربر** — full name (prefilled from the account), mobile number (Persian digits
   accepted) and an optional complaint.
3. **بررسی و تایید** — a review of doctor, time, patient and phone, then «ثبت نهایی نوبت».

The slot grid lives in `lib/booking-slots.ts` and is shared with
`lib/booking-actions.ts#loadDoctorAvailability`, so the browser and the server agree on which
instants exist; the doctor and admin lists show the patient's name and phone from the booking.

Flow of an appointment: a patient books → status `PENDING` → the doctor accepts it →
`CONFIRMED` → the doctor writes the prescription, which also closes the visit
(`COMPLETED`). A doctor only ever sees the appointments whose `doctorId` is their own
`DoctorProfile`; an admin cannot accept or prescribe on a doctor's behalf.

## Tech stack

| Concern        | Choice                                                  |
| -------------- | ------------------------------------------------------- |
| Framework      | Next.js 16.1 (App Router, Turbopack, React 19)          |
| Language       | TypeScript 5.9                                          |
| Database       | PostgreSQL via Prisma 7 (`@prisma/adapter-pg` driver adapter) |
| Auth           | better-auth 1.4 (Prisma adapter + `admin` plugin)       |
| Validation     | Zod 4 (shared between server actions and forms)         |
| Forms          | react-hook-form + `zodResolver`                         |
| UI             | Tailwind CSS 4, shadcn/ui, Radix UI, lucide-react       |
| Package manager| pnpm 12                                                 |

## Requirements

- Node.js 22+
- pnpm 12+
- A running PostgreSQL 14+ instance

## Getting started

```bash
# 1. Install dependencies
pnpm install

# 2. Create your local environment file
cp .env.example .env
```

Fill `.env` with your own values:

```dotenv
# PostgreSQL connection string used by Prisma and the pg driver adapter
DATABASE_URL="postgresql://user:password@localhost:5432/doctor_salam?schema=public"

# Base URL of the app; used for auth callbacks and client requests
BETTER_AUTH_URL="http://localhost:3000"
# Secret used to sign sessions (`openssl rand -base64 32`)
BETTER_AUTH_SECRET=""

# Public URL used in metadata
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional social providers — leave empty to disable them
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""

# Optional image hosting. Without it the admin media page still lists uploaded rows,
# but uploading is disabled and entity photos fall back to icons.
BLOB_READ_WRITE_TOKEN=""
```

Then create the database, apply the schema and start the dev server:

```bash
# 3. Create the database if needed (`createdb doctor_salam`), then apply the
#    existing migrations (`pnpm prisma migrate dev` creates new ones)
pnpm prisma migrate deploy

# 4. Generate the Prisma client (also runs automatically on install)
pnpm prisma generate

# 5. Start Next.js with Turbopack
pnpm dev
```

Open http://localhost:3000.

> The app needs a reachable database at runtime: pages that call `getSession()` and the
> auth API query Postgres on every request. `pnpm install` and `pnpm prisma generate`
> themselves do **not** need a live database — `prisma.config.ts` falls back to a local
> default URL so a fresh clone can install before a database exists.

## Database schema

`prisma/schema.prisma` defines the better-auth tables plus the domain models:

| Model            | Purpose                                                    |
| ---------------- | ---------------------------------------------------------- |
| `User`           | account, role (`PATIENT`/`DOCTOR`/`ADMIN`), ban fields     |
| `Session`, `Account`, `Verification` | better-auth internals (mapped to lowercase tables) |
| `DoctorProfile`  | specialty, license, verification flag, optional `Category`, one-to-one with a doctor user |
| `Category`       | admin-managed medical categories: unique `name`, `slug` (public URL), `icon` key, optional description |
| `Facility`       | hospitals, clinics, pharmacies, labs and paraclinical centres: `type`, city, address, phone, description, verified |
| `DoctorFacility` | many-to-many link between a doctor and a facility, with an optional `role` (unique per pair) |
| `BlogCategory` | health blog categories shown in the footer: unique `name`/`slug`, `icon` key, optional description |
| `Blog` | doctor-authored article: unique `slug`, `excerpt`, `content`, optional `coverImage`, `readingMinutes`, optional `BlogCategory`, `published` |
| `MediaFolder` | media library folder (blog, avatars, facilities, general, …), unique `slug` |
| `MediaFile` | uploaded image metadata: `url`, `pathname`, type, size, alt text, folder, uploader |
| `Appointment`    | patient ↔ doctor booking with `scheduledAt`, status, reason, patient name and phone |
| `Prescription`   | attached to an appointment: `diagnosis` + `notes` (medications and advice) |

Role changes go through the transaction in `promoteToDoctor()` (`lib/admin-actions.ts`),
which updates the user to `DOCTOR` and upserts a `DoctorProfile` with the chosen category
atomically. Adding a doctor manually (`addDoctor`) creates the better-auth account first and
deletes it again if the profile cannot be written, so no half-created doctor account is left
behind. Deleting a category only clears `DoctorProfile.categoryId` (`onDelete: SetNull`);
the doctor keeps the account and the specialty text.

## Scripts

| Script              | What it does                                  |
| ------------------- | --------------------------------------------- |
| `pnpm dev`          | Next.js dev server (Turbopack)                |
| `pnpm build`        | Production build                              |
| `pnpm start`        | Serve the production build                    |
| `pnpm lint`         | ESLint (`eslint-config-next`)                 |
| `pnpm prepare` / `pnpm postinstall` | `prisma generate` after install |
| `pnpm test`         | Vitest suite (`tests/` + component tests)     |
| `pnpm test:watch`   | Vitest in watch mode                          |

## Project structure

```
app/
  icon.png                  app icon served as /icon.png (Next.js metadata file)
  template.tsx              re-mounts per route, fades each new page in
  page.tsx                  landing page
  about/                    about page
  find/                     doctor search
  blog/                     health articles: index, /blog/category/[slug], /blog/[slug]
  api/admin/media/          admin-only image upload route (Vercel Blob)
  specialties/              index of all 16 specialties
  specialties/[slug]/       public listing of one specialty's doctors
  (auth)/login|register     auth pages
  (dashboard)/              role-protected dashboards (patient, doctor, admin)
  api/auth/[...all]/        better-auth route handler
  layout.tsx                RTL root layout, theme provider, navbar, footer
components/
  auth/                     login & register forms + submit hooks
  i18n/                     I18nProvider (locale context) + LanguageSwitcher
  blog/                     BlogCard (shared article preview)
  media/EntityPhoto.tsx     photo with an icon fallback (doctor, facility, author)
  category-icon.tsx         renders a category row's icon-name via the registry
  dashboard/                dashboard header, sidebar, nav items
  navbar/ footer/           site chrome
  ui/                       shadcn/ui primitives
lib/
  auth.ts                   better-auth server instance (admin plugin + role map)
  auth-client.ts            browser auth client
  actions.ts                server actions: signup, signIn, getSession
  admin-actions.ts          admin actions: addDoctor, promoteToDoctor, categories
  doctor-actions.ts         doctor actions: acceptPatient, completeAppointment, issuePrescription
  patient-actions.ts        patient action: bookAppointment
  validations.ts            Zod schemas shared by actions and forms
  form-state.ts             shared `FormState` + field-error helpers
  doctor-profile.ts         loads the signed-in doctor's profile
  format.ts                 locale-aware date/time formatting
  i18n/                     config.ts (locales), translate.ts, server.ts,
                            messages/{en,ckb}.ts dictionaries
  types.ts                  session and Prisma-derived types
  utils.ts                  `cn()`, `requireRole()`, `isDoctor()`
  specialties.ts            specialty queries against the `Category` table
  blog.ts                   published articles + health blog categories
  blog-sort.ts              blog/admin sort + status query parsing
  media.ts                  upload rules, folder slugs, safe file names, sorting
  storage.ts                Vercel Blob put/delete wrapper (optional token)
  admin-guard.ts            admin session check shared by actions and routes
  blog-actions.ts           admin create/update/publish/delete article
  media-actions.ts          folders, alt text, delete media
  photo-actions.ts          set/clear user and facility photos
  specialty-icons.tsx       icon-name → react-icons registry for category rows
  find-categories.ts        the six /find routes (titles + facility type mapping),
                            plus type → route lookup for facility links
  slug.ts                   name → URL slug for admin-created categories
prisma/
  schema.prisma             models: User, Session, Account, Verification,
                            DoctorProfile, Category, Facility, DoctorFacility,
                            Appointment, Prescription
  prisma.ts                 PrismaClient with the pg driver adapter
  seed.ts                   specialties + facilities + blog seed (idempotent)
  blog-data.ts              the eight health categories and 28 seed articles
  migrations/               SQL migrations
```

## Languages (i18n)

The app ships in three languages: `fa` (Persian, default, RTL), `en` (English, LTR) and
`ckb` (Kurdish Sorani, RTL). `LanguageSwitcher` sits next to the dark/light toggle in the
navbar (desktop and mobile toolbar) and in `DashboardHeader`.

- **Choosing a language** — the choice is written to the `locale` cookie (one year,
  `SameSite=Lax`) and `router.refresh()` re-renders the server components with it.
- **Root layout** — `app/layout.tsx` reads the cookie through `getI18n()` and sets
  `<html lang dir>` (`fa`/`ckb` → `rtl`, `en` → `ltr`); metadata is generated per locale.
- **Dictionaries** — Persian is the source language, so messages are keyed by the Persian
  sentence: `t("جستجو")` → "Search" / "گەڕان". `lib/i18n/messages/{en,ckb}.ts` hold those
  maps, and a missing entry falls back to the Persian text, so a new string degrades
  gracefully instead of breaking. Lookup normalises ZWNJ, Arabic `ي`/`ك` and extra spaces
  so a typo cannot hide a translation. Values can use placeholders:
  `t("{count} پزشک", { count: 3 })`.
- **Server components** — `const { t, locale } = await getI18n()`; pass `locale` to
  `formatDate` / `formatDateTime` from `lib/format.ts`.
- **Client components** — `const { t } = useI18n()` from `components/i18n/I18nProvider.tsx`
  (it also exposes `locale`, `dir` and `setLocale`).
- **Server actions** — each action translates its own messages with
  `const t = await getTranslator()` and passes `t` to `fieldErrorsOf(issues, t)`, so
  `FormState.message` and `fieldErrors` arrive in the visitor's language. Zod messages in
  `lib/validations.ts` are Persian keys, translated where they are shown.
- **Layout direction** — the direction is never hardcoded in CSS: `app/globals.css` sets
  no `direction` on `body`, so `<html dir>` drives the whole page. English therefore gets a
  real left-to-right layout (sidebar on the left, navbar logo on the left, content starting
  at the left edge) instead of mirrored RTL. Only `text-align` is bound to the direction
  (`[dir="rtl"]` → right, `[dir="ltr"]` → left).
- **RTL/LTR styling** — use logical utilities (`ms-`/`me-`, `border-s`/`border-e`,
  `text-start`) instead of `mr-`/`border-l`, and `rtl:`/`ltr:` variants for anything that
  must point the other way (e.g. chevrons, the back arrow).

To add a string: write it in Persian, wrap it in `t(...)`, then add the same Persian key to
`lib/i18n/messages/en.ts` and `lib/i18n/messages/ckb.ts`.

## Authentication and validation

`/login` and `/register` post to the server actions `signIn` / `signup` in `lib/actions.ts`.
Both validate with the shared Zod schemas in `lib/validations.ts` **on the client
(`zodResolver`) and again on the server**, so a crafted request cannot skip the rules.

Actions never throw for user mistakes. They return

```ts
{ status: "error", message: string, fieldErrors: Partial<Record<"name" | "email" | "password" | "confirmPassword", string>> }
| { status: "success", role: string | null }
```

so the forms can put each sentence under the input it belongs to. better-auth errors are
translated by `lib/auth-errors.ts`:

| better-auth code | Message shown | Field |
| --- | --- | --- |
| `INVALID_EMAIL_OR_PASSWORD` | ایمیل یا رمز عبور اشتباه است | form (root) |
| `USER_ALREADY_EXISTS(_USE_ANOTHER_EMAIL)` | این ایمیل قبلا ثبت شده است… | email |
| `PASSWORD_TOO_SHORT` / `_LONG` | رمز عبور باید حداقل ۶ / حداکثر ۵۰ کاراکتر باشد | password |
| `INVALID_EMAIL` | ایمیل معتبر نیست | email |
| `EMAIL_NOT_VERIFIED` | ایمیل شما تایید نشده است… | email |
| `BANNED_USER` | حساب شما مسدود شده است | form (root) |
| `TOO_MANY_REQUESTS` | تعداد تلاش‌ها زیاد بود… | form (root) |

Rules enforced: name 2–50 characters, valid email (max 254), password 6–50 characters on
signup and only "required" on sign-in (existing accounts may be shorter), and
`confirmPassword` must match. A missing role or a network failure gets its own message
instead of the generic one.

**Dashboard forms** follow the same shape through `lib/form-state.ts`: server actions accept
`(previousState, formData)`, validate with the shared Zod schema, and return
`{ status: "success" | "error", message, fieldErrors }`. The client components use
`useActionState`, print `fieldErrors[name]` under the matching `Field`, show the general
message with `role="alert"`, disable the submit button while pending, and reset the form
after success. Every action also refuses a missing session, a wrong role, or a record that
does not belong to the signed-in user (for example a doctor touching another doctor's
appointment).

## Error, empty and access states

Every failure has its own screen (all built on `components/ui/status-page.tsx`, each with a
«بازگشت به صفحه قبل» button that falls back to a sensible page):

| Scenario | File | Message |
| --- | --- | --- |
| Address does not exist | `app/not-found.tsx` | این صفحه وجود ندارد |
| Unknown page inside the dashboard | `app/(dashboard)/not-found.tsx` | این صفحه در داشبورد وجود ندارد (+ link to your own dashboard) |
| Unknown search category | `app/find/not-found.tsx` | این دسته‌بندی وجود ندارد (+ list of valid categories) |
| Known category with no data | `app/find/[category]/page.tsx` | {دسته}: هنوز موردی ثبت نشده است |
| Page crashed | `app/error.tsx` | database / network / permission / unknown wording, retry + error code |
| Dashboard page crashed | `app/(dashboard)/error.tsx` | خطا در بارگذاری داشبورد: … |
| Signed out | `app/(dashboard)/layout.tsx` | redirect to `/login?reason=login-required` with a notice |
| Wrong role | `app/(dashboard)/{admin,doctor,patient}/layout.tsx` | این بخش مخصوص مدیران / پزشکان / بیماران است |

`lib/error-messages.ts` decides which error wording applies by classifying the thrown
error (Prisma connection errors like `ECONNREFUSED`/`P1001`, fetch failures, `Forbidden`),
and never shows technical text to the user — the Next error digest is shown only as a code
to quote to support.

## Look and feel

`body` paints the page background: three soft radial glows (primary in the top-right,
ring-tinted in the top-left, primary again at the bottom) over a 22px dot grid. Strength is
a token per theme (`--ambient-strong`, `--ambient-soft`, `--ambient-dot`), so light mode stays
airy and dark mode glows a little more. `background-attachment: fixed` keeps the light where
the viewport is instead of stretching it down long pages.

Surfaces sit on top of it: cards are `bg-card/90` with a 1px blur, and the navbar, mobile
bottom bar and footer use `bg-background/70–90` with `backdrop-blur`, so the texture shows
through the chrome. Because the glows come from theme variables, they follow light/dark
automatically.

Small UX details worth knowing: nav items stay highlighted on their sub-routes
(`/find/hospitals` keeps «جستجو» active, via `isNavItemActive`), the mobile bottom bar's
«پنل» button opens the signed-in user's own role dashboard instead of a non-existent
`/dashboard`, and `app/loading.tsx` shows a skeleton while a database-backed page loads.

## Motion

The UI animates with CSS only — no animation library, no layout shift:

| Piece | Where | How |
| --- | --- | --- |
| Page change | `app/template.tsx` + `.page-enter` in `app/globals.css` | a template re-mounts on every navigation, so the new page fades and rises 8px over 350ms |
| Scrolling | `.reveal` class on section/grid wrappers | CSS scroll timeline (`animation-timeline: view()`); content is visible in browsers without support |
| Actions | `Button` base classes | 200ms colour/shadow transition plus a 0.97 press scale |
| Exploring | `.card-lift` on clickable cards/tiles | hover lifts 4px with a soft shadow; icons scale 110% inside `group` cards |

Every rule is disabled under `prefers-reduced-motion: reduce`, and the animation tokens
(`--ease-soft`, `--animate-fade-in`, `--animate-fade-up`) live in the `@theme` block.

## Health blog

The footer's «دسته‌بندی سلامت» column is a real blog, not static links.

- `BlogCategory` rows (`nutrition`, `fitness`, `mental-health`, `family-health`,
  `prevention`, `women-health`, `men-health`, `children-health`) drive both the footer and
  `/blog`, so an added category appears everywhere.
- `/blog` lists every published article with a category grid and article counts;
  `/blog/category/[slug]` filters by category; `/blog/[slug]` is the article page (category
  badge, author with specialty, date, reading time and a «رزرو نوبت» button to the author).
- Articles are doctor-authored (`Blog.doctorId`) and only `published: true` rows are readable,
  so a draft never leaks. Unpublished or unknown slugs return 404.
- `prisma/seed.ts` upserts the 8 categories and 28 Persian articles from
  `prisma/blog-data.ts`, assigning authors round-robin across existing doctor profiles. A
  fresh database with no doctors seeds categories only and logs a note.
- Admins manage everything from `/admin/blog`: filter by published/draft, sort by newest,
  oldest, title or status, create/edit an article (title, unique URL, category, author,
  summary, cover image, reading time, body, published flag) directly from the list, or
  unpublish/delete it.

## Media library (Vercel Blob)

`/admin/media` is the admin library. Images are uploaded through
`app/api/admin/media/route.ts`, which requires an admin session, validates type (JPEG,
PNG, WebP, GIF, SVG) and size (5 MB max) and only then calls Vercel Blob. Metadata is
stored in `MediaFile` so the library survives independent of the Blob dashboard.

- **Folders:** `blog`, `avatars`, `facilities` and `general` are seeded as `MediaFolder`
  rows; uploads land under `media/<folder>/<key>-<name>` and admins can create more
  folders. The folder chips filter the library.
- **Sorting:** every list has a sort selector (`newest`, `oldest`, name A–Z/Z–A, largest
  size) implemented as a query parameter, so a sorted view can be bookmarked.
- **Per file:** preview, alt text, copy URL and delete (deletes the Blob object too).
- **Photos:** blog covers are picked in the article form; doctor/patient photos are set in
  `/admin/doctors` and `/admin/patients`; hospital/clinic/pharmacy/lab photos in
  `/admin/facilities`. Every surface falls back to a related icon (`EntityPhoto`) when the
  photo is missing or fails to load.

Without `BLOB_READ_WRITE_TOKEN` the media page still renders and lists existing rows, but
upload buttons are disabled, the API answers `503 BLOB_NOT_CONFIGURED`, and a notice names
the missing variable. Photo URL fields still accept any absolute http(s) image URL.

## Testing

The suite runs on Vitest (`pnpm test`, `pnpm test:watch`):

| File | Covers |
| --- | --- |
| `tests/media.test.ts` | folder/slug normalisation, safe file names, Blob paths, upload type/size validation, URL trust, sorting |
| `tests/blog-sort.test.ts` | blog sort/status parsing, Prisma orderBy, slugify + unique-slug helper |
| `tests/blog-data.test.ts` | seed integrity: unique slugs, valid category slugs, article lengths |
| `tests/i18n.test.ts` | en/ckb key parity and placeholder preservation |
| `tests/entity-photo.test.tsx` | photo fallback icon and facility icon mapping (jsdom) |
| `components/ui/__tests__` | Button and Card rendering

## Notes

- **pnpm must use `nodeLinker: hoisted`** (set in `pnpm-workspace.yaml`). Turbopack cannot
  resolve pnpm's symlinked store on this workstation's NTFS drive, which broke every
  package import until the flat layout was enabled. Build approvals live in the same file
  under `allowBuilds` (pnpm 11+ replaced `onlyBuiltDependencies`).
- **Prisma 7 has no `url` in `schema.prisma`.** The datasource URL comes from
  `prisma.config.ts`, and the runtime client is constructed in `prisma/prisma.ts` with
  `PrismaPg`.
- **The admin plugin authorizes with its own role map.** Roles stored in the database are
  uppercase (`PATIENT`/`DOCTOR`/`ADMIN`), so `lib/auth.ts` passes an explicit
  `roles: { ADMIN, DOCTOR, PATIENT }` access-control map to `admin({ … })`. Without it
  `auth.api.createUser` (used by "add doctor") answers `403 You are not allowed to create
  users`, even though the caller is an admin.
- **The app icon lives at `app/icon.png`.** Next.js only picks icons up from the `app`
  directory, so the two files that used to sit in the project root (`favicon.ico`, which was
  actually a 1024×1024 PNG, and `favicon.png`) were never served; they were removed and the
  PNG was downscaled to a 256×256 `app/icon.png`, which renders `<link rel="icon" …>`.
- **Running the tests:** `components/ui/__tests__` exists but the repository has no
  `jest.config` yet, so `pnpm test` does not run a suite. `@testing-library/jest-dom`
  matchers are also not registered for TypeScript, which is why `tsc --noEmit` reports
  errors in those two files while `pnpm build` passes.

## Troubleshooting

**Signup or sign-in returns 500 with `PrismaClientKnownRequestError … code: 'ECONNREFUSED'`**

Nothing is listening on the host/port in `DATABASE_URL`. The schema is fine; the database
is simply not running. On this machine Postgres was not installed system-wide, so it runs
in a Docker container:

```bash
# create it once
# docker run -d --name doctor-salam-db \
#   -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=doctor_salam \
#   -p 5432:5432 -v doctor_salam_pgdata:/var/lib/postgresql/data \
#   --restart unless-stopped postgres:16-alpine

docker start doctor-salam-db        # later on
docker exec doctor-salam-db pg_isready -U postgres -d doctor_salam
pnpm prisma migrate deploy          # apply any pending migration
```

Running `docker start` is enough; the dev server reconnects on the next request, no restart
needed.

Both problems below were hit on this machine and are fixed in the repository; the notes are
here in case a fresh clone reintroduces them.

**`pnpm install` fails with `ERR_PNPM_EXECUTOR_LIFECYCLE_SCRIPT_FAILED` / `PrismaConfigEnvErr`**

The `postinstall` hook runs `prisma generate`, which reads `DATABASE_URL`. `prisma.config.ts`
now falls back to a local default when the variable is missing, so generation no longer
needs a database. If it still fails, check that `.env` exists.

**Dev server returns `Module not found: Can't resolve '@prisma/client' / 'better-auth' / '@radix-ui/*'`**

This is pnpm's symlinked `node_modules/.pnpm` layout being unreadable to Turbopack on an
`ntfs3` mount, not missing packages (`require.resolve` works, and `next build --webpack`
compiles). Keep `nodeLinker: hoisted` in `pnpm-workspace.yaml` and reinstall. If a package
with a lifecycle script is added, it also needs an explicit `allowBuilds: true/false` entry
in that file.

## Known gaps

- Admins can set facility photos but cannot create or edit facilities from the dashboard
  yet; those rows still come from the seed.
- The media library has no folder rename/delete UI, and uploads need real Blob credentials
  to be exercised end to end.
- Homepage reviews (`testimonial` rows) are seeded or written in SQL; there is no admin UI
  for adding, hiding or deleting them yet.
- `/doctor/profile` is still a placeholder card: a doctor cannot edit their specialty,
  bio or license from the UI yet (admins set the specialty when adding/promoting).
- Admin category management supports create and delete, not rename/edit.
- `app/proxy.ts` is unused scaffolding (empty matcher, redirects to a non-existent
  `/sign-in` route).
- The six `/find` sections are still declared in `lib/find-categories.ts`, but they are only
  routes and titles: everything they show now comes from the database (`category` rows and
  doctors for `/find/specialists`, `facility` rows for the other five). Facilities can only
  be edited with SQL or `prisma/seed.ts`; there is no admin UI for them yet.
- `.env.example` currently lists only `DATABASE_URL`.
- Dates are formatted with `Intl`; for `ckb` the runtime usually falls back to Western
  digits, so month names may appear in the fallback locale until a Kurdish `Intl` locale is
  available.
- Data entered by users (names, specialty text, category names, prescriptions) is stored
  once and shown as written; only the interface is translated.

## Demo data

`prisma/seed.ts` is the repeatable seed for the rows the public pages read (it upserts by
natural key, so it is safe to re-run):

```bash
node --env-file=.env --import tsx prisma/seed.ts   # or: npx prisma db seed
```

It writes the 16 specialties with their `slug`/`icon` and **28 facilities** — 6 hospitals, 6
clinics, 6 pharmacies, 5 labs and 5 paraclinical centres with Persian names, city, address,
phone and a short description.

The demo accounts were created through better-auth (`signUpEmail`), so the passwords work on
the normal sign-in form:

| Account | Password | Role |
| --- | --- | --- |
| `admin@gmail.com` | `admin123` | ADMIN |
| `doctor@gmail.com` | `doctor123` | DOCTOR (internal medicine) |
| `dr.<specialty>.<n>@doctor-salam.ir`, e.g. `dr.cardiology.2@doctor-salam.ir` | `doctor123` | DOCTOR (seeded roster) |

- **16 categories**: the eight of the footer grid (داخلی، قلب و عروق، ارتوپدی، گوارش، چشم‌پزشکی،
  زنان و زایمان، اطفال، جراحی) plus پوست و مو، مغز و اعصاب، گوش و حلق و بینی، اورولوژی،
  روان‌پزشکی، غدد درون‌ریز، ریه و دندان‌پزشکی.
- **65 doctors**, four Persian-named specialists per category, each marked verified with a
  license number and a short Persian bio.
- The footer's «تخصص‌های پزشکی» grid previews the first four categories from the database and
  links to `/specialties` for the rest (English and Kurdish translations exist for all 16).
- The roster appears in Admin → Doctors (with its category), Admin → Categories (with doctor
  counts), in the patient booking doctor list and on the public specialty pages
  (`/specialties/<slug>`, e.g. `/specialties/cardiology`), which the footer tiles open and
  where each doctor has a «رزرو نوبت» link. `/find/specialists` shows the same roster, and
  `/find/hospitals`, `/find/clinics`, `/find/pharmacies`, `/find/labs` and
  `/find/paraclinics` list the seeded facilities as summary cards (name, city, address,
  phone, verified badge, doctor count) with a «مشاهده جزئیات و پزشکان» button.
- Each facility has its own page at `/find/<section>/<slug>` (e.g.
  `/find/hospitals/شمس`) with its full details, phone, every specialist who works there and
  a «رزرو نوبت» button per doctor.
- **158 doctor–facility links** (`doctor_facility`): every one of the 65 doctors practises in
  one hospital *and* one clinic (about 10–11 doctors per centre), and every fourth doctor also
  collaborates with an imaging centre or a lab. Doctor cards list the centres they work at and
  link to each centre's page.

## Deployment

`pnpm build && pnpm start` on any Node host with a reachable PostgreSQL instance. Set the
same environment variables in the host's dashboard; never commit `.env`.

### Moving the local database to a hosted Postgres (Prisma Postgres)

`scripts/db-to-hosted.sh` copies the local data into a hosted database. Both steps run in the
`postgres:17` image, because Prisma Postgres runs PostgreSQL 17 and its import guide asks for
matching client tools. A 17 `pg_dump` reads the local 16 server without trouble.

1. Create the database in the Prisma Console (Prisma Postgres → new project) and click
   *Connect to your database → Generate new connection string*. It shows two strings with the
   same credentials: `pooled.db.prisma.io` for the app and `db.prisma.io` for tools.
2. Paste the console block into `.env.local` (create the file; it is gitignored):

   ```bash
   PRISMA_POSTGRES_DATABASE_URL_POOLED="postgres://…@pooled.db.prisma.io:5432/postgres?sslmode=require"
   PRISMA_POSTGRES_POSTGRES_URL="postgres://…@db.prisma.io:5432/postgres?sslmode=require"
   ```

   `lib/database-url.ts` reads these names, so no other file must change. The app uses the pooled
   string; `pg_dump`, `pg_restore`, the Prisma CLI and `pnpm db:check --direct` use the direct
   string. Values in `.env.local` win over `.env`, so the local settings stay as a fallback.
   `prisma+postgres://` values are ignored: the app connects with `@prisma/adapter-pg` (TCP).
3. Copy the rows:

   ```bash
   ./scripts/db-to-hosted.sh
   ```

   With no argument the script takes the direct string from `.env.local`; you can still pass it
   as the first argument. It dumps `public` to `backups/doctor_salam_<date>.dump`, refuses a
   target that already has tables, restores with `--no-owner --no-acl`, and then compares four
   tables against the source. It exits non-zero if any count differs.
4. Check the new database:

   ```bash
   pnpm db:check          # add --direct to test the direct string instead
   ```

   It prints the host, the Postgres version, the migration count, every table's row count and a
   few content checks (the admin account, a doctor, an article, a specialty). Exit code 0 with
   `ok: the database answers and the data is there.` means the copy is good.
5. Restart the app (`pnpm build && pnpm start`), sign in and book one appointment. Keep
   `BETTER_AUTH_SECRET` unchanged, or every existing session is dropped.

Things to know:

- `_prisma_migrations` travels with the dump, so the history is already on the new database and
  `prisma migrate deploy` must not be run on top of the restore.
- `pg_restore` prints `schema "public" already exists` and exits 1 on Prisma Postgres. That is
  expected; the row-count check is what decides whether the copy is good.
- The copy is a snapshot. Stop writing (stop the app) before the final dump, then point the app at
  the new database. Rows written to the old database after the dump are lost.
- `backups/` contains real user rows (password hashes, sessions) and is gitignored. Delete it when
  the move is done, and keep it out of any shared folder.
- The old local database stays untouched. Keep the dump until the hosted one has run for a while.
- The connection string is read once, when the app starts. Restart the app after you edit
  `.env.local`, and re-run `pnpm db:check` to confirm which database it uses.
- On Vercel there is no `.env` file. Add `PRISMA_POSTGRES_DATABASE_URL_POOLED` in *Settings →
  Environment Variables* (Production) and redeploy, or the app has no connection string.
- The block also works in `.env`. `directDatabaseUrl()` then still prefers `DATABASE_URL` (the
  local string), so pass the direct URL to `./scripts/db-to-hosted.sh` by hand:
  `./scripts/db-to-hosted.sh "$PRISMA_POSTGRES_POSTGRES_URL"`.
- An empty hosted database answers with `The table 'public.category' does not exist in the
  current database`. That is a missing copy, not a bad password: run the script, then `pnpm
  db:check`.

### Page weight

- `htmlLimitedBots` in `next.config.ts` lists crawlers and social previewers only. They wait for
the full render so the metadata lands in `<head>`; browsers get the page streamed.
- Links inside cards use `prefetch={false}`. A prefetch of a dynamic route is a full server
  render, and list pages link many routes. Navigation links still prefetch.
- Icons come from `lucide-react` only. `react-icons` has no import left and can be removed from
  `package.json`.
- The home FAQ is a client component with animations: a tab change replays `animate-faq-in` and
  each answer slides open with `grid-rows-[0fr]` → `[1fr]`. Keep these when you edit it.
- `public/logo.webp` (26 KB) is the logo in the header. `public/logo.png` stays for the structured
  data. Public covers go through the image optimizer; the admin screens keep `unoptimized`.
- `/blog` shows twelve articles per page (`?page=N`).

### Read cache

Every page renders on each request, because the language comes from a cookie. The database reads
are cached instead: `lib/cache.ts` wraps them in Next's data cache, one entry per tag.

| Tag | Cached readers | Cleared by |
| --- | --- | --- |
| `faq` | `getPublishedFaqs` | `lib/faq-actions.ts` |
| `specialties` | `getSpecialties`, `getHomeSpecialties`, `getSpecialtyBySlug` | category actions in `lib/admin-actions.ts` |
| `blog` | `getBlogCategories`, `getPublishedPosts`, `getHomeBlogPosts`, the by-slug readers | `lib/blog-actions.ts` |
| `about` | `getAboutPage` | `lib/about-actions.ts` |
| `testimonials` | `getTestimonials` | seed only |
| `stats` | `getHomeStats` (the three home counters and the review total) | `refreshAdminPages` |

Content entries live one hour, the counters five minutes. Each action keeps its `revalidatePath`
calls and adds `revalidateTag(tag, "max")`, so a save shows up at once. Dates travel through the
cache as text and are turned back into `Date` in the reader. The admin screens never use the cache.

#### A new database from the schema and the seed

To start with clean demo data instead of a copy, point `.env.local` at the new database, then run
`pnpm prisma migrate deploy && npx prisma db seed`. That builds the schema, the 16 specialties,
the 28 facilities, the 65-doctor roster and the demo accounts, and `pnpm db:check` confirms it.
