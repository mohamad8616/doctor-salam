import "dotenv/config";
import { defineConfig } from "prisma/config";

// `prisma generate` does not need a live database, so fall back to a local
// default instead of throwing when DATABASE_URL is missing (e.g. during
// install on a fresh clone).
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5432/doctor_salam?schema=public";

export default defineConfig({
  datasource: {
    url: databaseUrl,
  },
  migrations: {
    seed: "node --env-file=.env --import tsx prisma/seed.ts",
  },
});
