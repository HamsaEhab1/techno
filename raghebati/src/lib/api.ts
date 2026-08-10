import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

export function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function jsonResponse<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function isUniqueConstraintError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export function firstIssueMessage(
  result:
    | { success: true }
    | { success: false; error: { issues: Array<{ message: string }> } },
  fallback: string,
): string {
  if (result.success) return fallback;
  return result.error.issues[0]?.message ?? fallback;
}
