import { prisma } from "@/prisma/prisma";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";

// The admin plugin authorizes with its own role map, keyed by the exact role
// strings stored in the database. Declaring ADMIN here is what lets an admin
// create users (used by "add doctor"); patients and doctors get no admin rights.
const accessControl = createAccessControl({
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
});

const roles = {
  ADMIN: accessControl.newRole({
    user: [
      "create",
      "list",
      "set-role",
      "ban",
      "impersonate",
      "delete",
      "set-password",
      "get",
      "update",
    ],
    session: ["list", "revoke", "delete"],
  }),
  DOCTOR: accessControl.newRole({ user: [], session: [] }),
  PATIENT: accessControl.newRole({ user: [], session: [] }),
};

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    nextCookies(),
    admin({
      defaultRole: "PATIENT",
      adminRoles: ["ADMIN"],
      userRoles: ["PATIENT", "DOCTOR"],
      roles,
      bannedUserMessage: "حساب شما مسدود شده است",
      activeUserMessage: "حساب شما دوباره باز شد",
    }),
  ],

  socialProviders: {
    google: {
      prompt: "select_account",
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
});
