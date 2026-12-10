/**
 * Checks that the configured database is reachable and holds the project's data.
 *
 * Usage:
 *   pnpm db:check                 # uses the same string as the app
 *   pnpm db:check --direct        # uses the direct string (tools, no pooler)
 *
 * It prints the host, the Postgres version, the migration count, the row count
 * of every table and a few content checks (admin account, doctors, articles).
 * The password is never printed. Exit code 1 means "do not use this database".
 */
import { databaseUrl, databaseUrlSource, describeDatabase, directDatabaseUrl } from "../lib/database-url";
import { prisma } from "../prisma/prisma";

const TABLES = [
  "user",
  "account",
  "session",
  "verification",
  "DoctorProfile",
  "Blog",
  "facility",
  "category",
  "doctor_facility",
  "faq",
  "Appointment",
  "Prescription",
  "media_file",
  "_prisma_migrations",
] as const;

type Row = Record<string, string>;

function fail(message: string): never {
  console.error(`\nFAILED: ${message}`);
  process.exit(1);
}

async function main() {
  const direct = process.argv.includes("--direct");
  const url = direct ? directDatabaseUrl() : databaseUrl();
  if (!url) fail("no Postgres URL found in .env.local, .env or the environment");

  console.log(`target   ${describeDatabase(url)}`);
  console.log(`source   ${direct ? "direct string" : databaseUrlSource()}`);

  const [{ version }] = await prisma.$queryRaw<Row[]>`select version() as version`;
  console.log(`server   ${version.split(",")[0]}`);

  const migrations = await prisma.$queryRaw<Row[]>`
    select count(*)::text as total, coalesce(max(finished_at)::text, '-') as last
    from "_prisma_migrations"`;
  console.log(`schema   ${migrations[0].total} migrations, last ${migrations[0].last}`);

  console.log("\nrows");
  const counts: Record<string, number> = {};
  for (const table of TABLES) {
    const [{ n }] = await prisma.$queryRawUnsafe<Row[]>(
      `select count(*)::text as n from "${table}"`,
    );
    counts[table] = Number(n);
    console.log(`  ${table.padEnd(18)} ${n}`);
  }

  console.log("\ncontent");
  const admin = await prisma.user.findFirst({
    where: { email: "admin@gmail.com" },
    select: { role: true },
  });
  if (!admin) fail("the admin@gmail.com account is missing");
  const doctor = await prisma.doctorProfile.findFirst({ select: { user: { select: { name: true } } } });
  const blog = await prisma.blog.findFirst({ select: { slug: true } });
  const category = await prisma.category.findFirst({ select: { slug: true } });
  if (!doctor) fail("no doctor rows");
  if (!blog) fail("no blog rows");
  if (!category) fail("no category rows");
  console.log(`  admin@gmail.com as ${admin.role}`);
  console.log(`  a doctor: ${doctor.user.name}`);
  console.log(`  an article: /blog/${blog.slug}`);
  console.log(`  a specialty: /specialties/${category.slug}`);

  const empty = TABLES.filter((t) => t !== "verification" && t !== "Prescription" && t !== "media_file" && t !== "_prisma_migrations" && counts[t] === 0);
  if (empty.length) fail(`empty tables: ${empty.join(", ")}`);

  console.log("\nok: the database answers and the data is there.");
}

main()
  .catch((error) => {
    console.error(`\nFAILED: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
