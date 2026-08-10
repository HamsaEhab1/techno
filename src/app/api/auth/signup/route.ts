import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validation";
import { createSession } from "@/lib/auth";
import { errorResponse, jsonResponse } from "@/lib/api";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("البيانات المرسلة غير صحيحة.", 400);
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "البيانات المرسلة غير صحيحة.",
      400,
    );
  }

  const { fullName, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing) {
    return errorResponse("هذا البريد الإلكتروني مستخدم بالفعل.", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: { fullName, email: normalizedEmail, passwordHash },
    });

    await createSession(
      { userId: user.id, email: user.email, fullName: user.fullName },
      false,
    );

    return jsonResponse(
      { user: { id: user.id, fullName: user.fullName, email: user.email } },
      { status: 201 },
    );
  } catch {
    return errorResponse(
      "تعذر إنشاء الحساب. يرجى المحاولة مرة أخرى.",
      500,
    );
  }
}
