import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { errorResponse, jsonResponse } from "@/lib/api";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const maxScoreRaw = url.searchParams.get("maxScore");

  const where: Prisma.InstitutionWhereInput = {};

  if (search) {
    where.name = { contains: search };
  }

  if (maxScoreRaw != null && maxScoreRaw !== "") {
    const score = Number(maxScoreRaw);
    if (Number.isNaN(score) || score < 0 || score > 100) {
      return errorResponse("يرجى إدخال مجموع صحيح بين 0 و100.", 400);
    }
    where.previousMinimumScore = { lte: score };
  }

  const institutions = await prisma.institution.findMany({
    where,
    orderBy: { previousMinimumScore: "desc" },
    take: 400,
  });

  return jsonResponse({ institutions });
}
