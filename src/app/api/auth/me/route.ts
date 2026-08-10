import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { errorResponse, jsonResponse } from "@/lib/api";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return errorResponse("غير مصرح بالوصول.", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, fullName: true, email: true },
  });
  if (!user) {
    return errorResponse("غير مصرح بالوصول.", 401);
  }

  return jsonResponse({ user });
}
