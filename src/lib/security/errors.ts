import "server-only";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

/**
 * An error whose message is safe to show to end users. Anything else that is
 * thrown is masked behind a generic message plus a reference id.
 */
export class PublicError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
    this.name = "PublicError";
  }
}

/**
 * Structured server-side logging. Stack traces stay in container logs
 * (docker logs / your log shipper) and are never serialised to the client.
 */
export function logError(err: unknown, context: Record<string, unknown> = {}): string {
  const ref = randomUUID().slice(0, 8);
  const payload = {
    level: "error",
    ref,
    time: new Date().toISOString(),
    ...context,
    error: err instanceof Error ? { name: err.name, message: err.message, stack: err.stack } : String(err),
  };
  console.error(JSON.stringify(payload));
  return ref;
}

/** Converts any thrown value into a sanitised JSON response. */
export function errorResponse(err: unknown, context: Record<string, unknown> = {}) {
  if (err instanceof PublicError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields.",
        fields: Object.fromEntries(err.issues.map((i) => [i.path.join("."), i.message])),
      },
      { status: 422 },
    );
  }
  const ref = logError(err, context);
  return NextResponse.json(
    { error: `Something went wrong on our side. Reference: ${ref}` },
    { status: 500 },
  );
}
