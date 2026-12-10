# agent.md — Work log

Chronological record of every change made to this project by the agent, with the commands
used and the result observed. Newest work is at the bottom.

Project: `doctor-salam` — Next.js 16 appointment booking app (Prisma 7 + better-auth).
Workspace: `/run/media/mohamad/programmig courses/doctor-salam-main` (mounted `ntfs3`).

Toolchain at the time of the work:

| Tool    | Version |
| ------- | ------- |
| Node    | v22.22.1 |
| pnpm    | 12.23.0 |
| Next.js | 16.1.1 |
| Prisma  | 7.2.0 |
| React   | 19.2.3 |

---

## Step 1 — `pnpm install` failed with `PrismaConfigEnvErr`

**Symptom**

```
ERR_PNPM_EXECUTOR_LIFECYCLE_SCRIPT_FAILED
postinstall → prisma generate → PrismaConfigEnvErr
```

`prisma.config.ts` read `process.env.DATABASE_URL` and threw when the variable was absent,
which aborted the install's `postinstall` / `prepare` hook. Generating the Prisma client
does not need a live database, so hard-failing there was wrong.

**Changes**

1. Made `prisma.config.ts` tolerant of a missing `DATABASE_URL`:

   ```ts
   const databaseUrl =
     process.env.DATABASE_URL ??
     "postgresql://postgres:postgres@localhost:5432/doctor_salam?schema=public";
   ```

2. Created `.env` (gitignored — `.gitignore` ignores `.env*`) with a local placeholder:

   ```dotenv
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/doctor_salam?schema=public"
   ```

3. Created `.env.example` as the committed template with the same variable.

**Verification**

- `npx prisma generate` → exit 0.
- `npx prisma generate` with `.env` temporarily removed → still exit 0 (fallback works).
- `pnpm install` → exit 0.

---

## Step 2 — `next dev` served 500s with `Module not found`

**Symptom**

Every page failed to compile:

```
Module not found: Can't resolve '@prisma/client'
Module not found: Can't resolve '@radix-ui/react-avatar' (… -dropdown-menu, -label, -separator)
Module not found: Can't resolve 'better-auth' (and its sub-paths)
GET / 500
```

**Diagnosis**

- `require.resolve()` succeeded for all of the failing packages, so they were installed and
  the lockfile was correct.
- `next build --webpack` compiled successfully → the bundler, not the code, was at fault.
- Replacing one pnpm symlink in `node_modules` with a real copied directory only moved the
  errors into that package's own dependencies.
- Conclusion: **Turbopack (the Next 16 default) cannot follow pnpm's symlinked
  `node_modules/.pnpm` store on this workstation's `ntfs3` mount.** pnpm had also warned it
  could not hardlink from its home store and fell back to
  `<drive>/.pnpm-store/v11`.

Two smaller blockers surfaced on the way:

- pnpm 12 **ignores the `pnpm` field in `package.json`**; settings must live in
  `pnpm-workspace.yaml`.
- pnpm 11+ **removed `onlyBuiltDependencies`** (and the related `neverBuiltDependencies`);
  build approvals are now the `allowBuilds` map.

**Changes**

1. Created `pnpm-workspace.yaml`:

   ```yaml
   nodeLinker: hoisted   # Turbopack can't resolve symlinked packages on this NTFS drive

   allowBuilds:
     prisma: true
     '@prisma/engines': true
     esbuild: true
     sharp: true
     unrs-resolver: true
     msw: false          # only prints a sponsorship message

   overrides:
     '@types/react': 19.2.7
     '@types/react-dom': 19.2.3
   ```

2. Reinstalled: `pnpm install` with `nodeLinker: hoisted` → exit 0 in ~11s.
   Verified `node_modules/@prisma/client` etc. are now REAL directories, not symlinks.

3. Fixed a genuine type error that blocked `next build` once imports resolved —
   `lib/utils.ts` `requireRole()` read `session.user.role`, but `getSession()`
   (`lib/actions.ts`) returns `{ session, role }`, so the field is `session.role`:

   ```ts
   if (!session || session.role !== role) throw new Error("Forbidden");
   ```

**Verification**

- `npx next build` (Turbopack) → exit 0, `✓ Compiled successfully`, 18/18 routes, no
  unresolved imports.
- `npx next dev` on `127.0.0.1:3100` → `GET /` returned **200**, 116,705 bytes,
  `<title>سیستم نوبت دهی آنلاین</title>`, no `Module not found` in the log. The test server
  was then stopped and the port released.
- `.next` was deleted after verification, so the first dev compile after that was cold.

---

## Step 3 — Narrowed duplicate and dead code

Goal: remove leftover/duplicated code without changing behaviour. No feature code was
rewritten.

**Removed dead files / entries**

1. Deleted **`lib/db.ts`** — a second `PrismaClient` singleton (no `PrismaPg` adapter) that
   nothing imported; the app uses `prisma/prisma.ts` everywhere. Keeping it would have
   created a second client and bypassed the driver adapter if anyone imported it.
2. `tsconfig.json`: removed the unused path alias
   `@prisma-client → ./prisma/generated/prisma` (that directory does not exist; the
   generator is `prisma-client-js`, which writes into `node_modules/@prisma/client`).
3. `.gitignore`: removed the now-meaningless `/lib/generated/prisma` rule.
4. `package.json`:
   - removed the stray `"type": "module"` that was sitting **inside `"scripts"`**;
   - removed the `"pnpm": { "overrides": … }` block, which pnpm 12 ignores (the same
     overrides now live in `pnpm-workspace.yaml`).

**Removed duplicated code**

5. `lib/validations.ts` is now the single source of truth for the auth payloads:
   - added `signupSchema` (name / email / password);
   - `registerSchema` is now `signupSchema.extend({ confirmPassword }).refine(...)`;
   - `adminCreateUserSchema` is now `signupSchema.extend({ role: … })`;
   - added the `SignupInput` type.
6. `lib/actions.ts`: dropped the inline `SignupSchema` and `LoginSchema` that duplicated the
   above and imported the shared schemas instead. Also made `signIn` check
   `safeParse().success` before using the data (it previously cast `undefined as string`),
   and returned `status` as a const literal so the union stays discriminated.
7. `components/auth/register/RegisterSubmitFn.tsx`: removed the redundant second
   `registerSchema.parse(data)` — `zodResolver` already validated the same data.
8. `lib/utils.ts`: `isDoctor` lost its pointless local variable and became a one-expression
   arrow function.
9. `lib/auth-client.ts`: removed the unused `const data =` bindings in `signInGoogle` /
   `signInGithub` (the functions must stay `async`/`void` because they are used as form
   `action`s).

**Deliberately left alone** (reported, not changed — outside the request)

- `app/proxy.ts`: not a Next route/middleware entry point where it lives, has
  `matcher: []`, and redirects to `/sign-in` (the real route is `/login`). Looks like a
  scaffold; deleting it is a feature decision, not cleanup.
- `lib/admin-actions.ts`: holds placeholder request bodies (`user@example.com`,
  `"James Smith"`, `role: 'user'`) instead of the validated form data, compares
  `session.role !== "admin"` while roles are uppercase `ADMIN`, and assigns an unused
  `user` (ESLint warning). This is unfinished logic, not duplication.
- `lib/types.ts`: `ROLES` and the hand-written `Session` type are exported but `ROLES` is
  unused; replacing `Session` with `typeof auth.$Infer.Session` would pull the server auth
  instance into client components, so it was left as is.

**Verification**

| Check | Result |
| ----- | ------ |
| `npx eslint .` | exit 0 — 1 pre-existing warning in `lib/admin-actions.ts` (`'user' is assigned a value but never used`) |
| `npx next build` | exit 0, `✓ Compiled successfully`, 18/18 routes |
| `npx tsc --noEmit` | fails **only** in `components/ui/__tests__/{button,card}.test.tsx` — `@testing-library/jest-dom` matchers are not registered for TypeScript. Pre-existing and unrelated; filtered output contains no other errors. |

One edit in this step introduced a regression and was reverted immediately: returning
`authClient.signIn.social(...)` directly from `signInGoogle` / `signInGithub` made them
return `Promise<Data>` instead of `Promise<void>`, which does not satisfy the `<form action>`
signature (TS2322). They are `async` + `await` again.

---

## Step 4 — Documentation

10. Rewrote `README.md`: the create-next-app boilerplate was replaced with real project
    documentation — features, tech stack table, requirements, step-by-step setup
    (`.env` variables, `prisma migrate deploy`, `prisma generate`, `pnpm dev`), scripts,
    project structure, and notes on the three non-obvious project facts:
    - `nodeLinker: hoisted` is required for Turbopack on this NTFS drive;
    - Prisma 7 takes its datasource URL from `prisma.config.ts` and builds the client with
      `PrismaPg`;
    - `pnpm test` has no Jest config yet, and `tsc --noEmit` therefore fails on the two test
      files.
11. Wrote this `agent.md` log.

12. Follow-up pass on `README.md` after review: added a roles→routes table (and the
    `requireRole` guard note), the react-hook-form row in the stack table, a database-schema
    section (models and the `promoteToDoctor()` transaction), a troubleshooting section for
    the two failures fixed in steps 1–2, and a "Known gaps" section. `DATABASE_URL`
    generation step now also mentions creating the database first.

**Verification**

- `npx next build` → exit 0 (run after the README/agent.md writes; documentation only, no
  code changed).

---

## Step 5 — `ECONNREFUSED` on signup / social sign-in

**Symptom**

```
Error [PrismaClientKnownRequestError]: Invalid `db[model].create()` invocation
  code: 'ECONNREFUSED', clientVersion: '7.2.0'
POST /api/auth/sign-in/social 500
Signup failed: … Invalid `db[model].findFirst()` invocation … code: 'ECONNREFUSED'
```

**Diagnosis**

`ECONNREFUSED` is the driver failing to open a TCP connection, not a Prisma or
better-auth problem. Checks:

- `command -v psql pg_ctl initdb postgres` → all **MISSING**; `/usr/lib/postgresql` empty;
  `systemctl is-active postgresql` → `inactive` and no Postgres unit exists.
- `ss -ltn | grep 5432` → nothing listening.
- `docker info` → daemon reachable, and the `postgres:16-alpine` image was already pulled.

So no PostgreSQL server was installed or running on this machine at all;  the app had
nothing to connect to.

**Fix**

13. Started a project-local Postgres 16 container (no system-wide install, no sudo):

    ```bash
    docker run -d --name doctor-salam-db \
      -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
      -e POSTGRES_DB=doctor_salam \
      -p 5432:5432 -v doctor_salam_pgdata:/var/lib/postgresql/data \
      --restart unless-stopped postgres:16-alpine
    ```

    It matches the placeholder `DATABASE_URL` in `.env`, and `--restart unless-stopped`
    plus the named volume keep the data across reboots.

14. `npx prisma migrate deploy` → all six migrations applied; `npx prisma generate` →
    exit 0. Tables present: `user`, `session`, `account`, `verification`,
    `DoctorProfile`, `Appointment`, `Prescription`, `_prisma_migrations` (plus a leftover
    `Blog` table that no model declares).

15. Documented the container and the `ECONNREFUSED` symptom in `README.md` →
    Troubleshooting.

**Verification**

- `POST /api/auth/sign-up/email` against the running dev server (pid 346760, port 3000,
  cwd = this project) → **HTTP 200**, JSON with `"role":"PATIENT"` and a session token.
- `select email, role from "user"` → the new row existed, so better-auth's Prisma adapter is
  writing through `PrismaPg` correctly.
- The smoke-test account and its session were deleted afterwards; `user` and `session` are
  back to 0 rows.
- The already-running dev server needed no restart — the pg pool reconnects on the next
  request.

---

## Step 6 — Auth validation and error messages

**Symptom (reported by the user)**

- Google/GitHub sign-in was explicitly declared out of scope for now.
- Validation felt incomplete, and any failure produced one generic Persian sentence
  («خطایی رخ داد. لطفا دوباره تلاش کنید») with no indication of what was wrong.

**Root causes found**

1. `lib/actions.ts` **threw** on validation failure (`throw new Error(error.message)`),
   so the client `catch` replaced the real message with the generic one. A thrown server
   action error is also not a field error, so nothing could be highlighted.
2. `better-auth` errors were returned raw as `{ status: "error", response: error }` and
   discarded by the client, which never read `response`.
3. Real API codes (probed with curl against the running server):
   - duplicate email → `422 USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`
   - wrong password / unknown user → `401 INVALID_EMAIL_OR_PASSWORD`
   - short password → `400 PASSWORD_TOO_SHORT`
4. `loginSchema` required an 8-character password while `signupSchema` allowed 6, so an
   account created with 6–7 characters could never sign in.
5. `signup` returned the whole better-auth response (including the session token) to the
   browser, and the redirect depended on `result.role` being truthy.
6. Empty `confirmPassword` passed validation (only the equality refine ran).

**Changes**

