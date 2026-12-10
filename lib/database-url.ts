import { existsSync, readFileSync } from "node:fs";
import { parse } from "dotenv";

/**
 * Resolves the Postgres connection string for the app and for the CLI tools.
 *
 * The Prisma Postgres console gives four variables. This project talks to the
 * database through `@prisma/adapter-pg`, which needs a plain `postgres://` URL,
 * so `prisma+postgres://` values are ignored.
 *
 * Precedence, same as Next.js:
 *   1. `.env.local` (first usable Postgres URL in the file wins)
 *   2. `.env`
 *   3. the process environment (hosts with no env files)
 *
 * So you can point the project at a hosted database by pasting the console
 * block into `.env.local` and leaving `.env` alone.
 */

const FILES = [".env.local", ".env"];

type Candidate = { name: string; url: string };

function isPostgresUrl(value: string): boolean {
  return /^postgres(ql)?:\/\//i.test(value);
}

function isPooled(url: string): boolean {
  try {
    return /(^|\.)pooled\./i.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** Pooled strings first (better under load); the specific names come last. */
function rank(name: string): number {
  if (name === "DATABASE_URL" || name === "DIRECT_URL") return 0;
  if (/POOLED/i.test(name)) return 2;
  return 1;
}

function readFile(file: string): Record<string, string> {
  if (!existsSync(file)) return {};
  return parse(readFileSync(file));
}

function candidates(): Candidate[] {
  const fromFiles = FILES.map(readFile).find((values) =>
    Object.values(values).some(isPostgresUrl),
  );
  const values: Record<string, string> = fromFiles ?? (process.env as Record<string, string>);

  return Object.entries(values)
    .filter(([, value]) => typeof value === "string" && isPostgresUrl(value))
    .map(([name, url]) => ({ name, url }))
    .sort((a, b) => rank(a.name) - rank(b.name));
}

/** Application traffic: the pooled string when the file has one. */
export function databaseUrl(): string {
  const list = candidates();
  return (list.find((c) => isPooled(c.url)) ?? list[0])?.url ?? "";
}

/** Tools that need session continuity: pg_dump, pg_restore, migrations, Studio. */
export function directDatabaseUrl(): string {
  const list = candidates();
  return (list.find((c) => !isPooled(c.url)) ?? list[0])?.url ?? "";
}

/** Name of the variable that the app will use, without its value. */
export function databaseUrlSource(): string {
  const list = candidates();
  return (list.find((c) => isPooled(c.url)) ?? list[0])?.name ?? "(none)";
}

/** `user@host:port/database`, safe to print. */
export function describeDatabase(url: string): string {
  try {
    const u = new URL(url);
    const user = u.username ? `${u.username.slice(0, 6)}…@` : "";
    return `${user}${u.hostname}:${u.port || 5432}${u.pathname}`;
  } catch {
    return "(unreadable connection string)";
  }
}
