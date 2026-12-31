import type { SubmittedApplication } from "@/types/jansetu";

const STORAGE_KEY = "jansetu_applications_v1";

export const SEEDED_SAMPLE_APPLICATION: SubmittedApplication = {
  referenceId: "JS-UP-2026-10482",
  schemeId: "up-post-matric-scholarship",
  schemeName: "UP Post-Matric Scholarship & Fee Reimbursement",
  schemeShortName: "UP Post-Matric",
  benefitAmount: "₹25,000 – ₹1,00,000 / year",
  submittedAt: "2026-12-14T10:30:00.000Z",
  currentStage: "Institute Approval",
  stageIndex: 2,
  lastUpdated: "2026-12-29T14:20:00.000Z",
  remarks:
    "Forwarded by Institute Nodal Officer after document check. Pending final District Welfare & PFMS DBT release.",
  applicantName: "Aarav Sharma (Sample Demo)",
  state: "Uttar Pradesh",
  district: "Lucknow",
  socialCategory: "OBC",
  annualIncome: "180000",
  institutionName: "IET Lucknow (B.Tech CSE, 2nd Year)",
  bankName: "State Bank of India",
  accountLast4: "4821",
  ifscCode: "SBIN0001234",
  aadhaarSeededDbt: true,
  documentsReadyCount: 6,
  totalDocumentsCount: 6,
};

export function loadApplications(): SubmittedApplication[] {
  if (typeof window === "undefined") {
    return [SEEDED_SAMPLE_APPLICATION];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([SEEDED_SAMPLE_APPLICATION])
      );
      return [SEEDED_SAMPLE_APPLICATION];
    }
    const parsed = JSON.parse(raw) as SubmittedApplication[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [SEEDED_SAMPLE_APPLICATION];
    }
    return parsed;
  } catch {
    return [SEEDED_SAMPLE_APPLICATION];
  }
}

export function saveApplication(app: SubmittedApplication): SubmittedApplication[] {
  const existing = loadApplications().filter(
    (item) => item.referenceId !== app.referenceId
  );
  const next = [app, ...existing];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }
  return next;
}

export function generateReferenceId(state: string): string {
  const code = state.toLowerCase().includes("uttar")
    ? "UP"
    : state.toLowerCase().includes("maharashtra")
      ? "MH"
      : state.toLowerCase().includes("bihar")
        ? "BR"
        : state.toLowerCase().includes("delhi")
          ? "DL"
          : state.toLowerCase().includes("karnataka")
            ? "KA"
            : "IN";
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `JS-${code}-2027-${rand}`;
}
