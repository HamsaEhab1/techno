import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { updatePreferenceSchema } from "@/lib/validation";
import { errorResponse, isUniqueConstraintError, jsonResponse } from "@/lib/api";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSessionUser();
  if (!session) {
    return errorResponse("يرجى تسجيل الدخول أولاً.", 401);
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("البيانات المرسلة غير صحيحة.", 400);
  }

  const parsed = updatePreferenceSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "البيانات المرسلة غير صحيحة.",
      400,
    );
  }

  const { institutionId, preferenceNumber } = parsed.data;

  const existing = await prisma.preference.findFirst({
    where: { id, userId: session.userId },
  });
  if (!existing) {
    return errorResponse("الرغبة غير موجودة.", 404);
  }

  if (institutionId) {
    const institution = await prisma.institution.findUnique({
      where: { id: institutionId },
    });
    if (!institution) {
      return errorResponse("المؤسسة غير موجودة.", 404);
    }
    const duplicate = await prisma.preference.findFirst({
      where: {
        userId: session.userId,
        institutionId,
        NOT: { id },
      },
    });
    if (duplicate) {
      return errorResponse(
        `هذه المؤسسة موجودة بالفعل في الرغبة رقم ${pad(duplicate.preferenceNumber)}. يمكنك نقلها إلى الخانة الحالية إذا أردت.`,
        409,
      );
    }
  }

  if (preferenceNumber != null) {
    const slotTaken = await prisma.preference.findFirst({
      where: {
        userId: session.userId,
        preferenceNumber,
        NOT: { id },
      },
    });
    if (slotTaken) {
      return errorResponse(
        "هذه الخانة محجوزة بالفعل برغبة أخرى. اختر خانة أخرى.",
        409,
      );
    }
  }

  try {
    const preference = await prisma.preference.update({
      where: { id },
      data: { institutionId, preferenceNumber },
      include: {
        institution: {
          select: { id: true, name: true, previousMinimumScore: true },
        },
      },
    });
    return jsonResponse({ preference });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return errorResponse("حدث تعارض في البيانات. حاول مرة أخرى.", 409);
    }
    return errorResponse(
      "تعذر حفظ التغييرات بسبب مشكلة في الاتصال. تحقق من اتصال الإنترنت وحاول مرة أخرى.",
      500,
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSessionUser();
  if (!session) {
    return errorResponse("يرجى تسجيل الدخول أولاً.", 401);
  }

  const { id } = await params;

  const existing = await prisma.preference.findFirst({
    where: { id, userId: session.userId },
  });
  if (!existing) {
    return errorResponse("الرغبة غير موجودة.", 404);
  }

  await prisma.preference.delete({ where: { id } });
  return jsonResponse({ ok: true });
}