16. New `lib/auth-errors.ts`: maps better-auth codes to Persian messages and to the field
    that should show them (`INVALID_EMAIL_OR_PASSWORD`, `USER_ALREADY_EXISTS(_USE_ANOTHER_EMAIL)`,
    `PASSWORD_TOO_SHORT/LONG`, `INVALID_EMAIL/PASSWORD`, `EMAIL_NOT_VERIFIED`,
    `CREDENTIAL_ACCOUNT_NOT_FOUND`, `BANNED_USER`, `TOO_MANY_REQUESTS`, `SESSION_EXPIRED`).
    Unknown codes fall back to the library message when it is already Persian (covers the
    admin plugin's custom `bannedUserMessage`), then to a generic message.
17. `lib/actions.ts` now returns a discriminated union instead of throwing:
    `{ status: "error", message, fieldErrors }` or `{ status: "success", role }`.
    Zod issues are converted to per-field messages (`toFieldErrors`) and only the role is
    sent back on success.
18. `lib/validations.ts`: `loginSchema` no longer enforces a minimum length (only
    "required"), `passwordField` caps at 50, email capped at 254, messages unified in
    Persian, and `confirmPassword` is required.
19. `LoginSubmitFn` / `RegisterSubmitFn`: apply `result.fieldErrors` with `setError(field)`,
    show `result.message` at the root only when no field already shows the same sentence,
    guard a missing role, and report a network failure separately from a credential
    failure. Added the missing `"use client"` to `LoginSubmitFn`.
20. Login/Register credential components: `role="alert"` on messages, `aria-invalid`,
    `autoComplete` hints, `dir="ltr"` on email inputs, red borders on the register form
    too. Register page's divider label corrected from «یا ورود با ایمیل» to
    «یا ثبت نام با ایمیل».

**Verification**

- `POST /api/auth/sign-in/email` through the UI with a wrong password →
  «ایمیل یا رمز عبور اشتباه است» appears above the form (was the generic message).
- Register with an existing email → «این ایمیل قبلا ثبت شده است…» under the email field,
  and after the de-duplication change it is no longer printed twice (root + field).
- Empty register submit → per-field Persian messages (name, email, password, confirm
  password).
- `npx tsc --noEmit` → only the two pre-existing `__tests__` errors; `npx next build` →
  exit 0; `npx eslint lib components/auth` → exit 0 with the one pre-existing warning.
- Test accounts created during probing were deleted; the two real accounts
  (`8p2lhdpgu@mozmail.com`, `kian9102@gmail.com`) were left untouched.

---

## Step 7 — Scenario-specific error and empty states

**Request**

Every failure/empty case must have its **own** message (not one generic page), plus an easy
way back for non-technical users. Example reported: `/specialties/gastroenterology` returned
the default English Next 404.

**Root cause**

Nothing handled failures: there was no `not-found.tsx`, `error.tsx` or `loading.tsx` anywhere
in `app/`, so Next rendered its built-in page. The search cards also linked to
`/find/hospitals` etc. that did not exist, and the dashboard had no role check at all (a
patient could open `/admin/dashboard`).

**New shared pieces**

21. `components/ui/status-page.tsx` — one layout for all status screens (optional code,
    icon, title, description, hint, action row, optional extra block).
22. `components/ui/back-button.tsx` — client «بازگشت به صفحه قبل» button using
    `router.back()`, falling back to a route when there is no history.
23. `lib/error-messages.ts` — `describeError()` classifies a thrown error as
    `database` / `network` / `forbidden` / `unknown` and returns title + description.
24. `lib/find-categories.ts` — the search categories extracted from `app/find/page.tsx` so
    the cards, the category route and the 404 page share one list.

**One message per scenario**

| Scenario | Where | Message |
| --- | --- | --- |
| Address does not exist | `app/not-found.tsx` (404) | «این صفحه وجود ندارد» + بازگشت / صفحه اصلی / جستجو |
| Unknown page inside dashboard | `app/(dashboard)/not-found.tsx` | «این صفحه در داشبورد وجود ندارد» + بازگشت به داشبورد خودم |
| Unknown search category | `app/find/not-found.tsx` | «این دسته‌بندی وجود ندارد» + list of valid categories |
| Valid category, nothing registered | `app/find/[category]/page.tsx` | «{دسته}: هنوز موردی ثبت نشده است» |
| Page crashed (site) | `app/error.tsx` | database / network / forbidden / unknown message + تلاش دوباره + کد خطا |
| Page crashed (dashboard) | `app/(dashboard)/error.tsx` | «خطا در بارگذاری داشبورد: …» + reassurance that data is not lost |
| Signed out opening a dashboard | `app/(dashboard)/layout.tsx` redirect | `/login?reason=login-required` → notice «برای دیدن داشبورد ابتدا وارد حساب خود شوید» |
| Wrong role | `app/(dashboard)/{admin,doctor,patient}/layout.tsx` (403) | «این بخش مخصوص مدیران سیستم / پزشکان / بیماران است» + بازگشت به داشبورد من |

`app/find/page.tsx` now navigates with `next/link` to `/find/<slug>` instead of the
non-existent hardcoded hrefs.

**Verification (dev server on :3000)**

| URL | Result |
| --- | --- |
| `/specialties/gastroenterology` | HTTP 404, «این صفحه وجود ندارد», «بازگشت به صفحه قبل» |
| `/find/does-not-exist` | HTTP 404, «این دسته‌بندی وجود ندارد» |
| `/find/hospitals` | HTTP 200, «هنوز موردی ثبت نشده است» |
| `/admin/dashboard` signed out | 307 → `/login?reason=login-required`, notice rendered |
| `/admin/dashboard` as a PATIENT | «این بخش مخصوص مدیران سیستم است» + «بازگشت به داشبورد من» |

`npx next build` → exit 0 (new routes `/find/[category]` and the three role layouts
listed). `npx eslint app components lib` → exit 0 (same single pre-existing warning).
`npx tsc --noEmit` → only the two pre-existing `__tests__` errors. A transient Google Fonts
fetch failure made one build fail and a second one hang; the third run succeeded once
`fonts.googleapis.com` answered again — no code change involved. The temporary PATIENT
account used for the 403 check was deleted afterwards (`user` back to the 2 real accounts).

## Step 8 — Role dashboards, doctor workflow, admin management

**Request**

Three roles, each with its own dashboard and the standard items for that role. A button back
to the public site from the dashboard. Doctors must be able to accept a patient from their
patient list and write a prescription for the patient's condition. Admins must be able to
promote a patient to doctor, add a doctor manually, and manage the categories.

The dashboards were static placeholders: every list said «در حال بارگذاری…» and every count
was hardcoded `0`; there was no way to create data at all.

**Schema** (`prisma/schema.prisma`, migration `20261201204432_add_categories_and_prescription_diagnosis`)

25. New `Category` model (unique `name`, optional `description`, mapped to table
    `category`) plus `DoctorProfile.categoryId` → `Category` with `onDelete: SetNull`.
26. `Prescription.diagnosis String?` added (the form asks for diagnosis separately from the
    medication text in `notes`) and indexes on `doctorId` / `patientId`.

Applied with `npx prisma migrate dev --name add_categories_and_prescription_diagnosis`
(exit 0), followed by `npx prisma generate` — the first `tsc` run after the migration still
saw the old client types until generate ran.

**Server actions (all return `FormState`, never throw)**

27. `lib/form-state.ts` — shared `FormState`, `failure()`, `success()`, `fieldErrorsOf()`,
    `optionalText()` (turns an empty `FormData` value into `undefined` for `.optional()`).
28. `lib/validations.ts` — added `createDoctorSchema`, `categorySchema`, `bookingSchema`,
    `prescriptionFormSchema` and their input types; all messages in Persian.
29. `lib/admin-actions.ts` — rewritten. `requireAdmin()` session+role gate, then:
    - `addDoctor`: validates, creates the better-auth user (`auth.api.createUser` with
      `role` set through `data` because the plugin's body type only advertises
      `"admin" | "user"`), writes the `DoctorProfile`, and deletes the account again if the
      profile write fails.
    - `promoteToDoctor`: role + profile in one `$transaction`, refuses admins/already-doctors.
    - `createCategory` / `deleteCategory`: unique-name check, `SetNull` on delete.
30. `lib/doctor-actions.ts` — `acceptPatient` (PENDING → CONFIRMED, only the owning doctor),
    `completeAppointment` (CONFIRMED → COMPLETED), `issuePrescription` (creates the
    prescription and closes the visit in one transaction).
31. `lib/patient-actions.ts` — `bookAppointment`: future date, existing doctor, no double
    booking of the same slot; creates a `PENDING` appointment.
32. `lib/doctor-profile.ts` — `getCurrentDoctorProfile()` for the doctor pages.

**`403 You are not allowed to create users`**

`auth.api.createUser` authorizes with the admin plugin's **access-control role map** (default
keys are `admin`/`user`), while this project stores uppercase roles. `adminRoles: ["ADMIN"]`
is not that map. Fix in `lib/auth.ts`: a `createAccessControl` statement plus
`roles: { ADMIN: …, DOCTOR: …, PATIENT: … }` passed to `admin({ … })`. Verified: the same
form then created the doctor account and profile.

**UI**

33. New components under `components/dashboard/`: `AddDoctorForm`, `PromotePatientForm`,
    `CategoryForm`, `DeleteCategoryButton`, `PrescriptionForm`, `BookingForm`,
    `AppointmentActions`, `AppointmentStatusBadge`, `PageHeader`, `EmptyList`,
    `NoDoctorProfile`; shared `components/ui/field.tsx` and `components/ui/native-select.tsx`.
34. Rewrote the six placeholder pages and added `/doctor/patients`, `/admin/categories`,
    `/patient/prescriptions`; all lists now query Prisma, with empty states that explain the
    next step.
35. Sidebar items per role (`doctor/patients`, `admin/categories`, `patient/prescriptions`);
    `DashboardHeader` gained a «بازگشت به صفحه اصلی» link (icon-only under `sm`, with an
    `aria-label`), and every dashboard/page header has the same button.

**Verification (temporary accounts, dev server on `127.0.0.1:3100`)**

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | no new errors (only the two pre-existing `__tests__` ones) |
| `npx eslint` | exit 0 |
| `npx next build` | exit 0; `/doctor/patients`, `/admin/categories`, `/patient/prescriptions` in the route list |
| Admin: dashboard | real counts (1 doctor / 4 patients / 1 appointment) |
| Admin: create category | «دسته‌بندی «قلب و عروق» ساخته شد.» and it appears in the list |
| Admin: add doctor | «پزشک دکتر سارا محمدی با موفقیت اضافه شد.»; DB row `role=DOCTOR` + profile with the category |
| Admin: promote patient | patient disappears from the list; DB `role=DOCTOR` + profile with the category |
| Doctor: accept | pending count 1 → 0, request list becomes empty |
| Doctor: prescription | «نسخه برای بیمار آزمایشی ثبت شد.» and the prescription appears in the list |
| Patient: dashboard | past 1, prescriptions 1, latest prescription rendered |
| Patient: booking | «درخواست نوبت با … ثبت شد و در انتظار تایید پزشک است.» |
| Patient: prescriptions | `/patient/prescriptions` 200 and shows the diagnosis |
| Header home link | navigates to `/` |

Test accounts (`e2e.*@example.com`), the test category, appointment and prescription were
deleted afterwards; the database is back to the two real accounts with no appointments,
prescriptions, categories or doctor profiles.

## Step 9 — Full multilingual UI (Persian / English / Kurdish Sorani)

**Request**

Make the app completely multilingual, with English as the second language and Kurdish
(Sorani) as the third, and place a language button in the navbar alongside the dark/light
toggle.

Every string in the app was a Persian literal inside JSX, in a client form, in a Zod schema
or in a server-action return value — so nothing was translatable at all.

**Design**

36. `lib/i18n/config.ts` — `LOCALES = ["fa", "ckb", "en"]`, `Locale`, `DEFAULT_LOCALE`,
    the `locale` cookie name, labels, `<html lang>` values, `isRtl()`/`dirOf()`, `INTL_LOCALE`.
37. Persian stays the **source language**, so dictionary keys are the Persian sentences:
    `t("جستجو")` → `Search` / `گەڕان`. A missing key falls back to the Persian text, which
    makes partial coverage safe and keeps the diff readable.
38. `lib/i18n/translate.ts` — `translate(locale, key, params)` with `{name}` interpolation and
    a normalised lookup (ZWNJ removed, `ي`/`ك` → `ی`/`ک`, whitespace collapsed) so a ZWNJ
    mismatch can never silently drop a translation.
39. `lib/i18n/messages/en.ts` + `ckb.ts` — ~330 entries covering navigation, theme, footer,
    auth, dashboards, forms, empty/error/403 states, validation messages, action results,
    status badges and page metadata.
40. `lib/i18n/server.ts` — `getLocale()`, `getI18n()` (`{ locale, dir, t }`, wrapped in React
    `cache`) and `getTranslator()` for actions; all read the cookie via `cookies()`.
41. `components/i18n/I18nProvider.tsx` — client context (`locale`, `dir`, `t`, `setLocale`);
    `setLocale` writes the cookie, flips `document.documentElement.lang/dir` immediately and
    calls `router.refresh()` so server-rendered pages follow.
42. `components/i18n/LanguageSwitcher.tsx` — dropdown with Persian/English/Kurdish labels and
    a check mark; added next to `ModeToggle` in `LargeNavbar`, `SmallScreenToolbar` and
    `DashboardHeader`.
43. `app/layout.tsx` — now async: reads the locale, sets `<html lang dir>`, wraps the tree in
    `I18nProvider`, and `generateMetadata()` produces localized title/description/OpenGraph.

**Converting the strings**

44. Every server page uses `const { t, locale } = await getI18n()`; `formatDate` /
    `formatDateTime` in `lib/format.ts` take the locale (cached `Intl` formatters).
    `generateMetadata` added to the pages that had static titles (home, about, find,
    find/[category], login, register, the 404s).
45. Client components (navbar, theme toggle, footer, auth forms, dashboard forms, status
    badge, actions, back button) use `useI18n()`; `Logo` became a client component for its
    localized `alt`, `NoDoctorProfile` an async server component.
46. Server actions translate their own results: `const t = await getTranslator()` at the top,
    `fieldErrorsOf(issues, t)` (new optional translator argument in `lib/form-state.ts`) and
    `t(message)` on every `failure()`/`success()`. `lib/actions.ts` does the same for the
    better-auth and Zod messages, so sign-in/sign-up errors follow the cookie too.
47. Direction-specific CSS replaced with logical utilities (`mr-` → `me-`, `border-l` →
    `border-s`, `right-0` → `inset-x-0`, footer `dir` no longer hardcoded to `rtl`).

**`next build` blocked by a duplicate copy of the project**

`tsconfig.json` includes `**/*.ts(x)` and the repository also contains a committed copy of
the whole app at `doctor-salam-main/`, whose `lib/utils.ts` does not type-check against this
app's `getSession()` return type. Added `"doctor-salam-main"` to the `exclude` array — the
real app's sources were already clean.

**Verification**

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | no errors from this app (only the pre-existing `components/ui/__tests__/*` ones) |
| `npx eslint .` | exit 0 (remaining warnings are in the duplicate folder) |
| `npx next build` | exit 0 — all 21 routes listed |
| Dev server | started on `127.0.0.1:3000`, registered in the preview panel |

The build prints the pre-existing `You are using the default secret` warning because
`BETTER_AUTH_SECRET` is not set in `.env`; that is unrelated to translation.

## Step 10 — English gets a true LTR layout

**Request**

Make the frontend design left-to-right in English.

Selecting English already set `<html lang="en" dir="ltr">`, but the page still rendered
mirrored: `app/globals.css` had `body { direction: rtl }`, which overrides the inherited
direction, so flex rows, text order and the whole layout stayed RTL.

**Fixes**

48. `app/globals.css` — removed `direction: rtl` from `body`; direction now comes from
    `<html dir>` only. Alignment stays explicit and symmetric: `[dir="rtl"] { text-align:
    right }`, `[dir="ltr"] { text-align: left }` (`.rtl-flip` kept).
49. `components/dashboard/Sidebar.tsx` — `border-s` → `border-e`, so the divider is on the
    inner edge in **both** directions (left of the content in LTR, right of it in RTL).
50. Footer chevrons (`footer.TopGrid`, `footer.UsefulLinks`) get `rtl:rotate-0
    ltr:rotate-180`, matching the back-arrow treatment, so they point into the page in each
    direction.
51. Icon spacing before labels in the 404/error buttons switched from `ms-2` to `me-2`
    (margin after the icon in either direction).

**Stale CSS artifact**

After the edit the dev server kept serving the old rule. `next dev` on Turbopack caches the
compiled stylesheet under `.next/dev/static/chunks`, which `rm -rf .next/static` does not
touch. Stopping the server and removing the whole `.next` directory (then restarting) made
the new CSS appear; `/_next/dev/static/chunks/app_globals_css_*.single.css` was the file
holding the stale copy.

**Verification (preview, English selected)**

| Check | Result |
| --- | --- |
| served CSS `body` rule | no `direction` declaration any more |
| `document.body` at 1280px | `direction: ltr`, `text-align: left` |
| public navbar | logo left (8px), language/theme/actions right (450 of 473px) |
| dashboard (temporary patient, deleted afterwards) | sidebar 0–256px on the left, border on its right edge, content from 256px, header title left, account menu at 1249/1280; sidebar labels left-aligned |
| Persian still RTL | `dir=rtl`, `direction: rtl`, `text-align: right`, Persian labels unchanged |
| `npx tsc --noEmit` / `npx eslint app components` | no errors (exit 0) |

A production `next build` was not re-run, since only a CSS rule and utility class names
changed and both were confirmed in the running app; the temp account
(`ltr.check.2026@example.com`) was deleted, leaving the two real users.

## Step 11 — Demo doctor and admin accounts

**Request**

Add a doctor account (`doctor@gmail.com` / `doctor123`) and an admin account
(`admin@gmail.com` / `admin123`).

No admin existed yet (both real users were `PATIENT`), so `auth.api.createUser` could not be
used — it needs an admin session. Instead a one-off script (`seed-accounts.tmp.ts`, deleted
afterwards) called `auth.api.signUpEmail` for each account so better-auth itself hashes the
password into the `account` row, then set the role and created the doctor's profile:

- `doctor@gmail.com` → `role=DOCTOR`, `emailVerified=true`, `DoctorProfile{ specialty: "پزشک عمومی", verified: true }`
- `admin@gmail.com` → `role=ADMIN`, `emailVerified=true`

**Verification**

