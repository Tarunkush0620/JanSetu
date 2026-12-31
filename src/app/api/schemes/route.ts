import { NextRequest, NextResponse } from "next/server";
import { querySchemes } from "@/lib/schemes-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const parseNum = (v: string | null) => {
    if (!v || v === "any" || v === "all") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const result = querySchemes({
    state: searchParams.get("state") || "All",
    category: searchParams.get("category") || "All",
    gender: searchParams.get("gender") || "all",
    caste: searchParams.get("caste") || searchParams.get("socialCategory") || "All",
    maxIncome: parseNum(searchParams.get("maxIncome")),
    age: parseNum(searchParams.get("age")),
    residence: searchParams.get("residence") || "both",
    bpl: searchParams.get("bpl") === "true",
    disability: searchParams.get("disability") === "true",
    q: searchParams.get("q") || "",
    page: parseNum(searchParams.get("page")) ?? 1,
    pageSize: parseNum(searchParams.get("pageSize")) ?? 24,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}
