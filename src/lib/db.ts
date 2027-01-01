import "server-only";
import { PrismaClient, type Prisma } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Single Prisma client. All queries are parameterised by Prisma; raw SQL is
 * only ever issued through tagged templates ($queryRaw``), which bind values
 * as parameters and are therefore not injectable.
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export type RlsContext =
  | { role: "service" }
  | { role: "admin"; userId: string }
  | { role: "customer"; userId: string };

/**
 * Runs `fn` in a transaction whose Postgres session variables drive the RLS
 * policies in prisma/rls.sql. Order / OrderItem / OrderEvent are invisible
 * unless accessed through this helper.
 */
export async function withRls<T>(
  ctx: RlsContext,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  const userId = "userId" in ctx ? ctx.userId : "";
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT set_config('app.role', ${ctx.role}, true), set_config('app.user_id', ${userId}, true)`;
    return fn(tx);
  });
}