| Check | Result |
| --- | --- |
| `POST /api/auth/sign-in/email` (doctor) | HTTP 200, response user has `role: "DOCTOR"` |
| `POST /api/auth/sign-in/email` (admin) | HTTP 200, response user has `role: "ADMIN"` |
| `/doctor/dashboard` with the doctor cookie | HTTP 200, renders «داشبورد پزشک» (no “profile not found” page) |
| `/admin/dashboard` with the admin cookie | HTTP 200, renders «داشبورد مدیریت» |
| Database | 4 users: 2 existing patients + 1 doctor + 1 admin |

No application code changed in this step.

## Step 12 — Specialists and categories seeded, with Persian names

**Request**

Add many specialists for every specialty in the footer grid (“تخصص‌های پزشکی”), add more
categories with related specialists, and use Persian names.

**What was done**

52. A temporary script (`seed-specialists.tmp.ts`, deleted afterwards) upserted 16
    `Category` rows: the eight visible in the footer (داخلی، قلب و عروق، ارتوپدی، گوارش،
    چشم‌پزشکی، زنان و زایمان، اطفال، جراحی) plus پوست و مو، مغز و اعصاب، گوش و حلق و بینی،
    اورولوژی، روان‌پزشکی، غدد درون‌ریز، ریه، دندان‌پزشکی.
53. Four doctors per category (64 new accounts) were signed up through
    `auth.api.signUpEmail` with the shared password `doctor123`, then given `role=DOCTOR`,
    `emailVerified=true` and a `DoctorProfile` with the category, a Persian specialty
    (e.g. «فوق تخصص اینترونشنال کاردیولوژی»), a license number and a short Persian bio.
    Emails follow `dr.<category-slug>.<n>@doctor-salam.ir` so they are predictable and unique.
54. The existing `doctor@gmail.com` demo account was moved into «داخلی» with the specialty
    «متخصص بیماری‌های داخلی».
55. `components/footer/footer.constants.tsx` — `MEDICAL_SPECIALTIES` extended from 8 to 16
    items so the footer grid matches the seeded categories; 8 new keys added to
    `lib/i18n/messages/en.ts` and `ckb.ts` (all Persian names stay the fallback).

**Verification**

| Check | Result |
| --- | --- |
| Database | 16 categories, 65 doctor profiles, 68 users |
| Home page HTML | each of the 16 specialty tiles appears exactly once |
| Sign in as `dr.cardiology.2@doctor-salam.ir` | HTTP 200, name «دکتر شیرین امینی», `role: "DOCTOR"`; `/doctor/dashboard` 200 and renders «داشبورد پزشک» |
| `/admin/doctors` with the admin session | 200, lists all 64 seeded doctor emails with their category |
| `/admin/categories` | 200, lists the 16 categories |
| `npx tsc --noEmit` / `npx eslint components lib app` | clean (exit 0, no warnings) |

Not done: the public `/find` category pages are still the static six-entry list in
`lib/find-categories.ts`; they do not list these doctors yet.

## Step 13 — Per-specialty listing page with booking links

**Request**

Wire a real per-specialty listing page (`/specialties/[slug]`) that lists each category's
doctors and links to booking.

**What was done**

56. `lib/specialties.ts` is the new single source for the 16 specialties: `slug`, Persian
    `name` (which is also `Category.name` and the i18n key) and a `react-icons` icon. The
    footer's `MEDICAL_SPECIALTIES` in `components/footer/footer.constants.tsx` is now built
    from it, so a tile can no longer point at a slug that has no page or a category name the
    database does not have.
57. `app/specialties/[slug]/page.tsx` — public server component: `getSpecialty(slug)` or
    `notFound()`; doctors come from `prisma.doctorProfile.findMany({ where: { category: {
    name } } })` ordered by user name, shown as cards (name, specialty, bio, license, verified
    badge) with a «رزرو نوبت» button to `/patient/book?doctor=<id>`. Empty specialty falls
    back to `StatusPage` with links to booking and `/find`.
58. Booking pre-select: `app/(dashboard)/patient/book/page.tsx` reads `?doctor=` and passes
    `defaultDoctorId` to `components/dashboard/BookingForm.tsx` only when that id is in the
    doctor list, so the dropdown is pre-filled instead of silently empty.
59. New keys in `en.ts` / `ckb.ts` (specialist heading, doctor count, listing blurb, empty
    state); README route table, project structure, known gaps and demo-data notes updated.

**Verification**

| Check | Result |
| --- | --- |
| `/specialties/cardiology` | 200, «متخصصان قلب و عروق», 4 booking links with distinct `doctor` ids |
| Same page with `locale=en` | 200, renders "Cardiology specialists" / "4 doctors in this specialty" |
| All 16 slugs | each returns 200 |
| `/specialties/not-a-specialty` | 404 |
| Home page footer | 16 distinct `/specialties/*` hrefs |
| `/patient/book?doctor=…` signed out | 307 → `/login?reason=login-required`, so the prefilled page is behind auth |
| `npx tsc --noEmit` / `npx eslint app components lib` | clean apart from the pre-existing jest-dom matcher errors in `components/ui/__tests__` (exit 0 on eslint) |

Not verified: the pre-selected doctor in the dropdown was not seen rendered, because that
needs a signed-in `PATIENT` session and the seeded accounts are ADMIN and DOCTOR.

## Step 14 — Compact footer specialties + `/specialties` index

**Request**

The footer's specialty grid was too tall; show only four tiles and add a button that leads to
the full specialties page.

**What was done**

60. `components/footer/footer.constants.tsx` — new `FOOTER_SPECIALTY_PREVIEW`
    (`MEDICAL_SPECIALTIES.slice(0, 4)`); `MEDICAL_SPECIALTIES` still holds all 16 for reuse.
61. `components/footer/footer.TopGrid.tsx` renders the four preview tiles and, under them, an
    outline button «مشاهده همه تخصص‌ها» linking to `/specialties`.
62. New `app/specialties/page.tsx` — public index of every entry in `SPECIALTIES` as a
    responsive 2/3/4-column card grid, each card linking to `/specialties/[slug]`, with a
    `BackButton` to `/find`. New keys in `en.ts` / `ckb.ts` (button, heading, blurb); README
    route table and project structure updated.

**Verification**

| Check | Result |
| --- | --- |
| `/specialties` | 200, 16 distinct `/specialties/*` hrefs |
| Footer on `/` | exactly 4 `/specialties/*` hrefs (internal, cardiology, orthopedics, gastroenterology) |
| Footer button | present, renders «مشاهده همه تخصص‌ها» / "View all specialties" with `locale=en` |
| `npx tsc --noEmit` / `npx eslint app components lib` | clean apart from the pre-existing jest-dom matcher errors; eslint exit 0 |

Not verified: the footer's rendered height and the new index page were not viewed in a browser.

## Step 15 — `/find/specialists` lists real data

**Request**

Clicking «متخصصین» on `/find` opened an empty page; it should show the actual specialists.

**What was done**

63. `components/specialties/DoctorCard.tsx` — the doctor card (name, specialty, bio, license,
    verified badge, «رزرو نوبت» link) extracted from the specialty page so both pages render
    the same card; it receives the server translator as a `t` prop and stays a server
    component.
64. `app/find/[category]/page.tsx` — `specialists` is now a real listing instead of the
    `StatusPage` empty state: one `prisma.doctorProfile.findMany` feeds a 16-tile specialty
    grid with per-specialty doctor counts (linking to `/specialties/[slug]`) and a full
    doctor grid with booking links. The other five categories keep the empty state.
65. `app/specialties/[slug]/page.tsx` now uses `DoctorCard` (its inline card markup removed).
    New keys in `en.ts` / `ckb.ts` («همه پزشکان», the intro line); README known gaps updated.

**Verification**

| Check | Result |
| --- | --- |
| `/find/specialists` | 200, «همه پزشکان», 16 distinct `/specialties/*` links, 65 distinct `doctor=` booking links |
| Same page with `locale=en` | 200, renders "All doctors" |
| `/find/clinics` | 200, still the empty state |
| `npx tsc --noEmit` / `npx eslint app components lib` | clean apart from the pre-existing jest-dom matcher errors; eslint exit 0 |

Not verified: the page was checked from its HTML, not viewed in a browser.

## Step 16 — Facilities in the database, specialties no longer hardcoded

**Request**

Fill clinics, hospitals, pharmacies, labs and paraclinics with data, and make sure all of it —
especially the specialists — comes from the database instead of hardcoded lists.

**What was done**

66. `prisma/schema.prisma`: new `FacilityType` enum (`HOSPITAL`, `CLINIC`, `PHARMACY`, `LAB`,
    `PARACLINIC`) and `Facility` model (name, unique slug, type, city, address, phone,
    description, verified, `@@index([type])`). `Category` gained a unique nullable `slug`
    (public URL segment) and an `icon` key.
67. Migration `20261205090000_add_facilities_and_category_slugs` generated with
    `prisma migrate diff --from-config-datasource --to-schema … --script` (migrate dev is
    interactive and refused in this shell) and applied with `prisma migrate deploy`; client
    regenerated.
68. `prisma/seed.ts` — idempotent seed: upserts the 16 categories with slug + icon +
    description, and 28 facilities (6 hospitals, 6 clinics, 6 pharmacies, 5 labs,
    5 paraclinics) with Persian names, city, address, phone, description and verified flag.
    Wired as `migrations.seed` in `prisma.config.ts`.
69. `lib/specialties.ts` no longer holds a static array: it exposes `getSpecialties()`
    (categories with `_count.doctors`) and `getSpecialtyBySlug()`. `lib/specialty-icons.tsx`
    maps the stored icon key to a `react-icons` component (fallback stethoscope).
70. Pages now read the database: `/specialties` lists `category` rows; `/specialties/[slug]`
    looks the category up by slug and selects doctors by `categoryId`; `/find` shows per-section
    counts (`facility.groupBy` + `doctorProfile.count`); `/find/specialists` lists categories +
    doctors; `/find/{hospitals,clinics,pharmacies,labs,paraclinics}` list `facility` rows as
    cards (name, verified badge, city/address, description, `tel:` button) with the previous
    empty state kept for zero rows. `lib/find-categories.ts` now only declares the six routes
    and each route's `FacilityType`.
71. Footer: `app/layout.tsx` queries the first four categories and passes them to
    `<Footer specialties={…} />` → `<TopGrid>`, which resolves icons from the registry;
    `footer.constants.tsx` no longer contains a specialty list.
72. `createCategory` generates a unique slug with `lib/slug.ts` and revalidates
    `/specialties`; new i18n key «{count} مورد ثبت شده»; README schema table, structure and
    demo-data sections updated.

**Verification**

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` | migration applied |
| `node --env-file=.env --import tsx prisma/seed.ts` | "Seeded 16 categories and 28 facilities." |
| `/find/hospitals` | 200, «۶ مورد ثبت شده», all six hospital names from the DB |
| `/find/clinics`, `/find/pharmacies` | 200, «۶ مورد ثبت شده» |
| `/find/labs`, `/find/paraclinics` | 200, «۵ مورد ثبت شده» |
| `/find/specialists` | 200, specialties + doctors |
| `/find` | 200, counts 6/6/6/5/5 per section + 65 doctors |
| `/specialties` | 200, 16 tiles |
| `/specialties/cardiology` | 200 |
| `/specialties/not-real` | 404 |
| Home footer | 4 tiles, now from the DB (internal, cardiology, orthopedics, gastroenterology) |
| `locale=en` on `/find/hospitals` | "Hospitals" / "6 listed" |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | clean apart from the pre-existing jest-dom matcher errors; eslint exit 0 |

Not verified: pages were checked from their HTML, not viewed in a browser. `pnpm build` was
not run.

## Step 17 — Doctors linked to facilities, real app icon

**Doctors now practise somewhere.** A doctor is no longer a floating profile: the new
`DoctorFacility` model (`prisma/schema.prisma`, table `doctor_facility`) joins
`DoctorProfile` and `Facility` with an optional `role` and a `@@unique([doctorId, facilityId])`
so the same pair cannot be inserted twice. Deleting either side cascades.

- Migration `20261205120000_add_doctor_facility` (generated with `prisma migrate diff
  --from-config-datasource --to-schema prisma/schema.prisma --script`, applied with
  `prisma migrate deploy`).
- `prisma/seed.ts` now clears `doctor_facility` and rebuilds **158 links**: every doctor gets
  one hospital and one clinic (round-robin over each pool, so all 6 hospitals and all 6
  clinics carry about 10–11 doctors), every 4th doctor also collaborates with a paraclinical
  centre and every 6th with a lab. Roles are «ویزیت حضوری» / «همکاری تشخیصی».
- `/find/hospitals|clinics|labs|paraclinics` include `doctors` on each facility and render a
  «پزشکان این مرکز» list (name → `/patient/book?doctor=<id>`, specialty + role).
- `DoctorCard` shows a «فعالیت در» list of centres, each linking to its `/find/<section>`
  page through the new `getFindCategoryByFacilityType()` helper in `lib/find-categories.ts`.
  Both `/specialties/[slug]` and `/find/specialists` select the `facilities` relation.
- New dictionary keys: «فعالیت در» and «پزشکان این مرکز» in `en.ts` / `ckb.ts`.

**Icon.** The two root files were never used: Next.js only reads icons from `app/`, and
`favicon.ico` was a PNG with an `.ico` extension anyway. Both were deleted and
`favicon.png` became `app/icon.png` (256×256, downscaled with ffmpeg); the HTML now carries
`<link rel="icon" href="/icon.png?icon.…" sizes="256x256" type="image/png">`.

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` | `20261205120000_add_doctor_facility` applied |
| seed | "Seeded 16 categories, 28 facilities and 158 doctor–facility links." |
| facility counts | 65 doctors linked; 10–11 per hospital/clinic, 2–4 per lab/paraclinic |
| `/find/hospitals` | 200, 6 × «پزشکان این مرکز» |
| `/find/labs` | 200, 5 centres with doctors |
| `/find/specialists` | 200, 65 doctor cards with «فعالیت در» |
| `/specialties/psychiatry` | 200, cards list their hospital/clinic |
| `/icon.png` | 200, `image/png`; `<link rel="icon">` present on `/` |
| `locale=en` | "Doctors at this facility" / "Works at" |
| `npx tsc --noEmit` | only the pre-existing jest-dom errors in `components/ui/__tests__` |
| `npx eslint app components lib prisma` | exit 0 |

Not verified: nothing was opened in a browser (HTML only), and `pnpm build` was not run.

## Step 18 — Motion layer (page fade, scroll reveal, action feedback)

No animation dependency was added; everything is CSS and respects
`prefers-reduced-motion`.

- **Page change:** new `app/template.tsx` renders children inside `.page-enter`. Next.js
  re-mounts a template on navigation (a layout does not), so the new route fades in and rises
  8px over 350ms without any client state.
- **Scrolling:** `.reveal` uses the CSS scroll timeline (`animation-timeline: view()`,
  `animation-range: entry 5% cover 30%`). It sits inside `@supports`, so browsers without
  scroll timelines (Firefox/Safari today) simply show the content — no hidden sections, no JS
  observers. Applied to the landing features, `/find` categories, specialty grids, doctor
  grids and facility grids.
- **Actions:** `Button` moved from `transition-colors` to a 200ms colour/shadow/transform
  transition with `active:scale-[0.97]`, and default/outline gained a hover shadow. Navbar
  links gained `transition-all` and the active icon scales 110% (desktop pill gets a soft
  shadow).
- **Exploring:** `.card-lift` lifts clickable cards 4px with a soft shadow and a subtle
  border tint on hover; `group-hover:scale-110` on the icons of `/find` category cards and
  specialty tiles. Applied to landing features, `/find` cards, specialty tiles, doctor cards
  and facility cards.
- Tokens in `@theme`: `--ease-soft`, `--animate-fade-in`, `--animate-fade-up`.

