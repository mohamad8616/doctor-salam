/**
 * Prints four row counts for a given database, space separated:
 *   user DoctorProfile Blog category
 *
 * Used by scripts/db-to-hosted.sh to compare the copy against the source,
 * without depending on which database the app currently points at.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const url = process.argv[2];
if (!url) {
  console.error("usage: node --import tsx scripts/db-counts.ts <postgres url>");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

try {
  const counts = await Promise.all([
    prisma.user.count(),
    prisma.doctorProfile.count(),
    prisma.blog.count(),
    prisma.category.count(),
  ]);
  process.stdout.write(counts.join(" "));
} finally {
  await prisma.$disconnect();
}
