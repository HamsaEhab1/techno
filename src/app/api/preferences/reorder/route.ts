import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { reorderPreferenceSchema } from "@/lib/validation";
import { errorResponse, isUniqueConstraintError, jsonResponse } from "@/lib/api";
import { MAX_PREFERENCES } from "@/lib/constants";

const institutionSelect = {
  select: { id: true, name: true, previousMinimumScore: true },
} as const;

export async function POST(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return errorResponse("يرجى تسجيل الدخول أولاً.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("البيانات المرسلة غير صحيحة.", 400);
  }

  const parsed = reorderPreferenceSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "البيانات المرسلة غير صحيحة.",
      400,
    );
  }

  const { id, targetPreferenceNumber } = parsed.data;

  const dragged = await prisma.preference.findFirst({
    where: { id, userId: session.userId },
    include: { institution: institutionSelect },
  });
  if (!dragged) {
    return errorResponse("الرغبة غير موجودة.", 404);
  }

  if (dragged.preferenceNumber === targetPreferenceNumber) {
    return jsonResponse({ preferences: [dragged] });
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const target = await tx.preference.findFirst({
        where: {
          userId: session.userId,
          preferenceNumber: targetPreferenceNumber,
          NOT: { id },
        },
        include: { institution: institutionSelect },
      });

      if (!target) {
        const moved = await tx.preference.update({
          where: { id },
          data: { preferenceNumber: targetPreferenceNumber },
          include: { institution: institutionSelect },
        });
        return [moved];
      }

      const tempNumber = MAX_PREFERENCES + 1000;
      await tx.preference.update({
        where: { id: dragged.id },
        data: { preferenceNumber: tempNumber },
      });
      await tx.preference.update({
        where: { id: target.id },
        data: { preferenceNumber: dragged.preferenceNumber },
      });
      const moved = await tx.preference.update({
        where: { id: dragged.id },
        data: { preferenceNumber: target.preferenceNumber },
        include: { institution: institutionSelect },
      });
      const swapped = await tx.preference.findUniqueOrThrow({
        where: { id: target.id },
        include: { institution: institutionSelect },
      });
      return [moved, swapped];
    });

    return jsonResponse({ preferences: updated });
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