| Check | Result |
| --- | --- |
| `/`, `/find`, `/specialties`, `/find/hospitals`, `/specialties/cardiology` | 200, one `.page-enter` wrapper each |
| compiled CSS | contains `@keyframes page-in/reveal-up/fade-up`, `.card-lift:hover`, `animation-timeline: view()` |
| computed styles in the browser | `.page-enter` → `page-in` 0.35s; `.reveal` → `reveal-up` on `view()`; `.card-lift` transitions transform/box-shadow/border/background |
| console | no errors (only the pre-existing Next `<Image>` warnings) |
| `npx tsc --noEmit` | only the pre-existing jest-dom errors in `components/ui/__tests__` |
| `npx eslint app components lib` | exit 0 |

Not verified: hover and press states were not clicked through, and `pnpm build` was not run.

## Step 19 — Ambient background and UX polish

**Background.** `body` was a flat `hsl(var(--background))` fill. It now layers three radial
glows — primary at 100%/-10% (`--ambient-strong`), ring-tinted at -12%/6% and primary at
50%/118% (`--ambient-soft`) — plus a repeating 1px dot grid (`--ambient-dot`, 22px cell).
The three tokens are defined in `:root` (0.16 / 0.07 / 0.05) and `.dark` (0.24 / 0.10 / 0.08),
so the texture follows the theme. `background-attachment: fixed` keeps the glows anchored to
the viewport, and `background-repeat`/`background-size` are listed per layer.

**Surfaces on top of it.** Cards became `bg-card/90` with a 1px `backdrop-blur`; the desktop
navbar (`bg-background/80`, `supports-[backdrop-filter]:bg-background/65`), mobile bottom bar
(`bg-background/90`) and footer (`bg-background/70`) are glassy with `backdrop-blur-md`.
The dashboard header already had this treatment.

**UX fixes found while looking:**

- Nav items only matched exact paths, so `/find/hospitals` dropped the «جستجو» highlight.
  `isNavItemActive(pathname, href)` in `components/navbar/Navbar.tsx` now matches sub-routes
  (and treats `/` separately) and is used by both navbars.
- The mobile bottom bar hardcoded `/dashboard`, a route that does not exist; it now links to
  `/${role}/dashboard` like the desktop button and highlights on the role's own routes.
- New `app/loading.tsx`: a pulse skeleton (heading lines + six card placeholders) that the
  App Router shows while a database-backed page segment loads.

| Check | Result |
| --- | --- |
| `/`, `/find`, `/find/hospitals`, `/specialties`, `/specialties/cardiology` | 200 |
| compiled CSS | ambient layers and `--ambient-*` tokens per theme present; `bg-card/90` compiled |
| computed `body` background | 4 background images, dot layer repeating at 22px, `fixed` attachment |
| nav active state | `/find/hospitals` renders the «جستجو» link as active |
| `npx tsc --noEmit` | only the pre-existing jest-dom errors |
| `npx eslint app components lib` | exit 0 |

Not verified: the new background was not looked at in a screenshot, so light/dark contrast is
unreviewed; `pnpm build` was not run.

## Step 20 — Health blog behind the footer categories

**Problem.** The footer's health-category column linked to `/categories/…` routes that never
existed, and the `Blog` model in the schema was unused.

**Schema.** New `BlogCategory` (`name`, `slug`, `icon`, `description`, unique name/slug) and an
extended `Blog`: required unique `slug`, `excerpt`, `readingMinutes`, optional `categoryId`
(`onDelete: SetNull`) and indexes on `categoryId` and `(published, createdAt)`. Migration
`20261205140000_add_health_blog` only altered the empty `Blog` table, so `slug` could be
non-null from the start.

**Data.** `prisma/blog-data.ts` holds the eight categories and 24 Persian articles (three per
category, 3–6 minute reads). The seed upserts categories by slug and articles by slug, assigns
`doctorId` round-robin over existing profiles and staggers `createdAt` so newest-first order is
real. With no doctors it still seeds categories and logs that posts were skipped.

**Pages.** `lib/blog.ts` selects published posts only. `/blog` shows the category grid with
counts plus all articles, `/blog/category/[slug]` filters, `/blog/[slug]` renders the article
(paragraph blocks, `## ` heading support, author card, booking link). Empty categories and an
empty blog get a `StatusPage` explanation instead of a blank grid.

**Footer.** `HEALTH_CATEGORIES` was deleted from `footer.constants.tsx`; the list was already
fetched in `app/layout.tsx`, which now queries `blogCategory` too and passes
`healthCategories` through `Footer` to `TopGrid`, linking to `/blog/category/<slug>` with a
«مشاهده همه مقالات» button. The useful-links «مقالات سلامت» entry now points to `/blog`
instead of the dead `/articles`.

**Icons.** The blog stores icon keys; five (`apple`, `running`, `users`, `venus`, `mars`) were
added to `lib/specialty-icons.tsx` so one registry serves categories and blog categories.
ESLint's `react-hooks/static-components` rejects `const Icon = registry(name)` in a render body,
so `components/category-icon.tsx` wraps it in `createElement`.

| Check | Result |
| --- | --- |
| `prisma migrate deploy` + seed | migration applied; 8 categories, 24 posts |
| `/`, `/blog`, `/blog/category/nutrition`, `/blog/balanced-plate`, `/specialties` | 200 |
| footer categories | render `/blog/category/nutrition`, `/fitness`, `/mental-health` links |
| article page | title and «رزرو نوبت» rendered from the database row |
| `npx tsc --noEmit` | only the pre-existing jest-dom errors |
| `npx eslint app components lib prisma` | exit 0 |

Not verified: no visual review of the blog cards or article typography; `pnpm build` and the
en/ckb article-page rendering were not checked in a browser. There is no authoring UI yet —
articles are created by the seed or directly in the database.

## Step 21 — Blog admin, media library and entity photos

**Schema.** New `MediaFolder` (name/slug/description, unique slug) and `MediaFile` (name,
url, pathname, contentType, size, alt, folder, uploader, indexes on folder+createdAt).
`Blog` gained `coverImage`, `Facility` gained `image`; `User.image` (better-auth) is the
profile photo. Migration `20261205160000_add_media_library` applied.

**Media storage.** `lib/media.ts` is pure and tested: allowed types (JPEG/PNG/WebP/GIF/SVG),
5 MB cap, folder-slug normalisation, safe file names, `media/<folder>/<key>-<file>` paths,
sort parsing and byte formatting. `lib/storage.ts` wraps `@vercel/blob` and reads
`BLOB_READ_WRITE_TOKEN` lazily; without it uploads return 503 and the UI shows a notice
instead of breaking. Uploads go through `POST /api/admin/media` (admin session, validation
before the Blob call), metadata in Postgres.

**Admin.** `/admin/media` has folder chips with counts, multi-file uploader, folder creation,
per-file preview/alt/copy/delete and a sort selector (newest, oldest, name A–Z/Z–A, size).
`/admin/blog` filters published/draft and sorts by newest/oldest/title/status; new and edit
pages share `BlogPostForm` (title, slug, category, doctor author, reading time, summary,
cover image, body, published) backed by `lib/blog-actions.ts` (unique slug via
`nextAvailableSlug`). `/admin/facilities` sets facility photos; `/admin/doctors` and
`/admin/patients` set user photos. Sidebar gained blog, media and facility entries.

**Photos.** `EntityPhoto` renders an avatar with a themed icon fallback (Radix swaps to it if
the image fails). Doctor cards, facility cards, admin lists and the dashboard header use it;
`facilityIcon(type)` maps hospital/clinic/pharmacy/lab/paraclinic to distinct icons. Public
blog cards and article pages render covers when set.

**Content.** Four more articles (back pain, child vaccines, women's annual tests, sleep
checklist) bring the seed to 28; four default media folders are seeded.

**Tests.** Jest was replaced by Vitest (`vitest.config.ts`, `tests/setup.ts`, jest-dom
matchers, jsdom docblock for component tests). 36 tests over media rules, blog sorting and
slugs, seed integrity, en/ckb parity/placeholders, photo fallback and Button/Card.

| Check | Result |
| --- | --- |
| migration + seed | 11 migrations applied; 28 posts, 4 folders |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint app components lib prisma tests vitest.config.ts` | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `/blog`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]/edit`, `/admin/media`, `/admin/facilities`, `/admin/doctors`, `/admin/patients` | 200 with an admin session; signed-out request carries the login redirect |
| upload API without token | `503 {code:"BLOB_NOT_CONFIGURED"}` with the env name |

Not verified: no real Blob upload (no token yet), so the upload → preview → delete path is
untested end to end; photo server actions were not submitted in a browser; admin and blog
screens were not visually reviewed.

## Step 22 — «مشاهده در سایت» links in the admin panel

Admin lists and the blog editor now open the matching public page in a new tab through
`components/dashboard/ViewOnSiteLink.tsx`: a published blog row/editor → `/blog/<slug>`, a
doctor → `/specialties/<category slug>` (or `/find/specialists` when uncategorised), a
specialty category → `/specialties/<slug>`, and a facility → `/find/<section>#<slug>`. Public
facility cards gained `id={facility.slug}` and `scroll-mt-24`, so the anchor lands on the
right card. Draft articles show no link because `/blog/<slug>` 404s until publication; the
label is translated («مشاهده در سایت» → “View on site” / “بینین لە ماڵپەڕ”).

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint components/dashboard app lib/i18n/messages` | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| admin pages with a session | link rendered per item on `/admin/blog`, `/admin/doctors`, `/admin/facilities`, `/admin/categories`; blog edit page links its own article |
| public facility anchor | `id="<facility slug>"` present on `/find/hospitals` |

Not verified: the links were rendered and inspected in the HTML, not clicked in a browser.

## Step 23 — One page per facility, with its specialists

`/find/hospitals` (and the other facility sections) used to expand every centre into a list
of its doctors inside the card. The cards are now summaries — photo, name, verified badge,
city/address, description, doctor count and phone — with a «مشاهده جزئیات و پزشکان» button to
the centre's own page.

New route `app/find/[category]/[slug]/page.tsx` looks the facility up by `slug` **or** its
name (the segment is `decodeURIComponent`-ed defensively, so
`/find/hospitals/بیمارستان%20امام%20خمینی` works) and by the section's `facilityType`, so a
hospital slug under `/find/labs` shows the not-found page. It shows the full
profile and every `DoctorFacility` row of that centre as `DoctorCard`s, each with its
«رزرو نوبت» link (`/patient/book?doctor=<id>`). The doctors' nested `facilities` query is
restricted to the current centre, so their «فعالیت در» link points back to this page.

The facility query on the list page dropped the doctor include and uses
`_count: { select: { doctors: true } }` for the count. `components/specialties/DoctorCard.tsx`
and the admin «مشاهده در سایت» link for facilities now target `/find/<section>/<slug>` instead
of the `#<slug>` anchor (the anchor is still on the cards). Five keys were added to `en`/`ckb`:
«مشاهده جزئیات و پزشکان», «پزشکان این مرکز و رزرو نوبت در {name}»,
«پزشک مورد نظر را انتخاب کنید و نوبت خود را در {name} رزرو کنید.»,
«در حال حاضر پزشکی در این مرکز ثبت نشده است.» and «مرکز درمانی پیدا نشد».

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | see the run below |
| `npx eslint app components lib` | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `/find/hospitals` | 200, 17 «مشاهده جزئیات و پزشکان» buttons, 6 `/find/hospitals/<slug>` links, no inline doctor list |
| `/find/hospitals/imam-khomeini-hospital` | 200, «بیمارستان امام خمینی», 11 `doctor=` booking links |
| `/find/hospitals/%D8%A8%DB%8C…` (Persian name) | 200, same page via the name lookup |
| `/find/labs/imam-khomeini-hospital` | «مرکز درمانی پیدا نشد» (type mismatch) |

Not verified: the pages were fetched, not clicked through in a browser.

## Step 24 — Landing showcase section

`app/page.tsx` had only a hero and four feature cards. A new
`components/home/HealthShowcase.tsx` (server component, receives `t`) adds one framed
section between them: a rounded `rounded-3xl` panel on a primary-tinted gradient with two
blurred colour blobs, a «سلامت، ساده‌تر از همیشه» badge, heading, paragraph, a three-cell
`dl` of live counts, and «رزرو نوبت» / «جستجو و رزرو نوبت» buttons.

The counts come from `prisma.doctorProfile.count()`, `prisma.facility.count()` and
`prisma.category.count()` awaited in the page, so the numbers cannot drift from the seed
(65 / 28 / 16 today). The digits follow the active locale through
`formatNumber(value, locale)`: `toLocaleString("fa-IR")` was hardcoded here, so the English page
showed ۶۵ / ۲۸ / ۱۶ next to "65 specialists".

Beside the copy a pure-CSS phone mock-up (`aria-hidden`, no image asset): notch, header with
the logo mark, a search field, a 2×2 tile grid (booking, doctors, centres, articles) and a
gradient promo card. Below the grid, two `backdrop-blur` cards replace the reference
screenshot's FAQ/phone pair: «راهنمای نوبت‌گیری» with numbered steps and a «شروع جستجو» link,
and «ارتباط با پشتیبانی» with hours and a `tel:` link built from `SUPPORT_PHONE`
(`021-91002233`, a placeholder to replace with the real line).

19 new keys — all added to both `en` and `ckb` — cover the copy; the paragraph, stat labels and
steps all go through `t()`, so the section switches language with the rest of the page.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint app components lib` | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed (en/ckb parity included) |
| `/` (fa) | 200, section and both cards rendered, counts ۶۵ / ۲۸ / ۱۶, `tel:02191002233` present |
| `/` (en cookie) | 200, “Health, simpler than ever”, “From finding a doctor…”, “Talk to support” |

Not verified: the section was not looked at in a browser; spacing, the phone mock-up and the
light/dark contrast are unreviewed.

## Step 25 — Homepage review slider

**Data.** New `Testimonial` model (`slug` unique, `name`, `body`, `rating` 1–5, optional
`doctorId` → `DoctorProfile` with `onDelete: SetNull`, `published`, timestamps, index on
`(published, createdAt)`), migration `20261207100000_add_testimonials` applied. Eight Persian
reviews live in `prisma/testimonial-data.ts` and are upserted by slug; the linked doctor
rotates over the seeded profiles so each card's link has a real booking target (dates are
staggered four days apart for a deterministic newest-first order). `lib/testimonials.ts`
returns published rows (default 12) with the doctor's id and name.

**UI.** `components/home/TestimonialsSlider.tsx` is a client component (it needs `useI18n`
for `locale`, used with `formatDate`). The track is a native scroll-snap `ul` — swipe and
wheel work without JS — and two `aria-label`led arrow buttons page it by 85% of its width;
`scrollBy` flips sign when `getComputedStyle(track).direction === "rtl"`, and the arrows
disable at the ends by comparing `|scrollLeft|` with `scrollWidth - clientWidth`. Each card
shows the reviewer, the date, five stars (filled up to `rating`, exposed as
`role="img"` «امتیاز {rating} از ۵»), the text and a «مراجعه به {name}» link to
`/patient/book?doctor=<id>`. Three cards per row on desktop, two on tablet, one on mobile.

`app/page.tsx` loads the reviews and the published count in its existing `Promise.all` and
renders the section between the showcase and the features; with no rows the section is
omitted entirely. Six new keys were added to `en` and `ckb`.

| Check | Result |
| --- | --- |
| `prisma migrate deploy` + seed | migration applied; 8 testimonials seeded with doctor links |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint app components lib prisma` | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `/` (fa) | 200, «نظرات کاربران», 8 «مراجعه به …» links, both arrow buttons, snap track, no render digest |
| `/` (en cookie) | “User reviews”, “Book with <doctor>”, “Rated 5 out of 5”, “Previous”/“Next” |

The dev server had to be restarted for the regenerated Prisma client (`prisma.testimonial`
was undefined in the running process and the page fell back to client rendering); it is
running again on port 3000 with `PORT=3000`, because the wrapper otherwise passes `PORT=0`
and Next picks a random port.

