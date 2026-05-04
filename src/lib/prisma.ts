import path from "node:path";

import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@/app/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** URL absolue style LibSQL pour éviter les erreurs de cwd avec `file:./dev.db`. */
function libsqlDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) {
    return `file:${path.join(process.cwd(), "dev.db").replace(/\\/g, "/")}`;
  }
  if (raw.startsWith("file:")) {
    const rest = raw.slice("file:".length).replace(/^\.\//, "");
    const absolute = path.isAbsolute(rest)
      ? rest
      : path.join(process.cwd(), rest);
    return `file:${absolute.replace(/\\/g, "/")}`;
  }
  return raw;
}

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaLibSql({
    url: libsqlDatabaseUrl(),
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
