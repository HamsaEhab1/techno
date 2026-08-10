import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { addPreferenceSchema } from "@/lib/validation";
import { errorResponse, isUniqueConstraintError, jsonResponse } from "@/lib/api";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return errorResponse("يرجى تسجيل الدخول أولاً.", 401);
  }

  const preferences = await prisma.preference.findMany({
    where: { userId: session.userId },
    include: {
      institution: {
        select: { id: true, name: true, previousMinimumScore: true },
      },
    },
    orderBy: { preferenceNumber: "asc" },
  });

  return jsonResponse({ preferences });
}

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

  const parsed = addPreferenceSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "البيانات المرسلة غير صحيحة.",
      400,
    );
  }

  const { institutionId, preferenceNumber } = parsed.data;

  const institution = await prisma.institution.findUnique({
    where: { id: institutionId },
  });
  if (!institution) {
    return errorResponse("المؤسسة غير موجودة.", 404);
  }

  try {
    const preference = await prisma.preference.create({
      data: { userId: session.userId, institutionId, preferenceNumber },
      include: {
        institution: {
          select: { id: true, name: true, previousMinimumScore: true },
        },
      },
    });
    return jsonResponse({ preference }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const conflict = await prisma.preference.findFirst({
        where: {
          userId: session.userId,
          OR: [{ preferenceNumber }, { institutionId }],
        },
        include: { institution: true },
      });
      if (conflict) {
        if (conflict.institutionId === institutionId) {
          return errorResponse(
            `هذه المؤسسة موجودة بالفعل في الرغبة رقم ${String(conflict.preferenceNumber).padStart(2, "0")}. يمكنك نقلها إلى الخانة الحالية إذا أردت.`,
            409,
          );
        }
        return errorResponse(
          "هذه الخانة محجوزة بالفعل برغبة أخرى. اختر خانة أخرى.",
          409,
        );
      }
    }
    return errorResponse(
      "تعذر حفظ التغييرات بسبب مشكلة في الاتصال. تحقق من اتصال الإنترنت وحاول مرة أخرى.",
      500,
    );
  }
}
