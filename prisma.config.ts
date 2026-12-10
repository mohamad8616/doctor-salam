import "dotenv/config";
import { defineConfig } from "prisma/config";
import { directDatabaseUrl } from "./lib/database-url";

// `prisma generate` does not need a live database, so fall back to a local
// default instead of throwing when no URL is set (e.g. during install on a
// fresh clone). The CLI uses the direct string: migrations and Studio do not
// work well through a transaction-mode pooler.
const databaseUrl =
  directDatabaseUrl() ||
  "postgresql://postgres:postgres@localhost:5432/doctor_salam?schema=public";

export default defineConfig({
  datasource: {
    url: databaseUrl,
  },
  migrations: {
    seed: "node --env-file=.env --import tsx prisma/seed.ts",
  },
});
