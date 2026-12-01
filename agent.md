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

## Still open (not fixed, for whoever picks this up)

- `pnpm test` cannot run: there is no `jest.config.*` and no setup file registering
  `@testing-library/jest-dom`, so the two test files are untyped and unrunnable.
- `lib/admin-actions.ts` uses placeholder values instead of the validated form data and
  compares the role against `"admin"` instead of `"ADMIN"`.
- `app/proxy.ts` is dead scaffolding.
- Runtime pages need a real Postgres: point `DATABASE_URL` at a running instance and run
  `pnpm prisma migrate deploy` before signing in.
- `.env.example` only lists `DATABASE_URL`; `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`,
  `NEXT_PUBLIC_APP_URL` and the optional OAuth keys are documented in the README but not
  yet in the template file.