Not verified: the slider was not dragged or clicked in a browser (only its markup was
fetched), so the RTL arrow direction and the disabled states are untested in practice.

## Step 26 — Review slider: dots below, drag and autoplay

Step 25's arrow buttons in the header were replaced by a row of dot controls centered
**below** the track. Everything is driven by DOM measurements of the track, so it adapts to
the 1/2/3-cards-per-row layout without breakpoints in JS:

- `measure()` returns `step` (first card's width + `columnGap`) and `max`
  (`scrollWidth - clientWidth`); positions are read as `Math.abs(track.scrollLeft)` because
  RTL tracks report negative offsets. The dot count is `round(max / step) + 1`, the active
  dot `round(position / step)`, clamped, and dots are only rendered when there is more than
  one position. Everything is measured client-side (after paint + `ResizeObserver`), so the
  server HTML of the section has no dots until hydration.
- `goTo(index)` turns a dot index into pixels — `target = index * step`, clamped to `max` —
  and writes `-target` in RTL, `target` in LTR, always with `behavior: "smooth"`. (The first
  draft clamped the *index* instead of the pixel target, so every move scrolled to 1px and the
  slider looked frozen; caught in the browser and fixed.)
- **Autoplay**: `setInterval(advance, 3000)` — one card per tick, wrapping to the first
  position at the end, with no hover pause (the slider keeps moving permanently). It skips a
  tick while the user is dragging or while the tab is hidden. It runs in an effect keyed on
  `items.length` and clears on unmount.
- **Touch screens** scroll natively (`touch-pan-x` + `snap-mandatory`). **Mice/touchpads** can
  drag: `pointerdown` records the start, a move past 5px captures the pointer, disables
  `scroll-snap-type` and writes `scrollLeft` (`start + delta` in RTL, `start - delta` in
  LTR); on release the snap type is restored and the track snaps to the nearest card. A
  capture-phase `click` handler swallows the click that ends on a card so a drag never
  follows a «مراجعه به …» link. `pointerType !== "mouse"` is ignored so touch keeps its
  native momentum scrolling.

One new key («رفتن به نظر {index}») was added to `en` and `ckb` for the dot labels; the
unused «بعدی»/«قبلی» keys stay in place. The header now only holds the title and the count.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint` (slider + both dictionaries) | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `/` (fa) | 200, `snap-x … touch-pan-x` track present, no «بعدی»/«قبلی» buttons in the HTML |
| Browser (`/`, `dir=rtl`) | 6 dots centered below the track; autoplay stepped 0 → 416 → 832 … (negative offsets in RTL), dot index followed, and the last dot wrapped back to the first; clicking dot 5 jumped to 2081 |
| Browser drag (synthetic pointer, mouse) | mid-drag `scrollLeft` 300 with `snap-type: none`, released to 416 (nearest card); same in RTL with the sign flipped |

Not verified: a real touch-screen swipe, a real touchpad gesture and a real mouse drag were
not performed — the drag path was exercised with synthetic pointer events and native touch
scrolling is left entirely to the browser (`touch-pan-x`).

## Step 27 — Gesture direction in RTL

The rule is "the row follows the gesture, mirrored for RTL": in English a swipe **left**
shows the next review, in Persian a swipe **right** shows the next review and a swipe left
go back. That is exactly what native panning of an RTL track does, so the browser keeps the
touch gesture (with its momentum and snapping) and only the mouse/pen path, which the
browser does not provide, is reproduced in JS:

- `onPointerDown` returns early for `pointerType === "touch"`; there is no `touch-action`
  override (computed `auto`), so touch scrolls, flicks and snaps natively.
- Mouse/pen drags set `track.scrollLeft = startScroll - dx` **in both languages** — in RTL the
  offset is negative, so the same subtraction moves the row the mirrored way and the row
  still follows the cursor. `scroll-snap` is switched off while dragging and restored on
  release.
- `endDrag` keeps the nearest card when the drag changed it; otherwise a travel over
  `min(12% of a card, 70px)` counts as one card step, in the direction of the drag
  (`rtl ? dx > 0 : dx < 0` = forward), so a light flick still advances.
- **Touchpad**: a native `wheel` listener (`passive: false`, which React's `onWheel` cannot
  do) intercepts gestures where `|deltaX| > |deltaY|` and steps one card per burst (250ms
  throttle); a leftward flick (`deltaX > 0`) is forward in LTR and back in RTL.

An earlier attempt made every gesture "swipe left = next" by intercepting touch with
`touch-action: pan-y`; that fought the RTL direction the product wants and was reverted.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint components/home/TestimonialsSlider.tsx` | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| Browser, fa/RTL, mouse drag | from card 2: drag **right** → card 3, drag **left** → card 1 |
| Browser, en/LTR, mouse drag | from card 2: drag **left** → card 3, drag **right** → card 1 |
| Browser | computed `touch-action: auto`, so touch is native again; autoplay, dots and snapping unchanged |

Not verified: a physical touch screen or trackpad. Touch is back on the browser's native
panning, so this path can only be confirmed on real hardware.

## Step 28 — Comments with a star rating on every public page

**Data.** New `comment` table (migration `20261207120000_add_comments`): `body`, `rating`
(1–5), `authorName`, optional `authorId` → `user` (`SetNull`), and three nullable target
columns `blogId` / `doctorId` / `facilityId`, each `onDelete: Cascade`, with an index on
`(target, createdAt)` for all three. Exactly one target column is set. `lib/comments.ts`
exposes `getComments(target, limit = 50)` and `getCommentSummary(target)` (average + count,
both reading only `published: true`).

**Action.** `lib/comment-actions.ts` → `addComment(prev, formData)`: Zod `commentSchema`
(name 2–50, body 3–1000, rating coerced 1–5), exactly one target id, a `count` check that the
target exists, then `create`. A signed-in visitor's account name wins over the typed one and
`authorId` is stored, so an admin can trace the row; guests stay anonymous apart from the
name they type. `revalidatePath(path)` re-renders the page the comment was left on.

**UI.** `components/comments/CommentSection.tsx` (server) renders the heading, the average
rating (`Intl.NumberFormat` with the locale's digits), the form card and the newest comments
with name, localized date and stars; with no rows it shows a «اولین نظر را شما بنویسید»
empty state. `components/comments/CommentForm.tsx` (client) uses `useActionState` and the
existing `Field`/`Input`/`Textarea` primitives; the rating is a real `role="radiogroup"` of
five star buttons with roving tabindex and arrow/space key handling, mirrored into a hidden
`rating` input. `components/comments/StarRating.tsx` is the read-only display.

**Pages.** Wired into `/blog/[slug]`, `/find/[category]/[slug]` and the new public doctor
profile `/doctors/[id]` (specialty, category link, licence, bio, the centres the doctor works
at with links, a booking button and the comment block). `DoctorCard` now links the doctor's
name to that profile. 25 keys were added to `en` and `ckb`.

The seed writes 7 demo comments (3 articles, 3 facilities, 1 doctor) but only when the table
is empty, so a re-run never touches comments real visitors left.

| Check | Result |
| --- | --- |
| `prisma migrate deploy` + `generate` | `comment` table created; client regenerated (dev server restarted) |
| `node --env-file=.env --import tsx prisma/seed.ts` | "… 7 comments …" |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint app components lib prisma` | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `/blog/balanced-plate`, `/find/hospitals/imam-khomeini-hospital`, `/doctors/<id>` | 200 with «نظرات و امتیازها» and the seeded comment |
| Browser, doctor page | typed a name, picked 4 stars, wrote the text, submitted → «نظر شما ثبت شد…», the new comment appeared at the top and the counter went 1 → 2 |

The test comment was deleted from the database afterwards, so the seeded rows are unchanged.
Not verified: submitting while signed in (the account-name override) and the mobile layout
of the form.

## Step 29 — Account menu in RTL

The dashboard account menu rendered left-to-right with the star/profile/settings icons stacked
above their labels in Persian and Kurdish. Two causes:

- Radix `DropdownMenu.Root` defaults to `dir="ltr"` for its portalled content, so the menu
  kept LTR alignment under `<html dir="rtl">`. `DashboardHeader` now passes `dir={dir}` from
  `useI18n()` (and `LanguageSwitcher` does the same, since it sits in the same header). Radix
  then also mirrors `align="end"`, so the menu opens from the trigger's start side.
- `DropdownMenuItem` had no `display: flex`, so an icon and its label stacked. The shared item
  class now includes `flex`, and the account items use `gap-2` with plain icons instead of
  `me-2` margins.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint` (header, dropdown-menu, language switcher) | exit 0 |
| Browser, fa (`/admin/dashboard`, signed in) | menu `dir="rtl"`, items 32px tall (one line), icon right of the label, menu's left edge follows the avatar |
| Browser, en | menu `dir="ltr"`, icon left of the label, menu's right edge follows the avatar |

The trigger also showed only the initials of the signed-in user («مش»). It now renders the account's
full name (`session.user.name`, falling back to «کاربر») next to a chevron inside a ghost
button capped at `16rem` with `truncate`; the unused avatar/initials code was removed and an
`حساب کاربری` aria-label plus one key in `en`/`ckb` were added.

| Browser, fa trigger | shows `Admin` (the account's name) instead of initials; menu still opens under it, `dir="rtl"` |

The header row also used `container mx-auto px-4`, so on wide screens the whole bar was
inset by the container's auto margins (about 90px at 1600px) while the page content below
started at `p-6`. It is now `flex h-16 w-full items-center justify-between px-4 sm:px-6`, so
the title and the account cluster sit 24px from the edges and line up with the content.

| Browser, fa 1600px | header wrapper spans 0…viewport, account button at x=24, title ends 24px from the right edge |

Not verified on a real touch device; only desktop Chromium with a signed-in admin session.

## Step 30 — First-visit language modal

A guest with no language cookie now gets a modal on load asking for the language. No new
table: the choice reuses the `locale` cookie.

**`components/i18n/LanguageWelcome.tsx`** (client, mounted once in `app/layout.tsx` inside
`I18nProvider`):

- Runs after `authClient.useSession()` resolves and only opens when there is **no session**
  and neither the `locale` nor the `locale-welcome` cookie is present, so a signed-in user —
  or anyone who answered before — never sees it. A 400ms timeout lets the page paint first.
- `Dialog` from `components/ui/dialog.tsx` with `dir` from `useI18n()` (so the panel follows
the current direction), a globe badge, «انتخاب زبان» + «زبان مورد نظر خود را برای ادامه انتخاب
  کنید.» and one full-width button per locale, each with `lang`/`dir` of its own language and
  the native name (فارسی / کوردی / English). The active one is filled and carries a check.
- Choosing a language calls the existing `setLocale` (writes the `locale` cookie and refreshes
  the server components), then closes. Closing without choosing (`X`, overlay, Escape, or a
  click on the language already active) writes `locale-welcome=1` for a year, so the modal is
  shown at most once.

Two keys (`انتخاب زبان`, `زبان مورد نظر خود را برای ادامه انتخاب کنید.`) were added to `en`
and `ckb`.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint` (component, layout, dictionaries) | exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| Browser, fresh incognito (guest, no cookies) | modal opens over `/` with فارسی / کوردی / English |
| Browser, click English | `locale=en` + `locale-welcome=1` cookies, `<html dir="ltr" lang="en">`, heading “Online Appointment System”, modal gone; reload → no modal |
| Browser, dismiss with `بستن` | only `locale-welcome=1` set, page stays Persian, reload → no modal |
| Browser, signed-in admin with the `locale` cookie deleted | no modal |

Not verified: the modal on a phone screen, and the Kurdish option (same code path as English).

## Step 31 — Home specialty row («به دنبال چه تخصصی هستید؟»)

The section is entirely database-driven: the tiles are `category` rows, so nothing is
hardcoded and the admin panel decides what appears.

**Schema** — `category` gained three columns (migration `20261208120000_add_category_tiles`):

| Column | Type | Meaning |
| --- | --- | --- |
| `tint` | `String?` | key in `lib/specialty-tints.ts` (rose, emerald, sky, …) |
| `position` | `Int @default(0)` | order in the row; lower comes first |
| `showOnHome` | `Boolean @default(true)` | whether the section shows the tile |

**Public** — `components/home/SpecialtyGrid.tsx`, rendered in `app/page.tsx` right below the
hero. Heading + green «مشاهده لیست تخصص‌ها» link on the other side, then a row of tiles: a
56px rounded (32px radius) square tinted with the category colour, the icon from the registry
and the name under it. Grid is 3 / 4 / 5 columns on small screens and a single 10-column row
from `lg` up; `lib/specialties.ts#getHomeSpecialties()` filters `showOnHome`, orders by
`position` then name and takes ten.

**Admin** — `/admin/categories` can now edit a row, not just create or delete it:

- `components/dashboard/CategoryStyleFields.tsx` (shared by the create form and the edit
dialog) holds the icon picker (glyph grid over `SPECIALTY_ICON_KEYS`), the colour swatches
(`SPECIALTY_TINT_KEYS`), the order number and the «نمایش در صفحه اصلی» checkbox.
- `components/dashboard/CategoryEditDialog.tsx` opens it in a Radix dialog per row and submits
`updateCategory` (`lib/admin-actions.ts`), which validates through the existing
`categorySchema`, refuses duplicate names and keeps the existing slug so old links survive.
- `createCategory` now stores icon/tint/position/showOnHome too; both actions revalidate `/`,
`/find`, `/specialties`.

Seed adds a `categoryTiles` map so re-seeding restores the designed colours and order
(cardiology rose, internal emerald, surgery slate, ENT cyan, orthopedics amber, ophthalmology
sky, dermatology pink, pediatrics orange, gynecology violet, gastroenterology teal, …).

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` + seed | applied; 16 categories with tint/position |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `curl /` | section present; 10 tiles in seed order, each linking to `/specialties/<slug>` |
| Browser, `/` | heading, link and 10 tiles rendered RTL; computed grid at 1280px = 10 columns, tile 56×56, radius 16px, tinted background + matching icon colour |
| Browser, `/admin/categories` | 16 rows with «ویرایش» + «حذف»; create form renders the icon grid, swatches, order input and checkbox in the HTML |

Not verified: pressing «ذخیره تغییرات» in the edit dialog end to end — the Freebuff window was
minimised, so the page never painted and its React handlers would not fire (`visibilityState:
hidden`). The action compiles and mirrors the existing `createCategory` flow, but the save
should be clicked once in a visible window.

## Step 32 — Home magazine row («مجله سلامت آنلاین»)

Newest published articles as a magazine block under the patient reviews.

**Data** — `lib/blog.ts#getHomeBlogPosts(8)`: published posts newest-first with cover,
title, excerpt, date and category only (no author or reading time).

**UI** — `components/home/BlogShowcase.tsx` (client, rendered in `app/page.tsx`):

- Header: title in `text-primary`, «دانستنی‌ها و مراقبت‌های سلامتی» under it and the same
green «مشاهده همه مقالات» link style as the specialty row.
- Cards are `scroll-snap` items filled from the list: cover image (`aspect-[16/10]`, whole card
is the link) or, for posts without a cover, a primary-tinted block with the blog category icon;
then a two-line bold title, a three-line excerpt and the date at the bottom. Four per view from
`lg`, two from `sm`, one on phones.
- Page dots beneath, computed from the measured layout (`clientWidth` + card width → cards per
view → pages), hidden when everything fits on one page; clicking scrolls one page (negative
`scrollLeft` in RTL).
- Autoplay: one card forward every 5 seconds (`AUTOPLAY_MS`), wrapping back to the first card
after the last one, for as long as the page is open; it only pauses while the tab is hidden.

Seeded posts currently have no cover images, so the row shows the tinted placeholder until a
cover is uploaded in the blog admin screen.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `curl /` | section and 8 article links present |

Not verified in a painted browser window (the Freebuff window was minimised during this step), so
the dot paging and the hover scale were not clicked through.

## Step 33 — Curating the magazine row + 5s autoplay

**Schema** — `Blog` gained two columns (migration `20261208140000_add_blog_home_flags`):
`showOnHome Boolean @default(true)` and `homeOrder Int @default(0)`. `getHomeBlogPosts()` now
filters `published && showOnHome` and orders by `homeOrder` then newest, still capped at eight.

**Admin** — new screen `/admin/magazine` («مجله صفحه اصلی», sidebar entry under بلاگ):

- Every published article with its thumbnail, category, date, display order and a badge
  («روی صفحه اصلی» / «مخفی در صفحه اصلی»).
- `components/dashboard/MagazinePostDialog.tsx` edits one article: the cover photo, «نمایش در
صفحه اصلی» and «ترتیب نمایش», submitted to `updateMagazineSettings` in `lib/blog-actions.ts`
(admin-only, validates the image URL with `isSafeImageUrl`, revalidates `/`, `/blog` and the
admin pages).
- The photo field is the shared `ImageField`, which now accepts a `library` prop: a strip of the
latest uploaded media files, so a cover can be uploaded in place *or* picked from the library
(`blog` folder).

**Autoplay** — `components/home/BlogShowcase.tsx` moves exactly one card every 5 seconds and
wraps to the first card at the end, permanently (only paused while the tab is hidden). Dots stay
page-based and still jump a whole page.

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` + `prisma generate` | applied / generated |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `curl /` | magazine row renders the 8 newest `showOnHome` posts |
| DB round-trip | setting `showOnHome=false` on one post removed it from the row and pulled the
next post in; `homeOrder=-1` moved another to the front; both reverted afterwards |
| `fetch /admin/magazine` (admin session) | 28 published posts listed, each with «تنظیمات مجله»,
sidebar entry present, no error page |

Not verified: clicking «ذخیره تغییرات» in the magazine dialog and watching the 5-second advance —
the Freebuff window was minimised, so the page never painted and its React handlers would not fire.

## Step 34 — Home FAQ section («سوالات شما، پاسخ‌های شفاف ما»)

**Schema** — new `faq` table (migration `20261208160000_add_faqs`): `question` (unique),
`answer`, `audience` (`FaqAudience`: `PATIENT | DOCTOR | GENERAL`), `position`, `published`.

**Public** — `components/home/FaqSection.tsx` (client), rendered in `app/page.tsx` before the
features cards: centred «سوالات متداول» pill and heading, then one tab per audience that has
questions (بیماران / پزشکان / عمومی) with an underlined active tab, then a single-open accordion
(plus icon rotates to a cross, open row gets the muted background and the answer). Data comes
from `lib/faqs.ts#getPublishedFaqs()`.

Opening and closing is animated: the answer sits in a `grid` whose row goes `0fr → 1fr` with an
opacity fade (300ms, `overflow-hidden` wrapper, `motion-reduce` disables it), so no height is
measured in JavaScript and the content stays in the HTML for search engines. The plus icon
transitions its rotation, border, background and colour, and closed rows get a hover tint.

Switching audience tabs remounts the list (`key={active.audience}`) so it replays `animate-faq-in`
(`--animate-faq-in: faq-in 0.3s var(--ease-soft)`, a 6px rise + fade added to `app/globals.css`),
opens the first question of the new tab, and the tab buttons and accordion headers are
`cursor-pointer` with `motion-reduce` fallbacks.

**Admin** — `/admin/faqs` («سوالات متداول», sidebar entry): create form (question, answer,
audience, order, published) plus the existing-questions list with «ویرایش» (dialog,
`components/dashboard/FaqForms.tsx`) and «حذف». Server actions live in `lib/faq-actions.ts`
(admin-only, zod validation, duplicate-question refusal, `revalidatePath("/")`).

Seed adds 11 questions (8 patients, 2 doctors, 1 general), upserted by question text.

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` + seed | applied; 11 FAQs seeded |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `curl /` | badge, heading, the three tabs and the patient questions present |
| `fetch /admin/faqs` (admin session) | create form fields present, 11 rows with «ویرایش» + «حذف», sidebar entry |

Not verified: switching tabs, opening another question and saving a new question — the Freebuff
window was minimised (no paint, React handlers inactive). The tab/accordion state and the actions
are the same patterns already used elsewhere.

## Step 35 — About page: zigzag content from the database

**Navbar** — the nav item is now «درباره ما» (key already existed in `en`/`ckb`); both the
desktop and mobile bars read the same `navItems` array in `components/navbar/Navbar.tsx`.

**Schema** — migration `20261208180000_add_about_page`:

- `about_page` — singleton (`id: "about"`) with `title` and `subtitle` (the hero).
- `about_section` — `eyebrow?`, `heading`, `body`, `image?`, `position`, `published`,
  indexed on `(published, position)`.

**Public** — `app/about/page.tsx` reads `lib/about.ts#getAboutPage()` and renders the hero, then
`components/about/AboutSectionBand.tsx` per `published` section in `position` order. Bands use a
**Z layout**: index 0 puts the text on the start side and the photo on the end side, index 1 flips
them with `lg:order-*`, and so on, so the eye moves text → photo → photo → text down the page.
A section without a photo shows the brand gradient + pulse icon; texts keep their line breaks
(`whitespace-pre-line`). The page closes with a CTA card linking to `/find`.

**Admin** — `/admin/about` («درباره ما» in the sidebar, `Info` icon): a header card for the page
title/subtitle (`updateAboutPage`) and, below, a create form plus the band list with «ویرایش»
(dialog, `components/dashboard/AboutForms.tsx` — eyebrow, heading, body, `ImageField` with the
media library picker, order, published) and «حذف». Actions live in `lib/about-actions.ts`
(`requireAdmin`, zod, `revalidatePath("/about")` + `"/admin/about"`).

Seed adds the hero plus 4 bands (system, why us, doctors, privacy), matched by heading so a
re-run never duplicates.

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` + seed | applied; «4 about sections» seeded |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed (idiom dictionaries key-parallel) |
| `curl /about` | 200; all four band headings, the CTA and the footer present |
| `curl /` | navbar label is «درباره ما» in both bars |
| `fetch /admin/about` (admin session) | 200; title/subtitle form, create form, the 4 bands listed, sidebar entry |

Not verified: saving a band or uploading its photo through the dialog — the Freebuff window was
minimised, so React click handlers were inactive. The form is the same `useActionState` pattern as
the FAQ/category dialogs, and the actions themselves were not executed.

## Step 36 — Booking wizard: date strip, real slots, 3 steps

`/patient/book` used to be one form with a `datetime-local` input. It is now the three-step flow:
«انتخاب زمان» → «اطلاعات کاربر» → «بررسی و تایید».

**Slot model** — `lib/booking-slots.ts` (pure, shared by client and server): 20-minute visits in
three windows (صبح ۰۹:۰۰–۱۲:۲۰, بعدازظهر ۱۴:۰۰–۱۸:۴۰, شب ۱۹:۰۰–۲۱:۲۰), helpers for local
`YYYY-MM-DD` keys, Saturday-first weeks (`startOfWeek`), `slotsOfDay`, `isSlotPast`, and
`BOOKING_HORIZON_DAYS = 56` (eight weeks, the furthest week the strip opens).

**Availability** — `lib/booking-actions.ts#loadDoctorAvailability({doctorId, from, to})` returns
the ISO instants of `PENDING`/`CONFIRMED` appointments in the range (refuses ranges over 63
days). The page passes the first week's bookings with the HTML, so changing week or doctor is
the only round trip; `components/patient/BookingWizard.tsx` keeps a request counter so a slow
response cannot overwrite a newer week.

**UI** — a step bar, `lg:grid-cols-[1fr_20rem]`: the calendar card (week arrows, seven day tiles
with «{count} نوبت خالی» / «بدون نوبت», then the slot grid grouped by window) and a sticky doctor
card (doctor `<select>`, the chosen day/time, «ادامه» / «ثبت نهایی نوبت»). Past days, past slots
and taken slots disappear; the week opens on its first day that still has a free slot. Step two
collects full name (prefilled from the account) and a mobile number (Persian digits are
normalised), plus the optional complaint; step three reviews everything and submits.

**Schema** — migration `20261208200000_add_appointment_contact` adds `patientName` and
`patientPhone` to `Appointment`, because the wizard's contact step must actually reach the
doctor. `bookingSchema` requires both (`/^09\d{9}$/` after digit normalisation) and the doctor and
admin appointment lists print the phone.

**Helpers** — `lib/digits.ts` (`toLatinDigits`, `toPersianDigits`) and `lib/date-format.ts`
(cached `Intl` formatters for weekday, day, month+year, `HH:mm`, week ranges and locale numbers,
so Persian keeps the Jalali calendar and ۱۲۳۴ digits). New Persian strings got `en`/`ckb`
translations; `SLOT_WINDOWS` labels are Persian keys, so they translate too.

**Timezone gotcha (fixed during this step)** — formatting an *instant* on the server and the
client prints different days (the server formats in UTC, the browser in the visitor's zone), which
showed up as a React hydration error. Labels are therefore built from a civil day key
(`"2026-12-05"` read as UTC midnight) and slot times from the slot's own hour/minute numbers;
only `scheduledAt` is an instant. `initialWeekKey` travels as a day key for the same reason.

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` + `npx prisma generate` | applied, client regenerated |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| Console after the day-key fix (fresh load and client navigation) | no hydration error, no thrown error |
| Booking end to end (patient session, 1280px) | slot ۱۴:۲۰ → «ادامه» → name + `09123456789` → review → submit; success card «درخواست نوبت با Doctor ثبت شد…» |
| Row in Postgres | `scheduledAt 2026-12-08T10:50:00Z`, `patientName`, `patientPhone`, status `PENDING` |
| Reload `/patient/book` | ۱۴:۲۰ gone, the day badge dropped ۲۱ → ۲۰ نوبت خالی |
| «هفته بعد» / doctor select | next week and another doctor both refetched availability (morning window appears) |

The two test appointments (and the demo patient `patient@gmail.com` / `patient123`) were created
during verification; the appointments were deleted afterwards, the patient account was kept so the
flow can be tried again.

Not verified: mobile widths — the window's viewport was 1280px; a 319px viewport squeezed the
grid until the tab was resized.

## Step 37 — Typography and colour refresh

The UI was the shadcn default: plain blue `--primary` on grey slate, 1rem body type with no
heading rules. The palette and the type scale now live in `app/globals.css` and every component
picks them up through the existing tokens.

**Palette** — teal medical brand: `--primary` `174 76% 28%` (light) / `172 64% 44%` (dark), plus two
new tokens `--primary-strong` (button gradient end, link hover) and `--brand-2` (cyan accent for the
hero gradient and the corner glow), and `--primary-soft`. Neutrals carry the brand hue (chroma
12–22%) so borders and muted text look tinted, not flat grey. Dark mode is a deep teal-black
(`200 32% 6.5%`) with brighter teal text, so the brand reads in both themes. `@theme inline` maps
the new tokens to `primary-strong` / `brand-2` / `primary-soft` utilities.

**Typography** — the base layer now sets headings to weight 800, `line-height 1.35`,
`letter-spacing -0.01em` and `text-wrap: balance`; `h1`/`h2` grow with `clamp()`; body copy is
`line-height 1.8` (Persian needs the room) with `text-wrap: pretty`; `b/strong` are 700; inputs and
buttons inherit the font; `::selection` uses a primary tint. Utility classes still win over these
defaults, so component sizes stay intact. Two helpers: `.text-gradient` (hero line; falls back to
`currentColor` when `background-clip: text` is unsupported) and `.tnum` (tabular figures for times).

**Components** — `Button` default is a `primary → primary-strong` vertical gradient with an inset
highlight ring, `rounded-lg` and a soft shadow; `outline` gets a card background and a primary-tinted
hover border; `Card` is `rounded-xl` with a two-layer shadow; `CardTitle` is bold and steps down to
`text-xl` on phones. The home hero uses `.text-gradient` and wraps its buttons on narrow screens;
the «مشاهده همه» links in the specialty and magazine rows moved from hardcoded `emerald-600` to
`text-primary`.

The radius scale is overridden in `@theme inline` (`--radius-sm..2xl`), so every `rounded-md/lg/xl`
in the app got rounder from one place.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| Served CSS (`/_next/static/chunks/…css`) | `--primary: 174 76% 28%` (light) and `172 64% 44%` (dark) present |
| Home page at 1280px, light theme (screenshot) | teal gradient hero, teal brand buttons, `rounded-xl` cards, 1.8 body leading |
| Dark theme, computed styles | body `rgb(11, 18, 22)`, hero span `linear-gradient(115deg, …)`, button gradient applied |

The dev server served a stale stylesheet after a machine disconnect; restarting it (`kill <pid>`,
then `setsid env PORT=3000 pnpm dev > /tmp/doctor-salam-dev.log 2>&1 &`) rebuilt the CSS. If a token
change does not show up, check the served CSS before blaming the token.

`components/ui/__tests__/button.test.tsx` asserted `bg-primary` on the default variant. The
gradient variant replaces that class (tailwind-merge keeps one of the two), so the test now asserts
`bg-gradient-to-b` + `to-primary-strong` — same intent, still failing if the variant loses its colour.

Not verified: dashboards, the booking wizard and mobile widths after the change — only the home page
was viewed (1280px, light theme; dark checked through computed styles).

## Step 38 — User-experience pass: skip links, back to top, loading and step feedback

The app already had status pages (404/error/forbidden), `role="status"` messages, empty states
and `disabled` submit buttons, so this step filled the gaps around navigation and waiting.

**Skip link** — `components/ui/skip-link.tsx` is the first element in `<body>`: `sr-only` until it
has focus, then a fixed primary pill at the reading start. The root layout renders it with the
default target `#main-content` (on `<main>`), the dashboard layout with
`targetId="dashboard-content"`. Two ids, not one: both `<main>` elements exist on a dashboard page
(root layout wraps the dashboard), and a duplicate id would make the anchor jump to the wrong one.

**Back to top** — `components/ui/back-to-top.tsx`, mounted after `<main>` in the root layout. It
listens to `scroll` (passive), appears past 600px, and when hidden it also leaves the tab order and
the accessibility tree (`tabIndex={-1}`, `aria-hidden`). The scroll is `smooth`, or instant when the
visitor asked for reduced motion.

**Dashboard skeleton** — `app/(dashboard)/loading.tsx` sketches the title, stat cards and table
inside the existing header/sidebar, with an `sr-only` `role="status"` «در حال بارگذاری…».

**Booking wizard** — the «ادامه» button sat at the bottom of a long card, so on a phone the next
step opened above the fold. An effect on `step` scrolls the wizard back into view (instant under
reduced motion), a `sr-only` `aria-live="polite"` line announces «مرحله {current} از {total}:
{title}», the step bar marks the current `<li>` with `aria-current="step"`, and while no slot is
picked a hint under the disabled button says «برای ادامه، یک ساعت را انتخاب کنید.».

**Smaller touches** — `html { scroll-padding-top: 5.5rem }` so anchor and focus jumps do not land
under the sticky navbar, and a subtle `-webkit-tap-highlight-color` tint on mobile taps. Four new
Persian strings got `en`/`ckb` entries (dictionaries stay key-parallel).

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint app components lib prisma` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| First Tab on `/` and `/login` | focus lands on the «رفتن به محتوای اصلی» link, `#main-content` exists |
| Focus styles | `.focus\:not-sr-only:focus` and `.focus\:bg-primary:focus` present in the served CSS (the window had no focus, so the pill itself was not seen) |
| `/` scrolled to 1200px | button appears (`opacity 1`, `aria-hidden=false`, teal `rgb(17,126,115)`); clicking it returns `scrollY` to 0 and the button hides again (`opacity 0`, `tabIndex -1`) |
| `/patient/book` (demo patient) | step bar `aria-current` on 1, live region «مرحله ۱ از ۳: انتخاب زمان», hint text shown while no slot is picked |
| Pick ۱۹:۴۰ → «ادامه» | live region becomes «مرحله ۲ از ۳: اطلاعات کاربر» and the page scrolls from 511 back to 77 (wizard top) |
| Duplicate ids on a dashboard page | none; hash links are `#main-content` and `#dashboard-content` |

Not verified: the dashboard skeleton was not seen on screen (no slow request to trigger it), and the
skip-link pill was not viewed while focused — the preview window had no keyboard focus, so `:focus`
never matched. Press Tab once on the site to see it.

## Step 39 — Responsiveness sweep, phone dashboard drawer

Every page was measured at 320 / 360 / 390 / 414 / 768 / 1280 px and four faults were found and
fixed. The measuring loop runs inside an iframe on the dev site (`iframe.contentDocument`,
same origin), so one script visits 84 page/width pairs without a reload per page; it compares
`documentElement.scrollWidth` with `clientWidth` and lists any element wider than the viewport.

**Faults found**

1. `/login` overflowed 15px at every width: `app/(auth)/login/page.tsx` used `w-screen`, and
   `100vw` includes the scrollbar. Now `min-h-screen w-full`. `LoginForm` also had
   `h-screen overflow-hidden`, which clipped the form on short screens; now `min-h-screen
   overflow-x-hidden`.
2. The dashboard sidebar was a fixed `w-64` column on phones, leaving about 90px for the page.
   `components/dashboard/DashboardChrome.tsx` now owns the menu state, `Sidebar` renders a
   desktop column from `lg` up plus an off-canvas drawer below that (backdrop, close button,
   Escape, closes on a menu link), and `DashboardHeader` has a `lg:hidden` menu button.
3. `SmallNavbar` rendered a 4rem spacer under the toolbar — at the *top* of every phone page,
   which pushed content down and still left the footer behind the fixed bottom bar. The spacer
   is gone; the footer carries `pb-16 md:pb-0` instead.
4. The home hero used `pt-20`, which looked empty on a phone once the stray spacer was gone;
   it is now `pt-12 sm:pt-24`.

**Smaller changes** — dashboard `<main>` got `min-w-0` (a flex child must be allowed to shrink or
wide tables force the page wider) and `p-4 sm:p-6`; the header hides its title and the account
name below `sm` (icons only); the sidebar link that matches the current route carries
`aria-current="page"`.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint app components lib` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| Sweep: 14 public + patient pages × 320/360/390/414/768/1280 (84 runs) | no horizontal overflow, no element wider than the viewport |
| `/login` at 390 after the fix | `scrollWidth 390 = clientWidth 390`, overflow 0 |
| `/patient/book` at 360/414/768/1024 | sidebar hidden, menu button visible, `<main>` takes the full width |
| `/patient/book` at 1280 | sidebar 256px, content 1009px = viewport − sidebar − scrollbar |
| Drawer (tap «منو» at 390) | opens as a 288px dialog on the start edge with 4 links; Escape closes it (`aria-hidden="true"`, `pointer-events: none`) |
| Admin at 390 (screenshots) | «مدیریت دسته‌بندی‌ها» and «مدیریت رسانه»: forms, icon grid and colour swatches wrap, no overflow |
| Footer at the bottom of `/` at 390 | last footer content ends at 781px, the fixed bar starts at 780px — nothing hidden |

Not verified: doctor dashboard pages (no doctor account was signed in) and admin pages other than
the three listed at phone width; nothing was tried on a real phone or iOS Safari.

## Step 40 — SEO and Core Web Vitals

Measured with Lighthouse 12 (mobile preset, simulated slow 4G + 4× CPU) against a production
build (`pnpm build` + `pnpm start`), four pages: `/`, `/blog/<slug>`, `/doctors/<id>`,
`/specialties/<slug>`, plus `/find` and `/about` in earlier runs.

**What was wrong**

1. No `robots.txt`, no sitemap, no manifest, no JSON-LD, no canonical URLs, no `noindex` on the
dashboards or the auth pages. The root layout announced `robots: index, follow` for every route.
2. `robots.txt` (first version) listed `Disallow: /doctor` — robots rules are prefixes, so that also
blocked the public `/doctors/<id>` pages. Lighthouse reported `is-crawlable` failure on every
profile page. Fixed with trailing slashes (`/doctor/`, `/patient/`, `/admin/`).
3. Next streams metadata into `<body>` for dynamic pages. The `<meta name="description">` of a
blog post sat at offset 95,306 — after `<body>` — so Lighthouse (and clients outside Next's
bot list) never saw it. `htmlLimitedBots: /.*/` in `next.config.ts` forces blocking metadata, and
`meta-description` now passes.
4. The home page's LCP element had `animate-fade-up` (`opacity: 0` at the start) and `app/template.tsx`
wrapped every page in `.page-enter`, which faded from `opacity: 0` too. Both hide the content from
the LCP clock; the hero animation was removed and `page-in` now animates only `transform`.
5. `public/logo.png` is 536×353 but was rendered at 100×100 (squeezed) and sat in the LCP path.
It keeps its ratio now (`width/height` + `className="h-10 w-auto"`), is `priority`, and the footer
calls `<Logo />` without size props.
6. `Vazirmatn` was loaded as nine static weights; it is a variable font, so one file is enough.
The preconnect links to `fonts.googleapis.com` were removed (next/font self-hosts).
7. The first-visit language dialog pulled Radix Dialog + a session check into every page's first
bundle. `components/i18n/LanguageWelcomeLazy.tsx` loads it with `next/dynamic` / `ssr: false`.
8. Blog cover images were rendered with `unoptimized`, shipping the original file. They go through
the image optimizer now (`priority`, alt = article title), and `next.config.ts` allows the Vercel
Blob host that the media library uploads to.
9. `background-attachment: fixed` (three full-page gradients) repainted on every scroll frame;
below 768px the page keeps one glow plus the dot grid and scrolls normally. `Card` lost a
`backdrop-blur-[1px]` that cost compositing on every card.
10. Missing `BETTER_AUTH_SECRET` made `/api/auth/get-session` return 500 in production (better-auth
throws outside development), which failed the best-practices audit and every session check.
`.env` now has `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, and `.env.example`
documents them. **Sessions signed with the old default secret are invalid: sign in again.**

**What was added**

- `lib/seo.ts` — `pageMetadata({ title, description, path, locale, type, publishedTime, noIndex })`
returns title, description, canonical, robots, OpenGraph and the Twitter card, so every page has
one canonical URL and a correct `og:url`. No `hreflang`: the language lives in a cookie, so all
three languages share one address.
- `app/robots.ts`, `app/sitemap.ts` (per-request, reads every specialty, blog category, published
article, doctor and facility — 156 URLs in the demo data), `app/manifest.ts`.
- `components/seo/json-ld.tsx` and the data: WebSite + MedicalOrganization in the root layout,
FAQPage on the home page, Article per post, Physician per doctor, MedicalClinic per facility.
- `app/(dashboard)/layout.tsx` exports `robots: noindex, nofollow`; `/login` and `/register` set
noIndex through the helper; missing rows return noindex instead of a thin page.
- `viewport` export with `themeColor` for light/dark browser chrome.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint app components lib` | exit 0 / exit 0 |
| `npx vitest run` | 7 files, 36 tests passed |
| `pnpm build` | compiled; `/robots.txt`, `/manifest.webmanifest`, `/icon.png` static, `/sitemap.xml` dynamic |
| `curl /robots.txt` | rules present, `Sitemap:` line, `/doctors/` no longer blocked |
| `curl /sitemap.xml` | 156 `<loc>` entries |
| canonical + og:url + twitter card | one canonical per page (`/`, `/blog/<slug>`, `/doctors/<id>`) |
| JSON-LD in HTML | WebSite/MedicalOrganization (all pages), FAQPage (home), Article (post), Physician (doctor) |
| `/login` meta robots | `noindex, nofollow` |
| metadata position | `name="description"` now inside `<head>` (before `<body>`) on every page |
| Lighthouse (mobile) SEO / a11y / best-practices | 100 / 100 / 100 on all four pages |
| Lighthouse (mobile) performance | `/` 67, `/blog/<slug>` 73, `/doctors/<id>` 72, `/specialties/<slug>` 75, `/find` 74, `/about` 88 |
| Core Web Vitals, same runs | CLS 0 on every page; TBT 610/400/420/370/380/180 ms; observed LCP 0.9 s |
| Simulated LCP | 3.5–4.9 s on the mobile profile (Lantern estimate, not an observed paint) |

The score gap is JavaScript: `/about` (88) has no client slider, autoplay carousel or accordion,
while `/` loads 254 KB of gzipped JS and spends ~1.9 s in script evaluation on the simulated CPU.
Field Core Web Vitals are collected from real users on a deployed site; they cannot be measured
from localhost, and a perfect 100 lab score would need a smaller client bundle (fewer client
components above the fold) and a CDN in front of the app.

## Step 41 — database backup and move to a hosted Postgres

`scripts/db-to-hosted.sh <direct-url>` copies the local Docker database into a hosted Postgres
(Prisma Postgres first). It dumps `public` with a `postgres:17` container, refuses a target that
already has tables, restores with `--no-owner --no-acl`, then compares `user`, `DoctorProfile`,
`Blog` and `category` counts against the source and fails when they differ.

Verified by restoring into a scratch local database (`doctor_salam_migrate_test`, dropped after):
70 / 65 / 28 / 16 rows in both, `_prisma_migrations` = 18 on both. `pg_restore` exits 1 because
`schema "public" already exists` and, when the target is an older server, `SET transaction_timeout`
is unknown — both are harmless, which is why the script checks rows instead of trusting the exit
code.

Notes:

- Prisma Postgres gives two strings: `pooled.db.prisma.io` for the app (`DATABASE_URL`) and
  `db.prisma.io` for `pg_restore`/`psql`/migrations. The script rejects the pooled host and strips
  Prisma's `?schema=public`, which libpq refuses.
- The project loads `DATABASE_URL` through `PrismaPg` (`prisma/prisma.ts`), so a plain pooled
  `postgres://` string works and no code changes are needed.
- Dumps live in `backups/` (now gitignored) and contain password hashes and sessions.
- A backup as of 2026-12-09: `backups/doctor_salam_20261209-212517.dump`, 98 KB.

## Step 42 — the Prisma Postgres console block, and a database check

The Prisma Console's *Connect with node-postgres* tab gives four variables
(`PRISMA_POSTGRES_DATABASE_URL`, `…_POOLED`, `PRISMA_POSTGRES_POSTGRES_URL`,
`PRISMA_POSTGRES_PRISMA_DATABASE_URL`). Until now the project only read `DATABASE_URL`, so the
block did nothing without manual copying.

- `lib/database-url.ts` resolves the string for the whole project. It reads `.env.local` first,
then `.env`, then `process.env`; inside the winning file a same-name value wins and pooled hosts
(`pooled.db.prisma.io`) are separated from direct ones. `prisma+postgres://` values are skipped
on purpose: `@prisma/adapter-pg` needs TCP. `databaseUrl()` (app) prefers the pooled string;
`directDatabaseUrl()` (pg_dump, pg_restore, Prisma CLI, Studio) prefers the direct one.
- `prisma/prisma.ts` and `prisma.config.ts` use the resolver. The config keeps the localhost
fallback so `prisma generate` still works on a fresh clone with no env file.
- `scripts/db-check.ts` (`pnpm db:check [--direct]`) prints the masked host, `version()`, the
migration count and last migration, a row count for all 14 tables, and four content checks
(admin role, one doctor, one article slug, one specialty slug). It fails on a missing admin, a
missing core row or an empty table.
- `scripts/db-counts.ts` counts `user`/`DoctorProfile`/`Blog`/`category` for a URL given as an
argument. `scripts/db-to-hosted.sh` now takes its target from `.env.local` when no argument is
given, and reads the source counts through that explicit URL — otherwise, once `.env.local`
holds the hosted strings, "source" and "target" would be the same database and the check would
pass for nothing.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint lib/database-url.ts scripts prisma` | exit 0 / exit 0 |
| `pnpm db:check` on the local Docker database | 70/70/81/0/65/28/28/16/158/11/1/0/0/18 rows, 18 migrations, `ok` |
| resolver with a fake console block in `.env.local` | app → pooled host, tools → `db.prisma.io`, `prisma+postgres://` ignored |
| resolver with only `.env` | unchanged: app and tools → `localhost:5432/doctor_salam` |
| `./scripts/db-to-hosted.sh` with no argument, into a scratch database | 70 65 28 16 in both, then `db-check` on the copy: `ok` (scratch database dropped) |

## Step 43 — the copy to Prisma Postgres (real instance), and the Vercel error

Vercel runtime logs showed `PrismaClientKnownRequestError: The table 'public.category' does not
exist in the current database` (also `blog_category`, `DoctorProfile`). The connection was fine;
the hosted database was empty. The console block had been pasted into `.env` (not `.env.local`,
which the docs name); the resolver accepts both, because `.env` is the first file that holds a
usable Postgres URL.

- Ran `./scripts/db-to-hosted.sh "$PRISMA_POSTGRES_POSTGRES_URL"` with the argument, because in
`.env` `directDatabaseUrl()` still prefers `DATABASE_URL` (the local string, rank 0). The script
dumped 100 KB, found the target empty, and restored it; `pg_restore` exited 1 only for
`schema "public" already exists`, and both sides gave `70 65 28 16`.
- `pnpm db:check` through the pooled string: PostgreSQL 17.2, 18 migrations (last
2026-12-08 09:17:56), 70 users / 70 accounts / 65 doctors / 28 articles / 28 facilities /
16 categories / 158 doctor-facility links / 11 FAQs / 1 appointment, admin `ADMIN`, doctor
«دکتر علی رضایی», `/blog/warm-up`, `/specialties/internal` — `ok`.
- Restarted `next dev` (it reads the string once at start) and requested `/`, `/blog/warm-up`,
`/specialties/internal`: all 200 from the hosted database. `/appointments` is 404 (no such route).

Still to do on the host: set `PRISMA_POSTGRES_DATABASE_URL_POOLED` in the Vercel project
(Settings → Environment Variables, Production) and redeploy. Vercel has no `.env` file, so the
app only sees the dashboard variables there.

## Step 50 — the site had no CSS after the root-layout split

**Symptom**

The pages looked unstyled: the logo was huge, the navbar items ran as plain inline links, and the
login form sat against the right edge with no card, width or grid. The page still answered 200.

**Cause**

The old `app/layout.tsx` held `import "./globals.css"`. Step 49 replaced that file with two root
layouts and `components/layout/root-shell.tsx`, and none of them imported the stylesheet. No file
imported it, so Tailwind never compiled into the page: `app/globals.css` defines the palette, the
type scale and every `@theme` token, and the utility classes come from its `@import "tailwindcss"`.

**Changes**

- `app/(site)/[locale]/layout.tsx` and `app/(app)/layout.tsx`: `import "@/app/globals.css";` at the
top. Both root layouts import the same file, so the public pages and the dashboards share one
stylesheet, and Next emits it once.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint app components lib` | 0 / 0 |
| `pnpm build` | succeeds; same route table, one CSS file |
| `GET /ckb/login` + its CSS chunk | 200, 125 KB of compiled Tailwind (`grid-template-columns`, `animate-faq-in`) |
| headless Chrome screenshot of `/ckb/login` at 1600×1000 | matches the designed page: navbar bar, image panel on the left, login card on the right |

## Step 49 — the language in the URL (step 5 of the performance list)

Public pages are now built once per language instead of being rendered from a cookie.

- `app/(site)/[locale]/**` holds every public page and `app/(app)/**` holds the dashboards. Next
  needs one root layout per top-level group, so there are two: `app/(site)/[locale]/layout.tsx` and
  `app/(app)/layout.tsx`. Both render `components/layout/root-shell.tsx`, so the `<html>` shell,
  fonts, providers, navbar and footer stay in one place.
- `proxy.ts` moved from `app/proxy.ts` to the repository root. Next only loads it there, and the old
  file had an empty matcher, so it never ran. It rewrites a path without a language to
  `/<language of the cookie><path>` and stores the cookie on a path that has one, so the address and
  the cookie never disagree.
- Persian keeps the short address (`/about`); English and Kurdish carry a prefix (`/en/about`,
  `/ckb/about`). Every old address still answers through the rewrite.
- `getI18n(params)` reads the language from the URL. Without a parameter (dashboards, server
  actions, the 404 page) it reads the cookie. `lib/i18n/paths.ts` builds the addresses.
- `pageMetadata` emits a canonical per language plus `hreflang` alternates. The sitemap lists 468
  URLs (156 pages in three languages) with alternates; `robots.txt` also blocks `/en/login`,
  `/ckb/login`, `/en/register` and `/ckb/register`.
- The blog pages with `/blog/page/N` and not `?page=N`; `?page=N` answers with a 307 to the new
  address, so old links keep working.
- Prerendered per language, revalidated every five minutes: `/`, `/about`, `/blog`, `/find`,
  `/specialties`, `/login`, `/register`.
- Pages with a parameter (article, doctor, facility, section, blog page) stay server-rendered. When
  built they became static-only and a new article answered 404 until the next build; fresh content
  is worth more than the cached HTML there.
- `app/(site)/[locale]/loading.tsx` was removed: with a loading boundary the response starts before
  `notFound()` runs, so a missing page answered 200. Without it the same page answers 404.
- `not-found.tsx` is a server component again, because the 404 tree is not given the route params.
  `app/(site)/[locale]/[...rest]/page.tsx` sends an unknown address to that page.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint app components lib proxy.ts` / `npx vitest run` | 0 / 0 / 36 passed |
| `pnpm build` | succeeds; 7 route trees prerendered per language, parameter routes dynamic |
| `/`, `/en`, `/ckb`, `/about`, `/en/about`, `/ckb/about`, `/blog`, `/blog/page/2`, `/find`, `/find/specialists`, `/specialties`, `/login`, `/en/login`, `/register?role=doctor` | 200 |
| `/doctors/<id>`, `/blog/<slug>`, `/blog/category/nutrition` and their `/en` and `/ckb` copies | 200 |
| `/doctors/nope`, `/find/not-a-section`, `/blog/page/abc`, `/en/nope` | 404 with the site's page and a translated title |
| `/blog?page=2`, `/en/blog?page=2` | 307 to `/blog/page/2`, `/en/blog/page/2` |
| signed out `/admin/dashboard` | 307 to `/login?reason=login-required`, which answers 200 |
| signed in `/admin/dashboard`, `/admin/faqs`, `/doctor/dashboard`, `/patient/dashboard` | 200, language follows the cookie |
| `/en` in a browser-less request | `lang="en" dir="ltr"`, `Set-Cookie: locale=en`; a later `/find` with that cookie renders English |
| warm first byte on `/`, `/en`, `/fa/find`, `/en/about`, `/fa/blog` | 5–7 ms, `x-nextjs-cache: HIT`, `Cache-Control: s-maxage=300` |
| FAQ section | still animated: `animate-faq-in`, three tabs, `grid-rows-[0fr]` |
| `eslint` for the moved files | one rule turned off for test files: `no-html-link-for-pages` no longer resolves pages after the move |

The language picker was not clicked in a browser: it now pushes the same page in the chosen
language (`/en/about` from `/about`) instead of refreshing with a cookie.

## Step 48 — FAQ without JavaScript, smaller logo, image optimizer, blog pages

Steps 4 and 6 of the performance list. Step 5 (the language in the URL, so public pages can be
prerendered) was **not** done: it needs an `app/[locale]` tree, a change to every `getI18n()`
call and every link, plus redirects and hreflang. That is its own task, not a patch.

- `components/home/FaqSection.tsx` keeps its **client** version and its animations: the tab rise
  (`animate-faq-in`), the `0fr` → `1fr` answer slide and the turning plus icon. A JavaScript-free
  version (`<details>` plus `#faq-…` links) was built and then reverted, because the animations
  are wanted. Its CSS was removed from `app/globals.css`; the `faq-in` keyframes at line 108 stay.
- `public/logo.webp` (25.8 KB) replaces the 200 KB PNG in `components/Logo.tsx`. `public/logo.png`
  stays because the structured data points at `/logo.png`.
- `unoptimized` removed from the public covers: `BlogCard`, `BlogShowcase`, `AboutSectionBand`. The
  image optimizer now resizes uploads. The admin screens keep it.
- `app/blog/page.tsx`: twelve cards per page, `?page=N`, clamped between 1 and the last page,
  `aria-current="page"` on the active number, «قبلی» / «بعدی» links with `prefetch={false}`.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint components app lib` / `npx vitest run` | exit 0 / exit 0 / 36 passed |
| `pnpm build` | succeeds |
| `/` | HTML 44.5 KB gzip, JS 275.0 KB gzip (the JS-free FAQ measured 49.2 KB and was reverted) |
| `/blog` | HTML 58.4 → 36.6 KB gzip (249 → 164.5 KB raw), JS 270.6 KB |
| `/blog?page=3` | 25 KB gzip; `?page=0`, `?page=abc` → page 1, `?page=99` → page 3 |
| `/` FAQ markup | 3 tabs, `animate-faq-in`, `grid-rows-[1fr]` and `grid-rows-[0fr]` present |
| `/logo.webp` | HTTP 200, 25,834 bytes |

The FAQ section is animated again, so the home page keeps its old size. The blog list is clearly
smaller.

## Step 47 — streaming, prefetch and one icon set

Measured before the change on a production build: home HTML 266 KB (57.7 KB gzip), 282 KB of
JavaScript (gzip) in 18 files, 104 links on `/blog`, first TTFB 1.19 s, warm TTFB 0.08 s.

- `next.config.ts`: `htmlLimitedBots` was `/.*/`, which made every visitor wait for the whole
  render. It is now a list of crawlers and social previewers (Googlebot, Bingbot, Yandex, social
  bots …), so browsers get the page streamed.
- `prefetch={false}` on the repeated cards: `BlogCard` (title and category), `BlogShowcase`,
  `SpecialtyGrid`, `DoctorCard` (name, facility, booking) and `TestimonialsSlider`. Every prefetch
  of a dynamic route is a full server render, and `/blog` alone linked 104 routes. The navbar
  keeps its prefetch.
- `react-icons` is gone from the app: `lib/specialty-icons.tsx` and the footer files now use
  `lucide-react`, which the project already ships. Icon keys in the database are unchanged, so no
  data migration. The dependency can be removed from `package.json` (`react-icons` has no import
  left); it was left in place.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint lib components next.config.ts` / `npx vitest run` | exit 0 / exit 0 / 36 passed |
| `pnpm build` | succeeds |
| `/`, `/blog`, `/find`, `/specialties`, `/about`, `/login` | HTTP 200 |
| home HTML | 57.7 → 44.5 KB gzip (266 → 240 KB raw) |
| `/blog` HTML | 76 → 58.4 KB gzip |
| home JavaScript | 282 → 276 KB gzip in 17 files |
| warm TTFB on `/` | 33–52 ms |

Not seen: a lower first TTFB. The first request on a cold server is 1.14 s both before and after,
because the layout awaits the database before the first byte can leave. The streaming change pays
off only when a render is slow, and every cached page here renders in under 100 ms.

Still open from the performance review: render the FAQ, testimonial and blog lists on the server
(83 KB of the home HTML is inline flight data for those client components), make blog covers go
through the image optimizer (`unoptimized` today), shrink `logo.png` (200 KB), paginate `/blog`,
and move the locale into the URL so public pages can be prerendered.

## Step 46 — a read cache for the public pages

A production build listed every route as dynamic (`ƒ`), because `app/layout.tsx` reads the locale
cookie and the layout also queried the footer categories on each request. The home page alone ran
eight queries per visit.

- `lib/cache.ts`: `CACHE_TAGS`, `CACHE_SECONDS` and `cached(name, tags, seconds, read)` around
  `unstable_cache`. `Cache Components` was not enabled: its rule that every cookie read sits inside
  a Suspense boundary would touch every page, and `unstable_cache` gives the same benefit here.
- Cached readers: `getPublishedFaqs`, `getSpecialties`, `getHomeSpecialties`, `getSpecialtyBySlug`,
  `getBlogCategories`, `getPublishedPosts`, `getHomeBlogPosts`, `getBlogCategoryBySlug`,
  `getPublishedPostBySlug`, `getAboutPage`, `getTestimonials`, plus the new `getFooterData`
  (root layout) and `getHomeStats` (home counters).
- Dates are converted to ISO strings inside the cached function and back to `Date` in the public
  function, because the cache stores JSON.
- `revalidateTag(tag, "max")` was added next to the existing `revalidatePath` calls in
  `lib/faq-actions.ts`, `lib/blog-actions.ts`, `lib/about-actions.ts` and `lib/admin-actions.ts`
  (`refreshAdminPages` clears `stats`, the three category actions clear `specialties`).
- `app/sitemap.ts`: `dynamic = "force-dynamic"` replaced by `revalidate = 3600`; the build now
  marks `/sitemap.xml` as static with a one-hour window.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint lib app/sitemap.ts app/layout.tsx app/page.tsx` | exit 0 / exit 0 |
| `npx vitest run` | 36 tests passed |
| `/`, `/blog`, `/blog/warm-up`, `/specialties`, `/about`, `/find` | HTTP 200 |
| article dates on `/blog` | `۱۴ آذر ۱۴۰۵` with `dateTime` filled: Dates survive the cache |
| cache probe: `update faq set answer='CACHEPROBE'` straight in Postgres, then two requests to `/` | `CACHEPROBE` never appeared, so the page read the cache and not the database (row restored with `prisma db seed`) |
| `pnpm build` | succeeds; `/sitemap.xml` static with `1h 1y` |

The pages stay dynamic; only their data is cached. Making the HTML static needs the language in
the URL (`/fa`, `/en`, `/ckb`) instead of a cookie — not done.

## Step 45 — FAQ copy in three languages

- `prisma/schema.prisma`: `Faq` gained `questionEn`, `answerEn`, `questionCkb`, `answerCkb`
  (nullable, so old rows stay readable). Migration `20261210160000_add_faq_translations`.
- `lib/faq-actions.ts`: the zod schema validates all six text fields; the two translations are
  required, like Persian, because the admin screen now asks for them.
- `components/dashboard/FaqForms.tsx`: one bordered fieldset per language («فارسی», «انگلیسی»,
  «کردی») with a question input and an answer textarea each; the English group is `dir="ltr"`.
  Audience, order and the published checkbox stay outside the groups.
- `components/home/FaqSection.tsx` picks the copy with `useI18n().locale` and falls back to
  Persian when a translation is empty. `lib/faqs.ts` selects the new columns.
- `prisma/seed.ts`: a `faqTranslations` map keyed by the Persian question adds English and
  Kurdish copy for the 11 seeded questions.
- New keys in `en.ts` / `ckb.ts`: «فارسی», «انگلیسی», «کردی».

| Check | Result |
| --- | --- |
| `npx prisma migrate deploy` on the local database | migration applied |
| `npx prisma db seed` | 11 FAQs, `withEn 11`, `withCkb 11` |
| `/` with `locale=en` / `locale=ckb` / no cookie | "How do I register…" / «چۆن دەتوانم…» / «چگونه می‌توانم…» each found |
| `/admin/faqs` as admin | HTTP 200, the create form renders `question`, `questionEn`, `questionCkb`, `answer`, `answerEn`, `answerCkb` |
| `npx tsc --noEmit`, `npx eslint`, `npx vitest run` | exit 0, exit 0, 36 tests passed |

Hosted database: it stopped answering during this step (`ECONNRESET` from `pg`, `SSL error:
unexpected eof` from psql, on both `db.prisma.io` and `pooled.db.prisma.io`; the app returned 500).
`.env.local` now points at the local Docker database again, and the hosted block in it is commented
out. The migration and the seed still have to run against hosted before Vercel shows the new copy.

Still in Persian only (the same three-column change is needed): blog posts, blog and specialty
categories, facilities, the about page and its bands, testimonials, media alt text.

## Step 44 — doctor sign-in entry, and no footer inside the dashboards

- `components/navbar/LargeNavbar.tsx`: a bordered two-part group sits right after «درباره ما»
  and shows only until a session exists (then «پنل کاربری» replaces it): «ورود پزشکان» with a
  stethoscope icon → `/login`, and «ثبت‌نام پزشکان» → `/register?role=doctor`.
  The mobile bottom bar is unchanged (four tabs, and its «ورود» cell already reaches `/login`).
- Doctor sign-up still creates the account `lib/auth.ts` allows (`defaultRole: "PATIENT"`); a full
  doctor form was not added. `app/(auth)/register/page.tsx` reads `?role=doctor` and then shows the
  «ثبت‌نام پزشکان» title and the note «حساب بسازید؛ مدیر سیستم پس از بررسی، دسترسی پزشک را فعال
  می‌کند.» so the result is not a surprise. Plain `/register` is unchanged.
- New keys in `en.ts` / `ckb.ts`: «ثبت‌نام پزشکان» and the note above.
- `components/footer/Footer.tsx`: returns `null` when the path is `/admin`, `/doctor`, `/patient`
  or `/dashboard` (or a sub-route). `Footer` is a client component, so `usePathname` needed no
  new file and no extra prop from `app/layout.tsx`.
- New key "ورود پزشکان" in `en.ts` ("Doctor sign in") and `ckb.ts` («چوونەژوورەوەی پزیشکان»).

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint` on the touched files | exit 0 / exit 0 |
| `npx vitest run tests/i18n.test.ts` | 3 passed (key parity holds) |
| `curl /`, `/blog`, `/about` | one `<footer>`, one «ورود پزشکان» and one «ثبت‌نام پزشکان» each |
| `curl /register?role=doctor` with `locale=en` | title "Doctor sign up", the admin note, then the normal form |
| `curl /register` | unchanged: "Create an account" |
| `curl /admin/dashboard` as admin, `/doctor/dashboard` as a doctor | HTTP 200, zero `<footer>`, no doctor button |

Not seen in a browser: the spacing of the new link next to «درباره ما».

## Still open (not fixed, for whoever picks this up)

- `pnpm test` cannot run: there is no `jest.config.*` and no setup file registering
  `@testing-library/jest-dom`, so the two test files are untyped and unrunnable.
- `/doctor/profile` is still a placeholder card (no editing of specialty/bio/license yet).
- Categories can be created and deleted but not renamed.
- `ckb` dates go through `Intl` with `ckb-IQ`; most runtimes fall back to Western digits and
  fallback month names.
- Content typed by users (names, specialties, category names, prescriptions) is stored once
  and not translated — deliberate, since it is user data.
- The UI keeps the Vazirmatn font in English; a Latin-first stack (Inter/Geist) would read
  better there but would be a separate design decision.
- `app/proxy.ts` is dead scaffolding.
- Google/GitHub sign-in is unconfigured by decision (no OAuth credentials); the buttons
  render on both auth pages and will fail until client IDs are set.
- Runtime pages need a real Postgres: either start the `doctor-salam-db` container
  (`docker start doctor-salam-db`) or point `DATABASE_URL` at another instance, then run
  `pnpm prisma migrate deploy` before signing in.
- `.env.example` now documents `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`,
  `NEXT_PUBLIC_APP_URL` and `BLOB_READ_WRITE_TOKEN`, but still not the optional OAuth keys.
- OpenGraph/Twitter images: no `opengraph-image` yet, so shares show the text card only.
- Metadata is blocked (not streamed) for every request (`htmlLimitedBots: /.*/`), which adds a
  little TTFB on dynamic pages; narrowing that regex to real bots would trade it back.
