import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { generatePreferencesPdf } from "@/lib/pdf";
import { errorResponse } from "@/lib/api";

export const runtime = "nodejs";

export async function POST() {
  const session = await getSessionUser();
  if (!session) {
    return errorResponse("يرجى تسجيل الدخول أولاً.", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { fullName: true },
  });
  if (!user) {
    return errorResponse("يرجى تسجيل الدخول أولاً.", 401);
  }

  const preferences = await prisma.preference.findMany({
    where: { userId: session.userId },
    include: {
      institution: {
        select: { name: true, previousMinimumScore: true },
      },
    },
    orderBy: { preferenceNumber: "asc" },
  });

  const rows = preferences.map((pref) => ({
    preferenceNumber: pref.preferenceNumber,
    institution: {
      name: pref.institution.name,
      previousMinimumScore: pref.institution.previousMinimumScore,
    },
  }));

  try {
    const buffer = await generatePreferencesPdf(user.fullName, rows);
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="raghebati-preferences.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF generation failed", error);
    return errorResponse(
      "تعذر إنشاء ملف PDF حاليًا. يرجى المحاولة مرة أخرى.",
      500,
    );
  }
}
