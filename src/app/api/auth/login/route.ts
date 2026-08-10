import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { createSession } from "@/lib/auth";
import { errorResponse, jsonResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("البيانات المرسلة غير صحيحة.", 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    if (issue?.path[0] === "email") {
      const raw = (body as { email?: unknown } | null)?.email;
      return errorResponse(
        raw == null || String(raw).trim() === ""
          ? "يرجى إدخال البريد الإلكتروني."
          : "البريد الإلكتروني غير صحيح.",
        400,
      );
    }
    return errorResponse(
      issue?.message ?? "البيانات المرسلة غير صحيحة.",
      400,
    );
  }

  const { email, password, rememberMe } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  });
  if (!user) {
    return errorResponse("البريد الإلكتروني أو كلمة المرور غير صحيحة.", 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return errorResponse("البريد الإلكتروني أو كلمة المرور غير صحيحة.", 401);
  }

  await createSession(
    { userId: user.id, email: user.email, fullName: user.fullName },
    rememberMe,
  );

  return jsonResponse({
    user: { id: user.id, fullName: user.fullName, email: user.email },
  });
}
