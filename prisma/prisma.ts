import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { databaseUrl } from "../lib/database-url";

// One adapter per process. The string comes from `.env.local`, `.env` or the
// host environment; see lib/database-url.ts for the order.
const adapter = new PrismaPg({
  connectionString: databaseUrl(),
});
export const prisma = new PrismaClient({ adapter });
