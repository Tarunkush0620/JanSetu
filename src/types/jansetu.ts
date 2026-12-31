export type SchemeCategory =
  | "Scholarship"
  | "Agriculture"
  | "Healthcare"
  | "Housing"
  | "Finance"
  | "Pension"
  | "Women & Child";

export type EducationLevel =
  | "School"
  | "Undergraduate/B.Tech"
  | "Postgraduate"
  | "Non-Student";

export type SocialCategory = "All" | "General" | "OBC" | "SC" | "ST" | "EWS";

export type ApplicationStatusStage =
  | "Submitted"
  | "Document Verification"
  | "Institute Approval"
  | "DBT Disbursed";

export interface RequiredDocument {
  id: string;
  name: string;
  nameHi: string;
  description: string;
  plainExplanation: string;
  whereToGet: string;
  mandatory: boolean;
}

export interface Scheme {
  id: string;
  shortName: string;
  name: string;
  ministry: string;
  level: "Central" | "State";
  state: string; // "All India" or specific state
  category: SchemeCategory;
  educationLevels: EducationLevel[];
  socialCategories: SocialCategory[];
  maxIncome: number | null; // null means no income ceiling
  maxIncomeLabel: string;
  benefitAmount: string;
  benefitSummary: string;
  deadline: string;
  officialPortal: string;
  description: string;
  eligibilityRules: string[];
  applicationSteps: string[];
  warningTitle: string;
  warningText: string;
  warningPlainHi: string;
  documents: RequiredDocument[];
  genderFocus?: "All" | "Female";
  tags: string[];
}

export interface SchemeFilters {
  state: string;
  category: string;
  educationLevel: string;
  socialCategory: string;
  maxIncome: string; // "any" | "200000" | "250000" | "500000" | "800000"
  query: string;
}

export const DEFAULT_FILTERS: SchemeFilters = {
  state: "All",
  category: "All",
  educationLevel: "All",
  socialCategory: "All",
  maxIncome: "any",
  query: "",
};

export interface ApplicationFormData {
  // Step 1 — Personal Details
  fullName: string;
  dob: string;
  gender: string;
  state: string;
  district: string;
  socialCategory: string;
  mobile: string;

  // Step 2 — Education / Occupation & Income
  occupationOrCourse: string;
  currentYear: string;
  institutionName: string;
  annualIncome: string;
  incomeCertNumber: string;

  // Step 3 — Bank & Documents
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  aadhaarSeededDbt: boolean;
  documentsReady: Record<string, boolean>;
}

export interface SubmittedApplication {
  referenceId: string;
  schemeId: string;
  schemeName: string;
  schemeShortName: string;
  benefitAmount: string;
  submittedAt: string;
  currentStage: ApplicationStatusStage;
  stageIndex: number; // 0..3
  lastUpdated: string;
  remarks: string;
  applicantName: string;
  state: string;
  district: string;
  socialCategory: string;
  annualIncome: string;
  institutionName: string;
  bankName: string;
  accountLast4: string;
  ifscCode: string;
  aadhaarSeededDbt: boolean;
  documentsReadyCount: number;
  totalDocumentsCount: number;
}
