import type { Scheme, SchemeFilters } from "@/types/jansetu";
import { INDIA_ALL_STATES_SCHEMES } from "@/data/schemes-india";

export const INDIAN_STATES = [
  "All",
  "All India",
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export const SCHEME_CATEGORIES = [
  "All",
  "Scholarship",
  "Agriculture",
  "Healthcare",
  "Housing",
  "Finance",
  "Pension",
  "Women & Child",
] as const;

export const EDUCATION_LEVELS = [
  "All",
  "School",
  "Undergraduate/B.Tech",
  "Postgraduate",
  "Non-Student",
] as const;

export const SOCIAL_CATEGORIES = [
  "All",
  "General",
  "OBC",
  "SC",
  "ST",
  "EWS",
] as const;

export const INCOME_BRACKETS = [
  { value: "any", label: "Any Income" },
  { value: "200000", label: "Under ₹2 Lakh / yr" },
  { value: "250000", label: "Under ₹2.5 Lakh / yr" },
  { value: "500000", label: "Under ₹5 Lakh / yr" },
  { value: "800000", label: "Under ₹8 Lakh / yr" },
] as const;

const CORE_SCHEMES: Scheme[] = [
  {
    id: "up-post-matric-scholarship",
    shortName: "UP Post-Matric",
    name: "UP Post-Matric Scholarship & Fee Reimbursement",
    ministry: "Social Welfare Department, Government of Uttar Pradesh",
    level: "State",
    state: "Uttar Pradesh",
    category: "Scholarship",
    educationLevels: ["Undergraduate/B.Tech", "Postgraduate"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 250000,
    maxIncomeLabel: "Up to ₹2,00,000 (Gen/OBC) · ₹2,50,000 (SC/ST)",
    benefitAmount: "₹25,000 – ₹1,00,000 / year",
    benefitSummary: "Full tuition fee reimbursement plus annual maintenance allowance directly via DBT.",
    deadline: "15 December 2026 (Renewal) · 31 January 2027 (Fresh)",
    officialPortal: "https://scholarship.up.gov.in",
    description:
      "Flagship Uttar Pradesh state scholarship supporting domicile students enrolled in Class 11, 12, Diploma, B.Tech, Graduation, and Postgraduate programmes at recognised institutes.",
    eligibilityRules: [
      "Permanent resident (domicile) of Uttar Pradesh.",
      "Enrolled in a post-matric course (B.Tech, BA, B.Sc, Diploma, M.Tech, MBA, etc.) at a recognised institution.",
      "Family annual income up to ₹2,00,000 for General/OBC/Minority and up to ₹2,50,000 for SC/ST.",
      "Minimum 75% attendance required at the institute level.",
      "Bank account must be Aadhaar-seeded with NPCI DBT Mapper enabled.",
    ],
    applicationSteps: [
      "Complete OTR / Student Registration on UP Scholarship portal using Aadhaar-linked mobile.",
      "Verify Aadhaar OTP and complete DigiLocker authentication.",
      "Fill academic, fee receipt, and income certificate details.",
      "Submit hard copy with required documents to your college for forwarding.",
      "Track institute verification and PFMS DBT credit status.",
    ],
    warningTitle: "Mandatory NPCI Aadhaar Seeding Alert",
    warningText:
      "Important: Bank account must be Aadhaar-seeded with NPCI DBT mapper enabled, otherwise scholarship disbursement will fail even after institute approval.",
    warningPlainHi:
      "Bahut zaroori: Sirf Aadhaar link hona kaafi nahi hai. Apne bank se 'NPCI DBT Mapping' enable karwaiye, warna paisa account mein nahi aayega.",
    documents: [
      {
        id: "doc-income-cert",
        name: "Income Certificate",
        nameHi: "Aay Praman Patra",
        description: "Valid e-District UP Tehsil-issued annual family income certificate.",
        plainExplanation: "Yeh batata hai ki aapke parivar ki saalana kamai limit (₹2L ya ₹2.5L) ke andar hai.",
        whereToGet: "UP e-District Portal (edistrict.up.gov.in) or Jan Seva Kendra",
        mandatory: true,
      },
      {
        id: "doc-up-domicile",
        name: "UP Domicile Certificate",
        nameHi: "Niwas Praman Patra",
        description: "Proof of permanent residence in Uttar Pradesh issued by SDM/Tehsildar.",
        plainExplanation: "Yeh prove karta hai ki aap UP ke sthayi niwasi hain.",
        whereToGet: "UP e-District Portal or Tehsil Office",
        mandatory: true,
      },
      {
        id: "doc-bonafide",
        name: "Bonafide Student Certificate",
        nameHi: "Bonafide / Fee Receipt",
        description: "Current year college admission letter, fee receipt, and bonafide certificate.",
        plainExplanation: "College se milta hai jo confirm karta hai ki aap abhi us course/year mein padh rahe hain.",
        whereToGet: "College Registrar / Accounts Office",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card (Mobile Linked)",
        nameHi: "Aadhaar Card",
        description: "Student Aadhaar card linked to an active mobile number for e-KYC OTP.",
        plainExplanation: "Name aur DOB Aadhaar aur 10th marksheet mein bilkul same hone chahiye.",
        whereToGet: "UIDAI / DigiLocker",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "NPCI-Linked Bank Passbook",
        nameHi: "NPCI-Seeded Bank Passbook",
        description: "Front page of student bank account with NPCI DBT seeding status active.",
        plainExplanation: "Bank branch mein 'Aadhaar Seeding Consent Form' dekar DBT mapper chalu karwayein.",
        whereToGet: "Your Bank Branch / NPCI Consumer Portal check",
        mandatory: true,
      },
      {
        id: "doc-caste-cert",
        name: "Caste Certificate (if OBC/SC/ST)",
        nameHi: "Jati Praman Patra",
        description: "Valid digital caste certificate verifiable on UP e-District portal.",
        plainExplanation: "General category ko zaroori nahi hai; OBC, SC, ST students ke liye mandatory hai.",
        whereToGet: "UP e-District Portal",
        mandatory: false,
      },
    ],
    tags: ["UP", "B.Tech", "College", "Fee Reimbursement", "DBT", "Student"],
  },
  {
    id: "nsp-central-sector",
    shortName: "NSP Central Sector",
    name: "NSP Central Sector Scheme of Scholarship (CSSS)",
    ministry: "Ministry of Education, Government of India",
    level: "Central",
    state: "All India",
    category: "Scholarship",
    educationLevels: ["Undergraduate/B.Tech", "Postgraduate"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 450000,
    maxIncomeLabel: "Up to ₹4,50,000 / year",
    benefitAmount: "₹12,000 – ₹20,000 / year",
    benefitSummary: "₹12,000/yr for first 3 years of graduation, ₹20,000/yr in 4th/5th year and PG.",
    deadline: "31 January 2027",
    officialPortal: "https://scholarships.gov.in",
    description:
      "Merit-cum-means central scholarship awarded to top 20th percentile Class 12 board students pursuing regular undergraduate or postgraduate courses across India.",
    eligibilityRules: [
      "Above the 80th percentile of successful candidates in the relevant Class 12 board stream.",
      "Pursuing regular degree courses (not correspondence or diploma).",
      "Gross family income does not exceed ₹4.5 lakh per annum.",
      "Not receiving any other central or state government scholarship.",
    ],
    applicationSteps: [
      "Generate One-Time Registration (OTR) ID on the National Scholarship Portal (NSP).",
      "Complete Face Authentication via the NSP OTR mobile app.",
      "Select Central Sector Scheme (CSSS) and enter Class 12 roll number & board details.",
      "Upload income certificate and submit for institute and State Board verification.",
    ],
    warningTitle: "No Double Scholarship Rule",
    warningText:
      "Students availing UP Post-Matric, Pragati, or any other government scholarship are not eligible for CSSS simultaneously. Choose the higher-value scheme.",
    warningPlainHi:
      "Ek saath do government scholarships nahi mil sakti. Agar fee reimbursement zyada hai, to wahi apply karein.",
    documents: [
      {
        id: "doc-class12-marksheet",
        name: "Class 12 Marksheet",
        nameHi: "12th Marksheet",
        description: "Board marksheet confirming top 80th percentile merit status.",
        plainExplanation: "Board ke top 20% students iske liye eligible hote hain.",
        whereToGet: "DigiLocker / Education Board",
        mandatory: true,
      },
      {
        id: "doc-income-cert",
        name: "Income Certificate",
        nameHi: "Aay Praman Patra",
        description: "Family annual income certificate below ₹4.5 lakh.",
        plainExplanation: "Parivar ki total kamai ₹4.5 lakh saalana se kam honi chahiye.",
        whereToGet: "State e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card & OTR ID",
        nameHi: "Aadhaar / NSP OTR",
        description: "Aadhaar card linked with NSP One-Time Registration ID.",
        plainExplanation: "NSP app par ek baar OTR banana zaroori hai jo har saal kaam aata hai.",
        whereToGet: "scholarships.gov.in",
        mandatory: true,
      },
      {
        id: "doc-bonafide",
        name: "Bonafide Student Certificate",
        nameHi: "College Bonafide",
        description: "Verified enrollment certificate signed by Head of Institute.",
        plainExplanation: "College portal par aapka enrollment online verify karta hai.",
        whereToGet: "College Administration",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "NPCI-Linked Bank Passbook",
        nameHi: "DBT Bank Account",
        description: "Active student savings account seeded with Aadhaar via NPCI.",
        plainExplanation: "Paisa seedha PFMS DBT ke zariye account mein transfer hota hai.",
        whereToGet: "Your Bank Branch",
        mandatory: true,
      },
    ],
    tags: ["All India", "Merit", "NSP", "B.Tech", "College", "Graduation"],
  },
  {
    id: "pragati-scholarship-girls",
    shortName: "Pragati (AICTE)",
    name: "Pragati Scholarship for Girls (AICTE)",
    ministry: "All India Council for Technical Education (AICTE)",
    level: "Central",
    state: "All India",
    category: "Scholarship",
    educationLevels: ["Undergraduate/B.Tech"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 800000,
    maxIncomeLabel: "Up to ₹8,00,000 / year",
    benefitAmount: "₹50,000 / year (up to 4 years)",
    benefitSummary: "Flat ₹50,000 annual grant covering tuition fees, computer, books, and equipment.",
    deadline: "31 January 2027",
    officialPortal: "https://scholarships.gov.in",
    description:
      "Empowers girl students pursuing technical degree or diploma courses (such as B.Tech, B.E., B.Pharm) at AICTE-approved institutions across India.",
    eligibilityRules: [
      "Female candidate admitted to 1st year (or 2nd year lateral entry) of an AICTE-approved degree/diploma course.",
      "Maximum two girl children per family are eligible.",
      "Family annual income should not exceed ₹8,00,000 per annum.",
    ],
    applicationSteps: [
      "Register on National Scholarship Portal (NSP) and obtain OTR ID.",
      "Choose AICTE – Pragati Scholarship Scheme for Girl Students.",
      "Upload Class 10/12 marksheet, income certificate, admission letter, and parent declaration.",
      "Ensure AICTE institute nodal officer verifies the application online.",
    ],
    warningTitle: "Only 1st Year & Lateral 2nd Year Entry",
    warningText:
      "Fresh applications are accepted only from girls admitted to the first year (or second year via lateral entry) in the current academic session. Higher-year students can only submit renewals.",
    warningPlainHi:
      "Naya form sirf 1st year (ya diploma se lateral entry 2nd year) ki girls bhar sakti hain.",
    documents: [
      {
        id: "doc-admission-letter",
        name: "AICTE Admission Letter",
        nameHi: "Admission / Allotment Letter",
        description: "Centralised admission allotment letter from counselling authority.",
        plainExplanation: "Confirm karta hai ki college AICTE-approved hai aur admission isi saal hua hai.",
        whereToGet: "Counselling Portal / College",
        mandatory: true,
      },
      {
        id: "doc-income-cert",
        name: "Income Certificate (≤ ₹8L)",
        nameHi: "Aay Praman Patra",
        description: "Valid income certificate issued by Tehsildar/Competent Authority.",
        plainExplanation: "Family income ₹8 lakh se kam honi chahiye.",
        whereToGet: "State e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-bonafide",
        name: "Fee Receipt & Bonafide",
        nameHi: "Fee Receipt",
        description: "Current year tuition fee receipt and bonafide certificate.",
        plainExplanation: "₹50,000 saalana grant tuition, laptop aur books ke liye milta hai.",
        whereToGet: "College Accounts Office",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "Aadhaar-Seeded Bank Passbook",
        nameHi: "NPCI Bank Passbook",
        description: "Student savings account with active Aadhaar DBT mapping.",
        plainExplanation: "Account girl student ke naam par hona chahiye aur NPCI se seeded ho.",
        whereToGet: "Your Bank Branch",
        mandatory: true,
      },
    ],
    genderFocus: "Female",
    tags: ["Girls", "Female", "B.Tech", "Engineering", "AICTE", "NSP", "All India"],
  },
  {
    id: "nmms-scholarship",
    shortName: "NMMS",
    name: "National Means-cum-Merit Scholarship (NMMS)",
    ministry: "Department of School Education & Literacy, GoI",
    level: "Central",
    state: "All India",
    category: "Scholarship",
    educationLevels: ["School"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 350000,
    maxIncomeLabel: "Up to ₹3,50,000 / year",
    benefitAmount: "₹12,000 / year (Classes 9–12)",
    benefitSummary: "₹1,000 per month from Class 9 through Class 12 to prevent school dropouts.",
    deadline: "15 November 2026 (Exam) · 31 January 2027 (NSP)",
    officialPortal: "https://scholarships.gov.in",
    description:
      "Supports meritorious students from economically weaker families studying in Government, Government-aided, and local body schools so they complete secondary education.",
    eligibilityRules: [
      "Minimum 55% marks in Class 7/8 examination (50% for SC/ST students).",
      "Studying in Government, Government-aided, or local body school.",
      "Annual parental income not exceeding ₹3,50,000.",
      "Must qualify the state-level NMMS selection exam (MAT + SAT).",
    ],
    applicationSteps: [
      "Apply for the state NMMS examination through your school principal.",
      "Pass the Mental Ability Test (MAT) and Scholastic Aptitude Test (SAT).",
      "Register on NSP with your NMMS roll number and upload income proof.",
      "Maintain required promotion marks in Classes 9–12 for annual renewal.",
    ],
    warningTitle: "Private School Students Not Eligible",
    warningText:
      "Students enrolled in Kendriya Vidyalaya, Jawahar Navodaya Vidyalaya, or private unaided schools are not eligible for NMMS.",
    warningPlainHi:
      "Private school, KV ya JNV ke bachche NMMS ke liye eligible nahi hain. Sirf government/aided schools ke liye hai.",
    documents: [
      {
        id: "doc-nmms-cert",
        name: "NMMS Exam Merit Certificate",
        nameHi: "NMMS Pariksha Result",
        description: "Selection result / roll number issued by State Examination Authority.",
        plainExplanation: "State NMMS exam pass karne ka proof.",
        whereToGet: "State Education Board Portal",
        mandatory: true,
      },
      {
        id: "doc-income-cert",
        name: "Income Certificate (≤ ₹3.5L)",
        nameHi: "Aay Praman Patra",
        description: "Annual parental income certificate below ₹3,50,000.",
        plainExplanation: "Mata-pita ki kul kamai ₹3.5 lakh se kam honi chahiye.",
        whereToGet: "Tehsil / e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Student Aadhaar Card",
        nameHi: "Aadhaar Card",
        description: "Aadhaar card matching school records.",
        plainExplanation: "Student ka naam aur DOB school record se match karein.",
        whereToGet: "UIDAI / DigiLocker",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "Student Bank Passbook (DBT)",
        nameHi: "Bank Passbook",
        description: "Savings account opened in student's name and Aadhaar-seeded.",
        plainExplanation: "₹12,000 seedhe student ke bank account mein aata hai.",
        whereToGet: "Post Office / Bank Branch",
        mandatory: true,
      },
    ],
    tags: ["School", "Class 9", "Class 10", "Class 11", "Class 12", "All India", "Merit"],
  },
  {
    id: "pm-kisan-samman-nidhi",
    shortName: "PM-KISAN",
    name: "PM-KISAN Samman Nidhi Yojana",
    ministry: "Ministry of Agriculture & Farmers Welfare, GoI",
    level: "Central",
    state: "All India",
    category: "Agriculture",
    educationLevels: ["Non-Student"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: null,
    maxIncomeLabel: "No income limit (Income tax payers excluded)",
    benefitAmount: "₹6,000 / year (3 instalments)",
    benefitSummary: "₹2,000 transferred every 4 months directly into farmer's Aadhaar-seeded bank account.",
    deadline: "Open Year-Round (Rolling e-KYC cycles)",
    officialPortal: "https://pmkisan.gov.in",
    description:
      "Direct income support scheme providing ₹6,000 per year to all eligible landholding farmer families across India to meet agricultural and household input needs.",
    eligibilityRules: [
      "Must be an Indian citizen and hold cultivable agricultural land in own name in state land records.",
      "e-KYC verification on PM-KISAN portal is mandatory for every instalment.",
      "Income tax payers, institutional landholders, and serving/retired high-post government employees are excluded.",
    ],
    applicationSteps: [
      "Visit pmkisan.gov.in and click 'New Farmer Registration' or visit nearest CSC centre.",
      "Enter Aadhaar number, state, mobile number, and Khatauni / land record details.",
      "Complete OTP-based or biometric e-KYC verification.",
      "Check 'Beneficiary Status' and verify Land Seeding = YES and e-KYC = YES.",
    ],
    warningTitle: "e-KYC & Land Seeding Mandatory",
    warningText:
      "All three checks — e-KYC Status, Land Seeding, and Aadhaar Bank Seeding (NPCI) — must show 'YES' on the PM-KISAN dashboard, or the next ₹2,000 instalment will be held.",
    warningPlainHi:
      "PM-KISAN kist pane ke liye 3 cheezein YES honi chahiye: e-KYC, Land Seeding (Khatauni), aur NPCI Aadhaar Bank Seeding.",
    documents: [
      {
        id: "doc-land-record",
        name: "Land Ownership Record (Khatauni)",
        nameHi: "Khasra / Khatauni",
        description: "Updated land record showing farmer's name and cultivable area.",
        plainExplanation: "Zameen aapke naam par honi chahiye aur portal par seed honi chahiye.",
        whereToGet: "State Bhulekh Portal / Patwari",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card (e-KYC Ready)",
        nameHi: "Aadhaar Card",
        description: "Aadhaar linked to mobile for OTP e-KYC or biometric verification at CSC.",
        plainExplanation: "Bina e-KYC kiye agli ₹2,000 ki kist ruk jayegi.",
        whereToGet: "UIDAI / CSC Centre",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "NPCI Aadhaar-Seeded Bank Account",
        nameHi: "DBT Bank Passbook",
        description: "Active savings bank account enabled for Aadhaar Payment Bridge (APB).",
        plainExplanation: "PM-KISAN sirf Aadhaar Payment Bridge se paisa bhejta hai.",
        whereToGet: "Bank Branch / India Post Payments Bank",
        mandatory: true,
      },
    ],
    tags: ["Farmer", "Kisan", "Agriculture", "All India", "DBT", "₹6000"],
  },
  {
    id: "ayushman-bharat-pmjay",
    shortName: "Ayushman Bharat",
    name: "Ayushman Bharat — Pradhan Mantri Jan Arogya Yojana",
    ministry: "National Health Authority (NHA), Ministry of Health",
    level: "Central",
    state: "All India",
    category: "Healthcare",
    educationLevels: ["Non-Student", "School", "Undergraduate/B.Tech", "Postgraduate"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 250000,
    maxIncomeLabel: "SECC-2011 / Antyodaya / All Senior Citizens 70+",
    benefitAmount: "₹5,00,000 / family / year",
    benefitSummary: "Cashless hospitalisation cover up to ₹5 lakh/year across 29,000+ empanelled hospitals.",
    deadline: "Open Year-Round",
    officialPortal: "https://beneficiary.nha.gov.in",
    description:
      "World's largest publicly funded health assurance scheme offering cashless secondary and tertiary care hospitalisation, plus free coverage for all senior citizens aged 70 and above.",
    eligibilityRules: [
      "Families listed in SECC-2011 deprivation categories or holding Ration Card (NFSA/Antyodaya/State priority).",
      "All Indian citizens aged 70 years and above are eligible under Ayushman Vay Vandana regardless of income.",
      "Covers pre-existing diseases from Day 1, plus 3 days pre- and 15 days post-hospitalisation medicines.",
    ],
    applicationSteps: [
      "Check family name on beneficiary.nha.gov.in using mobile number and OTP.",
      "Complete Aadhaar e-KYC and upload live photo to generate Ayushman Card.",
      "Download the digital Ayushman Card or collect PVC card from CSC.",
      "Show Ayushman Card at the Ayushman Mitra desk of any empanelled hospital for cashless admission.",
    ],
    warningTitle: "Only Empanelled Hospitals Are Cashless",
    warningText:
      "Always verify the hospital is empanelled under PM-JAY before planned admission and visit the Ayushman Mitra desk first to generate pre-authorisation.",
    warningPlainHi:
      "Hospital jaane se pehle check karein ki woh Ayushman panel par hai ya nahi, aur admit hone se pehle 'Ayushman Mitra' desk par card dikhayein.",
    documents: [
      {
        id: "doc-ration-card",
        name: "Ration Card / Family ID",
        nameHi: "Ration Card",
        description: "NFSA, Antyodaya, or State Family ID used to verify household eligibility.",
        plainExplanation: "Isse parivar ke sabhi members ka naam Ayushman list mein check hota hai.",
        whereToGet: "State Food & Civil Supplies Portal",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card",
        nameHi: "Aadhaar Card",
        description: "Required for e-KYC card activation and age verification (70+ Vay Vandana).",
        plainExplanation: "Har family member ka alag Ayushman card banta hai Aadhaar se.",
        whereToGet: "UIDAI / DigiLocker",
        mandatory: true,
      },
    ],
    tags: ["Health", "Hospital", "Insurance", "Free Treatment", "70+", "All India"],
  },
  {
    id: "pm-awas-yojana",
    shortName: "PM Awas Yojana",
    name: "Pradhan Mantri Awas Yojana (Urban & Gramin)",
    ministry: "Ministry of Housing & Urban Affairs / Rural Development",
    level: "Central",
    state: "All India",
    category: "Housing",
    educationLevels: ["Non-Student"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 600000,
    maxIncomeLabel: "EWS ≤ ₹3L · LIG ≤ ₹6L · MIG eligible for interest subsidy",
    benefitAmount: "₹1.2L – ₹2.5L assistance",
    benefitSummary: "Direct financial grant for constructing a pucca house or home loan interest subsidy.",
    deadline: "Open under PMAY 2.0 (2024–2029)",
    officialPortal: "https://pmaymis.gov.in",
    description:
      "Affordable housing mission ensuring 'Housing for All' through financial assistance to build a permanent house or receive interest subsidy on first-time home loans.",
    eligibilityRules: [
      "Applicant or family member must NOT own a pucca house anywhere in India.",
      "Family must fall under EWS (income up to ₹3L) or LIG (₹3L–₹6L) category for grant/subsidy.",
      "Ownership or co-ownership of the house in the name of an adult female family member is encouraged.",
    ],
    applicationSteps: [
      "Apply online via PMAY-U 2.0 portal (pmay-urban.gov.in) or Gram Panchayat Awaas+ survey.",
      "Upload Aadhaar, income certificate, bank details, and land/site documents.",
      "Municipal / Block officer conducts geo-tagged site verification.",
      "Assistance is released in instalments directly via DBT at each construction stage.",
    ],
    warningTitle: "No Existing Pucca House Allowed",
    warningText:
      "If any member of your immediate household already owns a pucca house anywhere in India, the application will be rejected during verification.",
    warningPlainHi:
      "Parivar ke kisi bhi sadasya ke naam desh bhar mein pehle se pakka ghar nahi hona chahiye.",
    documents: [
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card (All Adult Members)",
        nameHi: "Aadhaar Card",
        description: "Aadhaar details of applicant and spouse/adult family members.",
        plainExplanation: "De-duplication check karne ke liye sabhi adult members ka Aadhaar lagta hai.",
        whereToGet: "UIDAI",
        mandatory: true,
      },
      {
        id: "doc-income-cert",
        name: "Income Certificate",
        nameHi: "Aay Praman Patra",
        description: "Annual household income proof for EWS/LIG/MIG classification.",
        plainExplanation: "EWS (₹3L tak) ya LIG (₹6L tak) category decide karne ke liye.",
        whereToGet: "Tehsil / e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-land-record",
        name: "Land / Plot Document",
        nameHi: "Zameen ke Kagaz",
        description: "Ownership record of land where house will be built (for BLC vertical).",
        plainExplanation: "Agar apni zameen par ghar banana hai to registry/khatauni chahiye.",
        whereToGet: "Sub-Registrar / Bhulekh",
        mandatory: false,
      },
      {
        id: "doc-npci-passbook",
        name: "Bank Account Passbook (DBT)",
        nameHi: "Bank Passbook",
        description: "Aadhaar-linked active savings account for instalment credits.",
        plainExplanation: "Construction ke har stage par paisa seedhe account mein aata hai.",
        whereToGet: "Your Bank Branch",
        mandatory: true,
      },
    ],
    tags: ["Housing", "Home", "Pucca House", "EWS", "All India"],
  },
  {
    id: "sukanya-samriddhi-yojana",
    shortName: "Sukanya Samriddhi",
    name: "Sukanya Samriddhi Yojana (SSY)",
    ministry: "Ministry of Finance, Government of India",
    level: "Central",
    state: "All India",
    category: "Women & Child",
    educationLevels: ["School", "Non-Student"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: null,
    maxIncomeLabel: "No income limit",
    benefitAmount: "8.2% p.a. Tax-Free Interest",
    benefitSummary: "Government-backed savings scheme for a girl child's education & future with EEE tax benefits.",
    deadline: "Open Year-Round (Girl child age < 10 yrs)",
    officialPortal: "https://www.indiapost.gov.in",
    description:
      "Small deposit savings scheme under Beti Bachao Beti Padhao designed for parents/guardians to build a tax-free corpus for a girl child's higher education and marriage.",
    eligibilityRules: [
      "Girl child must be a resident Indian citizen below 10 years of age at account opening.",
      "Minimum annual deposit ₹250; maximum ₹1,50,000 per financial year.",
      "Maximum 2 accounts per family (3 in case of twin/triplet birth).",
    ],
    applicationSteps: [
      "Visit any Post Office or authorised public/private bank branch.",
      "Fill Form-1 (SSY Account Opening Form) with parent KYC.",
      "Submit girl child's birth certificate and initial deposit (₹250 minimum).",
      "Continue annual deposits for 15 years; matures 21 years from opening (50% allowed at age 18 for education).",
    ],
    warningTitle: "Deposit Minimum ₹250 Every Year",
    warningText:
      "Missing the minimum ₹250 deposit in a financial year makes the account default, requiring a ₹50 penalty per year plus minimum arrears to reactivate.",
    warningPlainHi:
      "Har saal kam se kam ₹250 jama karna zaroori hai, warna account default ho sakta hai aur ₹50 penalty lagti hai.",
    documents: [
      {
        id: "doc-birth-cert",
        name: "Girl Child Birth Certificate",
        nameHi: "Janam Praman Patra",
        description: "Official birth certificate confirming child is below 10 years old.",
        plainExplanation: "Isse confirm hota hai ki beti ki umr 10 saal se kam hai.",
        whereToGet: "Municipal Corporation / Hospital / CRS Portal",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Parent/Guardian Aadhaar & PAN",
        nameHi: "Mata-Pita ka Aadhaar/PAN",
        description: "KYC identity and address proof of natural or legal guardian.",
        plainExplanation: "Account opening mein parent ka Aadhaar aur PAN zaroori hai.",
        whereToGet: "UIDAI / Income Tax",
        mandatory: true,
      },
    ],
    genderFocus: "Female",
    tags: ["Girl Child", "Savings", "Tax Free", "Post Office", "All India"],
  },
  {
    id: "stand-up-india",
    shortName: "Stand-Up India",
    name: "Stand-Up India Scheme",
    ministry: "Department of Financial Services, Ministry of Finance",
    level: "Central",
    state: "All India",
    category: "Finance",
    educationLevels: ["Non-Student", "Undergraduate/B.Tech", "Postgraduate"],
    socialCategories: ["SC", "ST", "General", "OBC", "EWS"],
    maxIncome: null,
    maxIncomeLabel: "No income ceiling",
    benefitAmount: "₹10 Lakh – ₹1 Crore Loan",
    benefitSummary: "Collateral-free greenfield business loans for SC/ST and women entrepreneurs.",
    deadline: "Open Year-Round",
    officialPortal: "https://www.standupmitra.in",
    description:
      "Facilitates bank loans between ₹10 lakh and ₹1 crore to at least one SC/ST borrower and one woman borrower per bank branch for setting up a new enterprise in manufacturing, services, or trading.",
    eligibilityRules: [
      "SC/ST and/or Woman entrepreneurs aged 18 years or above.",
      "Loan available only for greenfield (first-time) projects.",
      "In non-individual enterprises, at least 51% shareholding must be held by SC/ST or woman entrepreneur.",
      "Borrower must not be in default to any bank or financial institution.",
    ],
    applicationSteps: [
      "Register on standupmitra.in or visit any Scheduled Commercial Bank branch.",
      "Prepare a concise project report detailing business plan and costs.",
      "Arrange minimum 10% own margin money (can combine eligible subsidies).",
      "Apply directly online or through Lead District Manager (LDM) handholding.",
    ],
    warningTitle: "Only for Greenfield (New) Businesses",
    warningText:
      "Stand-Up India covers only new greenfield enterprises. Existing business expansions should apply under PM Mudra Yojana instead.",
    warningPlainHi:
      "Yeh loan sirf naye business (greenfield) ke liye hai. Purana business badhane ke liye PM Mudra Yojana dekhein.",
    documents: [
      {
        id: "doc-project-report",
        name: "Business Project Report",
        nameHi: "Project Report",
        description: "Detailed plan showing machinery/setup cost, revenue projection, and loan need.",
        plainExplanation: "Bank ko samjhane ke liye ki aapka naya business kya hai aur kitni kamai hogi.",
        whereToGet: "Self-prepared / StandUp Mitra portal templates",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Aadhaar & PAN Card",
        nameHi: "Aadhaar aur PAN",
        description: "Identity, address, and credit bureau (CIBIL) verification documents.",
        plainExplanation: "Bank aapka KYC aur credit score check karta hai.",
        whereToGet: "UIDAI / NSDL",
        mandatory: true,
      },
      {
        id: "doc-caste-cert",
        name: "Caste Certificate (for SC/ST)",
        nameHi: "Jati Praman Patra",
        description: "Required if applying under SC/ST quota (not required for Women General category).",
        plainExplanation: "SC/ST applicants ko jati praman patra lagana hota hai.",
        whereToGet: "State e-District Portal",
        mandatory: false,
      },
    ],
    tags: ["Loan", "Startup", "Business", "Women", "SC", "ST", "All India"],
  },
  {
    id: "pm-mudra-yojana",
    shortName: "PM Mudra",
    name: "Pradhan Mantri Mudra Yojana (PMMY)",
    ministry: "Ministry of Finance, Government of India",
    level: "Central",
    state: "All India",
    category: "Finance",
    educationLevels: ["Non-Student", "Undergraduate/B.Tech", "Postgraduate"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: null,
    maxIncomeLabel: "No income ceiling",
    benefitAmount: "Up to ₹20 Lakh (Collateral-Free)",
    benefitSummary: "Shishu (≤ ₹50K), Kishor (≤ ₹5L), Tarun (≤ ₹10L), and Tarun Plus (≤ ₹20L) loans.",
    deadline: "Open Year-Round",
    officialPortal: "https://www.udyamimitra.in",
    description:
      "Collateral-free business loans for micro-entrepreneurs, shopkeepers, artisans, transport operators, and small manufacturers without requiring third-party guarantees.",
    eligibilityRules: [
      "Any Indian citizen with a viable non-farm income-generating business plan.",
      "Available for small shops, food stalls, repair services, e-rickshaws, salons, MSMEs, etc.",
      "Tarun Plus (up to ₹20L) is available to entrepreneurs who successfully repaid an earlier Tarun loan.",
    ],
    applicationSteps: [
      "Apply online via JanSamarth / Udyami Mitra portal or at your nearest bank branch.",
      "Select Shishu, Kishor, Tarun, or Tarun Plus tier based on capital need.",
      "Submit KYC, business address proof, and equipment quotations.",
      "Receive Mudra loan card and disbursal directly into business bank account.",
    ],
    warningTitle: "Zero Collateral Required",
    warningText:
      "Under RBI/MUDRA guidelines, banks cannot demand collateral security or third-party guarantor for Mudra loans up to ₹10–20 lakh.",
    warningPlainHi:
      "Mudra loan ke liye koi zameen ya property girvi (collateral) rakhna zaroori nahi hai.",
    documents: [
      {
        id: "doc-aadhaar",
        name: "Aadhaar & PAN Card",
        nameHi: "Aadhaar aur PAN",
        description: "Basic KYC documents of the proprietor or partners.",
        plainExplanation: "Pehchan aur pata verify karne ke liye.",
        whereToGet: "UIDAI / Income Tax",
        mandatory: true,
      },
      {
        id: "doc-udyam",
        name: "Udyam Registration (MSME)",
        nameHi: "Udyam Certificate",
        description: "Free online registration certificate for micro and small businesses.",
        plainExplanation: "udyamregistration.gov.in par bilkul free mein 5 minute mein ban jata hai.",
        whereToGet: "udyamregistration.gov.in",
        mandatory: false,
      },
      {
        id: "doc-npci-passbook",
        name: "6-Month Bank Statement",
        nameHi: "Bank Statement",
        description: "Last 6 months bank statement showing cash flow or business transactions.",
        plainExplanation: "Bank dekhna chahta hai ki account active hai aur transaction regular hain.",
        whereToGet: "Your Bank Branch / Netbanking",
        mandatory: true,
      },
    ],
    tags: ["Loan", "MSME", "Business", "Shopkeeper", "All India", "Finance"],
  },
  {
    id: "pm-vishwakarma",
    shortName: "PM Vishwakarma",
    name: "PM Vishwakarma Yojana",
    ministry: "Ministry of Micro, Small & Medium Enterprises (MSME)",
    level: "Central",
    state: "All India",
    category: "Finance",
    educationLevels: ["Non-Student"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: null,
    maxIncomeLabel: "Traditional artisans (18 trades)",
    benefitAmount: "₹15,000 Toolkit + ₹3L Loan @ 5%",
    benefitSummary: "Free skill training with ₹500/day stipend, ₹15,000 e-voucher toolkit grant, and cheap credit.",
    deadline: "Open Year-Round",
    officialPortal: "https://pmvishwakarma.gov.in",
    description:
      "Comprehensive end-to-end support for 18 traditional artisan and craftsperson trades including carpenters, blacksmiths, potters, tailors, barbers, goldsmiths, masons, and weavers.",
    eligibilityRules: [
      "Working in one of the 18 recognised traditional hand/tool trades.",
      "Minimum age 18 years on date of registration.",
      "Restricted to one member per family.",
      "Must not have taken government self-employment loans (PMEGP/Mudra) in the past 5 years.",
    ],
    applicationSteps: [
      "Visit nearest Common Service Centre (CSC) with Aadhaar and mobile phone.",
      "Complete biometric verification and select your traditional trade.",
      "Verification by Gram Panchayat / Urban Local Body, District, and State Committees.",
      "Receive PM Vishwakarma Digital ID, skill training, ₹15,000 toolkit voucher, and 5% loan.",
    ],
    warningTitle: "Only One Member Per Family",
    warningText:
      "Only one member (husband, wife, and unmarried children count as one family) can register under PM Vishwakarma. Government employees and their families are excluded.",
    warningPlainHi:
      "Ek parivar se sirf ek sadasya hi register kar sakta hai. Sarkari naukri wale parivar eligible nahi hain.",
    documents: [
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card (Mobile Linked)",
        nameHi: "Aadhaar Card",
        description: "Mandatory for biometric registration at CSC.",
        plainExplanation: "CSC par fingerprint/OTP se registration hota hai.",
        whereToGet: "UIDAI",
        mandatory: true,
      },
      {
        id: "doc-ration-card",
        name: "Ration Card / Family Proof",
        nameHi: "Ration Card",
        description: "Used to verify one-member-per-family condition.",
        plainExplanation: "Isse confirm hota hai ki parivar se kisi aur ne form nahi bhara hai.",
        whereToGet: "State Food Portal",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "Bank Account Passbook",
        nameHi: "Bank Passbook",
        description: "Savings account for ₹500/day training stipend and loan transfer.",
        plainExplanation: "Training stipend aur toolkit e-voucher isi se link hote hain.",
        whereToGet: "Your Bank Branch",
        mandatory: true,
      },
    ],
    tags: ["Artisan", "Tailor", "Carpenter", "Toolkit", "Loan", "All India"],
  },
  {
    id: "ignoaps-old-age-pension",
    shortName: "Old Age Pension",
    name: "Indira Gandhi National Old Age Pension (IGNOAPS)",
    ministry: "Ministry of Rural Development (NSAP)",
    level: "Central",
    state: "All India",
    category: "Pension",
    educationLevels: ["Non-Student"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 60000,
    maxIncomeLabel: "BPL / State income ceiling (₹46K–₹60K)",
    benefitAmount: "₹200 – ₹1,000+ / month",
    benefitSummary: "Monthly pension credited directly to bank/post office account (topped up by states).",
    deadline: "Open Year-Round",
    officialPortal: "https://nsap.nic.in",
    description:
      "Social security pension scheme providing guaranteed monthly financial support to senior citizens aged 60 and above from Below Poverty Line (BPL) families.",
    eligibilityRules: [
      "Applicant must be 60 years of age or older.",
      "Must belong to a household living Below the Poverty Line (BPL).",
      "States like UP, Delhi, and Maharashtra add top-up amounts (e.g., ₹1,000/month total in UP).",
    ],
    applicationSteps: [
      "Apply online via UMANG app, NSAP portal, or state pension portal (e.g., sspy-up.gov.in).",
      "Submit age proof, BPL/income certificate, and Aadhaar-linked bank passbook.",
      "Field inquiry conducted by BDO / SDM office.",
      "Monthly pension begins via DBT once approved.",
    ],
    warningTitle: "Annual Life Certificate (Jeevan Pramaan)",
    warningText:
      "Beneficiaries must complete annual e-KYC / Life Certificate verification to prevent uninterrupted pension payments from being paused.",
    warningPlainHi:
      "Har saal e-KYC ya Jeevan Pramaan jama karna zaroori hai, warna monthly pension ruk sakti hai.",
    documents: [
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card (Age ≥ 60)",
        nameHi: "Aadhaar Card",
        description: "Proof of identity and date of birth confirming 60+ age.",
        plainExplanation: "Confirm karta hai ki aavedak ki umr 60 saal ya usse zyada hai.",
        whereToGet: "UIDAI",
        mandatory: true,
      },
      {
        id: "doc-income-cert",
        name: "Income / BPL Certificate",
        nameHi: "Aay / BPL Praman Patra",
        description: "Valid BPL card or tehsil-issued low-income certificate.",
        plainExplanation: "Garibi rekha (BPL) ya state income limit prove karne ke liye.",
        whereToGet: "Tehsil / e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "NPCI-Seeded Bank Passbook",
        nameHi: "DBT Bank Passbook",
        description: "Single savings account (not joint) enabled for DBT credit.",
        plainExplanation: "Pension seedhe senior citizen ke apne account mein har mahine aati hai.",
        whereToGet: "Bank / Post Office",
        mandatory: true,
      },
    ],
    tags: ["Senior Citizen", "Pension", "60+", "Old Age", "BPL", "All India"],
  },
  {
    id: "up-kanya-sumangala-yojana",
    shortName: "Kanya Sumangala",
    name: "Mukhyamantri Kanya Sumangala Yojana (UP)",
    ministry: "Women & Child Development Dept., Govt. of Uttar Pradesh",
    level: "State",
    state: "Uttar Pradesh",
    category: "Women & Child",
    educationLevels: ["School", "Undergraduate/B.Tech"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 300000,
    maxIncomeLabel: "Up to ₹3,00,000 / year",
    benefitAmount: "₹25,000 (in 6 stages)",
    benefitSummary: "Total ₹25,000 grant paid from girl child's birth up to Class 12 & graduation/diploma entry.",
    deadline: "Open Year-Round (Stage-wise windows)",
    officialPortal: "https://mksy.up.gov.in",
    description:
      "Enhanced Uttar Pradesh welfare scheme providing ₹25,000 in 6 milestone stages to promote girl child health, immunisation, school education, and higher studies.",
    eligibilityRules: [
      "Permanent resident of Uttar Pradesh.",
      "Annual family income must not exceed ₹3,00,000.",
      "Maximum two girl children per family (exceptions for twin births).",
      "Stages: ₹5,000 (birth), ₹2,000 (1-yr vaccine), ₹3,000 (Class 1), ₹3,000 (Class 6), ₹5,000 (Class 9), ₹7,000 (Degree/Diploma entry).",
    ],
    applicationSteps: [
      "Register on mksy.up.gov.in using parent mobile number and Aadhaar.",
      "Select the relevant milestone stage (e.g., Birth, Class 1, Class 9, or Degree Admission).",
      "Upload birth/admission proof, income certificate, and mother's/daughter's bank passbook.",
      "District Probation Officer approves and releases DBT amount.",
    ],
    warningTitle: "Bank Account Should Be in Mother's Name (or Girl's)",
    warningText:
      "For minors, the bank account must be in the mother's name (if alive) or father/guardian's, and must be Aadhaar-seeded for DBT.",
    warningPlainHi:
      "Chhoti betiyon ke liye bank account maa ke naam par hona chahiye aur Aadhaar DBT se linked ho.",
    documents: [
      {
        id: "doc-up-domicile",
        name: "UP Domicile Certificate",
        nameHi: "Niwas Praman Patra",
        description: "Proof that family is a permanent resident of Uttar Pradesh.",
        plainExplanation: "Sirf UP niwasi parivaron ko iska labh milta hai.",
        whereToGet: "UP e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-income-cert",
        name: "Income Certificate (≤ ₹3L)",
        nameHi: "Aay Praman Patra",
        description: "Annual family income must not exceed ₹3 lakh.",
        plainExplanation: "Parivar ki saalana aay ₹3 lakh se kam honi chahiye.",
        whereToGet: "UP e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-bonafide",
        name: "Birth / School Admission Proof",
        nameHi: "School / Janam Proof",
        description: "Stage-appropriate certificate (birth cert, vaccination card, or school/college entry proof).",
        plainExplanation: "Jis stage (1st, 6th, 9th ya Graduation) ke liye apply kar rahe hain uska proof.",
        whereToGet: "Hospital / School / College",
        mandatory: true,
      },
      {
        id: "doc-npci-passbook",
        name: "NPCI-Linked Bank Passbook",
        nameHi: "Bank Passbook",
        description: "Aadhaar-seeded savings account of mother or adult girl student.",
        plainExplanation: "DBT se seedha ₹25,000 ki stage-wise kist account mein aati hai.",
        whereToGet: "Bank Branch",
        mandatory: true,
      },
    ],
    genderFocus: "Female",
    tags: ["UP", "Girl Child", "Women", "Education", "₹25000", "DBT"],
  },
  {
    id: "up-mukhyamantri-abhyudaya",
    shortName: "Abhyudaya Coaching",
    name: "Mukhyamantri Abhyudaya Yojana (UP)",
    ministry: "Social Welfare Department, Government of Uttar Pradesh",
    level: "State",
    state: "Uttar Pradesh",
    category: "Scholarship",
    educationLevels: ["School", "Undergraduate/B.Tech", "Postgraduate"],
    socialCategories: ["General", "OBC", "SC", "ST", "EWS"],
    maxIncome: 800000,
    maxIncomeLabel: "Open to all eligible UP students (Free Coaching)",
    benefitAmount: "Free IAS / PCS / JEE / NEET Coaching",
    benefitSummary: "Zero-cost hybrid coaching mentored by IAS, IPS, PCS officers plus free study material.",
    deadline: "August 2026 – January 2027 (District batch cycles)",
    officialPortal: "https://abhyuday.up.gov.in",
    description:
      "State-wide free competitive exam coaching initiative in all 75 districts of Uttar Pradesh preparing students for UPSC, UPPSC, JEE, NEET, NDA, CDS, and SSC examinations.",
    eligibilityRules: [
      "Permanent resident of Uttar Pradesh.",
      "Class 12 / Graduation appearing or passed depending on target exam (JEE/NEET vs UPSC/PCS).",
      "Open across all social categories with district-level screening test for offline classroom seats.",
    ],
    applicationSteps: [
      "Visit abhyuday.up.gov.in or your District Social Welfare Office.",
      "Select target exam (UPSC, UPPSC, JEE, NEET, NDA, CDS, etc.) and home district.",
      "Register with Aadhaar, email, mobile, and academic details.",
      "Attend online portal lectures immediately or appear for offline batch screening test.",
    ],
    warningTitle: "Offline Seats Require Screening & Attendance",
    warningText:
      "While online video lectures and PDF notes are open to every registered UP student, physical classroom seats at district centres require clearing a merit screening test.",
    warningPlainHi:
      "Online classes sabke liye free hain, lekin offline classroom seat ke liye chhota sa district test dena hota hai.",
    documents: [
      {
        id: "doc-up-domicile",
        name: "UP Domicile Proof",
        nameHi: "Niwas Praman Patra",
        description: "Confirms Uttar Pradesh residency for district batch allocation.",
        plainExplanation: "Apne district ke Abhyudaya centre mein seat lene ke liye.",
        whereToGet: "UP e-District Portal",
        mandatory: true,
      },
      {
        id: "doc-aadhaar",
        name: "Aadhaar Card",
        nameHi: "Aadhaar Card",
        description: "Student identity verification for portal registration.",
        plainExplanation: "Online login aur screening exam admit card ke liye.",
        whereToGet: "UIDAI",
        mandatory: true,
      },
      {
        id: "doc-bonafide",
        name: "Latest Marksheet",
        nameHi: "10th / 12th / Graduation Marksheet",
        description: "Academic eligibility proof for chosen competitive exam.",
        plainExplanation: "JEE/NEET ke liye Class 10/11 aur UPSC/PCS ke liye Graduation proof.",
        whereToGet: "DigiLocker / Board / University",
        mandatory: true,
      },
    ],
    tags: ["UP", "Free Coaching", "UPSC", "JEE", "NEET", "Student", "PCS"],
  },
];

export const SCHEMES: Scheme[] = [...CORE_SCHEMES, ...INDIA_ALL_STATES_SCHEMES];

export function filterSchemes(schemes: Scheme[], filters: SchemeFilters): Scheme[] {
  return schemes.filter((scheme) => {
    if (filters.state && filters.state !== "All") {
      if (filters.state === "All India") {
        if (scheme.state !== "All India") return false;
      } else {
        // Show both matching state schemes and All India schemes
        if (scheme.state !== filters.state && scheme.state !== "All India") return false;
      }
    }

    if (filters.category && filters.category !== "All") {
      if (scheme.category !== filters.category) return false;
    }

    if (filters.educationLevel && filters.educationLevel !== "All") {
      if (!scheme.educationLevels.includes(filters.educationLevel as Scheme["educationLevels"][number])) {
        return false;
      }
    }

    if (filters.socialCategory && filters.socialCategory !== "All") {
      if (
        !scheme.socialCategories.includes("All") &&
        !scheme.socialCategories.includes(filters.socialCategory as Scheme["socialCategories"][number])
      ) {
        return false;
      }
    }

    if (filters.maxIncome && filters.maxIncome !== "any") {
      const userIncomeLimit = Number(filters.maxIncome);
      if (!Number.isNaN(userIncomeLimit) && scheme.maxIncome !== null) {
        if (scheme.maxIncome < userIncomeLimit) {
          // Wait: a scheme with cap ₹2L is NOT eligible if user's income is ₹5L,
          // so when user chooses "< ₹2L" they want schemes whose cap is >= 2L OR null (any).
          // Actually let's check both interpretations:
          // Usually "maxIncome filter = ₹2.5L" means "show schemes eligible for someone earning up to ₹2.5L".
          // If scheme allows up to ₹2L, someone earning ₹2.5L doesn't qualify; wait if someone says "My income is under 2L",
          // ALL schemes with cap >= 2L (including ₹2.5L, ₹4.5L, ₹8L, null) ARE eligible!
          return false;
        }
      }
    }

    if (filters.query && filters.query.trim() !== "") {
      const q = filters.query.trim().toLowerCase();
      const hay = [
        scheme.name,
        scheme.shortName,
        scheme.ministry,
        scheme.state,
        scheme.category,
        scheme.description,
        scheme.benefitAmount,
        ...scheme.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function getSchemeById(id: string): Scheme | undefined {
  return SCHEMES.find((s) => s.id === id);
}
