import fs from "node:fs";
import path from "node:path";

export interface PublicScheme {
  id: string;
  name: string;
  state: string[];
  stateDisplay: string;
  level: "Central" | "State";
  category: string;
  rawCategories: string[];
  ministry: string;
  gender: "all" | "male" | "female" | "transgender";
  caste: string[];
  maxIncome: number | null;
  minAge: number | null;
  maxAge: number | null;
  residence: "rural" | "urban" | "both";
  bpl: boolean;
  disability: boolean;
  benefitShort: string;
  benefits: string;
  description: string;
  eligibilityText: string;
  applicationProcess: string;
  documents: string[];
  applyUrl: string;
  officialUrl: string;
}

export interface SchemesMeta {
  total: number;
  states: Array<{ name: string; count: number }>;
  categories: Array<{ name: string; count: number }>;
}

export interface SchemeQueryParams {
  state?: string;
  category?: string;
  gender?: string;
  caste?: string;
  maxIncome?: number | null;
  age?: number | null;
  residence?: string;
  bpl?: boolean;
  disability?: boolean;
  q?: string;
  page?: number;
  pageSize?: number;
}

let cachedSchemes: PublicScheme[] | null = null;
let cachedMap: Map<string, PublicScheme> | null = null;
let cachedMeta: SchemesMeta | null = null;
let cachedSearchIndex: string[] | null = null;

function sanitizeSchemeText(raw: string): string {
  if (!raw) return "";
  let s = raw
    .replace(/\*\*/g, "")
    .replace(/[“”]/g, '"')
    .replace(/^[\-\*\•\s]+/, "")
    .replace(/^\d+\.\s*(?=[A-Za-z])/, "")
    .replace(/\s+/g, " ")
    .trim();
  // Remove leading/trailing stray quotes if unbalanced
  const quoteCount = (s.match(/"/g) || []).length;
  if (quoteCount % 2 === 1) {
    s = s.replace(/"/g, "");
  }
  s = s.replace(/^["'\s]+|["'\s]+$/g, "");
  return s;
}

function sanitizeBenefitShort(raw: string): string {
  return sanitizeSchemeText(raw)
    .replace(/^\d+\.\s*/, "")
    .replace(/\s+\-\s*$/, "")
    .replace(/:\s*$/, "")
    .replace(/1\.\s*$/, "")
    .trim();
}

export function getAllSchemes(): PublicScheme[] {
  if (cachedSchemes) return cachedSchemes;
  const filePath = path.join(process.cwd(), "public", "data", "schemes.json");
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = JSON.parse(raw) as PublicScheme[];
  cachedSchemes = parsed.map((s) => ({
    ...s,
    name: sanitizeSchemeText(s.name),
    benefitShort: sanitizeBenefitShort(s.benefitShort),
    description: s.description.replace(/\*\*/g, "").trim(),
    benefits: s.benefits.replace(/\*\*/g, "").trim(),
    eligibilityText: s.eligibilityText.replace(/\*\*/g, "").trim(),
    applicationProcess: s.applicationProcess.replace(/\*\*/g, "").trim(),
    documents: s.documents.map((d) => d.replace(/\*\*/g, "").trim()),
  }));
  cachedMap = new Map(cachedSchemes.map((s) => [s.id, s]));
  cachedSearchIndex = cachedSchemes.map((s) =>
    `${s.name} ${s.category} ${s.rawCategories.join(" ")} ${s.stateDisplay} ${s.state.join(" ")} ${s.ministry} ${s.benefitShort} ${s.description}`.toLowerCase()
  );
  return cachedSchemes;
}

export function getSchemesMeta(): SchemesMeta {
  if (cachedMeta) return cachedMeta;
  const filePath = path.join(process.cwd(), "public", "data", "schemes-meta.json");
  const raw = fs.readFileSync(filePath, "utf8");
  cachedMeta = JSON.parse(raw) as SchemesMeta;
  return cachedMeta;
}

export function findSchemeById(id: string): PublicScheme | undefined {
  if (!cachedMap) getAllSchemes();
  return cachedMap?.get(id);
}

export function querySchemes(params: SchemeQueryParams) {
  const all = getAllSchemes();
  const meta = getSchemesMeta();
  const searchIdx = cachedSearchIndex!;

  const state = (params.state || "All").trim();
  const category = (params.category || "All").trim();
  const gender = (params.gender || "all").trim().toLowerCase();
  const caste = (params.caste || "All").trim().toLowerCase();
  const residence = (params.residence || "both").trim().toLowerCase();
  const q = (params.q || "").trim().toLowerCase();
  const qTokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const maxIncome =
    typeof params.maxIncome === "number" && !Number.isNaN(params.maxIncome)
      ? params.maxIncome
      : null;
  const age =
    typeof params.age === "number" && !Number.isNaN(params.age)
      ? params.age
      : null;

  const matched: PublicScheme[] = [];

  for (let i = 0; i < all.length; i++) {
    const s = all[i];

    // State filter (includes All India central schemes when selecting a specific state)
    if (state && state !== "All") {
      if (state === "All India") {
        if (!s.state.includes("All India")) continue;
      } else {
        if (!s.state.includes(state) && !s.state.includes("All India")) continue;
      }
    }

    // Category filter
    if (category && category !== "All") {
      if (s.category.toLowerCase() !== category.toLowerCase()) continue;
    }

    // Gender filter
    if (gender && gender !== "all") {
      if (s.gender !== "all" && s.gender !== gender) continue;
    }

    // Caste filter
    if (caste && caste !== "all") {
      const schemeCastes = s.caste.map((c) => c.toLowerCase());
      if (!schemeCastes.includes("all") && !schemeCastes.includes(caste)) {
        continue;
      }
    }

    // Max Income filter (keep schemes with no ceiling OR ceiling >= user's income)
    if (maxIncome !== null && s.maxIncome !== null) {
      if (s.maxIncome < maxIncome) continue;
    }

    // Age filter
    if (age !== null) {
      if (s.minAge !== null && age < s.minAge) continue;
      if (s.maxAge !== null && age > s.maxAge) continue;
    }

    // Residence filter
    if (residence && residence !== "both") {
      if (s.residence !== "both" && s.residence !== residence) continue;
    }

    // Optional boolean toggles
    if (params.bpl && !s.bpl) continue;
    if (params.disability && !s.disability) continue;

    // Multi-word keyword search
    if (qTokens.length > 0) {
      const hay = searchIdx[i];
      let ok = true;
      for (const tok of qTokens) {
        if (!hay.includes(tok)) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
    }

    matched.push(s);
  }

  const pageSize = Math.max(6, Math.min(48, params.pageSize ?? 24));
  const totalPages = Math.max(1, Math.ceil(matched.length / pageSize));
  const page = Math.max(1, Math.min(totalPages, params.page ?? 1));
  const start = (page - 1) * pageSize;

  return {
    total: all.length,
    matched: matched.length,
    page,
    pageSize,
    totalPages,
    topMatches: matched.slice(0, 3).map((s) => ({
      id: s.id,
      name: s.name,
      stateDisplay: s.stateDisplay,
      benefitShort: s.benefitShort,
    })),
    schemes: matched.slice(start, start + pageSize),
    meta,
  };
}
