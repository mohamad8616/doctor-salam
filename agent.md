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

## Still open (not fixed, for whoever picks this up)

- `pnpm test` cannot run: there is no `jest.config.*` and no setup file registering
  `@testing-library/jest-dom`, so the two test files are untyped and unrunnable.
- `lib/admin-actions.ts` uses placeholder values instead of the validated form data,
  compares the role against `"admin"` instead of `"ADMIN"`, and still throws on validation
  failure instead of returning field errors the way `lib/actions.ts` now does.
- `app/proxy.ts` is dead scaffolding.
- Google/GitHub sign-in is unconfigured by decision (no OAuth credentials); the buttons
  render on both auth pages and will fail until client IDs are set.
- Runtime pages need a real Postgres: either start the `doctor-salam-db` container
  (`docker start doctor-salam-db`) or point `DATABASE_URL` at another instance, then run
  `pnpm prisma migrate deploy` before signing in.
- `.env.example` only lists `DATABASE_URL`; `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`,
  `NEXT_PUBLIC_APP_URL` and the optional OAuth keys are documented in the README but not
  yet in the template file.
