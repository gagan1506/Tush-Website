import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logError } from "@/lib/security/errors";

export const dynamic = "force-dynamic";

/** Liveness + DB readiness probe used by Docker and the deploy pipeline. */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    logError(err, { route: "GET /api/health" });
    return NextResponse.json({ status: "degraded" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
