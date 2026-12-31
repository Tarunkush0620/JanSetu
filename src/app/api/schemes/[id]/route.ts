import { NextResponse } from "next/server";
import { findSchemeById } from "@/lib/schemes-db";
import { getSchemeById } from "@/data/schemes";

export const dynamic = "force-dynamic";

const SCHEME_ID_ALIASES: Record<string, string> = {
  "nsp-central-sector-scholarship": "nsp-central-sector",
  "pragati-scholarship-aicte": "pragati-scholarship-girls",
  "pm-vishwakarma-yojana": "pm-vishwakarma",
  "up-post-matric": "up-post-matric-scholarship",
  "pm-kisan": "pm-kisan-samman-nidhi",
  "ayushman-bharat": "ayushman-bharat-pmjay",
  "pmay": "pm-awas-yojana",
  "pmmy": "pm-mudra-yojana",
  "abhyudaya": "up-mukhyamantri-abhyudaya",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const normalized = id.toLowerCase().trim();
  const resolvedId = SCHEME_ID_ALIASES[normalized] ?? id;
  const datasetScheme = findSchemeById(resolvedId) ?? findSchemeById(id);
  const curated = getSchemeById(resolvedId) ?? getSchemeById(id);

  if (datasetScheme) {
    return NextResponse.json({
      scheme: datasetScheme,
      curatedTip: curated
        ? {
            warningTitle: curated.warningTitle,
            warningText: curated.warningText,
            warningPlainHi: curated.warningPlainHi,
          }
        : null,
    });
  }

  // Fallback to curated flagship IDs (e.g., up-post-matric-scholarship)
  if (curated) {
    return NextResponse.json({
      scheme: {
        id: curated.id,
        name: curated.name,
        state: [curated.state],
        stateDisplay: curated.state,
        level: curated.level,
        category: curated.category,
        rawCategories: curated.tags,
        ministry: curated.ministry,
        gender: curated.genderFocus === "Female" ? "female" : "all",
        caste: curated.socialCategories,
        maxIncome: curated.maxIncome,
        minAge: null,
        maxAge: null,
        residence: "both",
        bpl: false,
        disability: false,
        benefitShort: curated.benefitAmount,
        benefits: `${curated.benefitAmount}\n${curated.benefitSummary}`,
        description: curated.description,
        eligibilityText: curated.eligibilityRules.join("\n"),
        applicationProcess: curated.applicationSteps.join("\n"),
        documents: curated.documents.map((d) => `${d.name} (${d.nameHi}): ${d.plainExplanation}`),
        applyUrl: curated.officialPortal,
        officialUrl: curated.officialPortal,
      },
      curatedTip: {
        warningTitle: curated.warningTitle,
        warningText: curated.warningText,
        warningPlainHi: curated.warningPlainHi,
      },
    });
  }

  return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
}
