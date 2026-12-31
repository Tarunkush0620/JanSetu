export interface JargonItem {
  term: string;
  hindiTitle: string;
  shortDef: string;
  hinglishExplain: string;
}

export const CIVIC_JARGON: JargonItem[] = [
  {
    term: "NPCI Aadhaar Seeding",
    hindiTitle: "NPCI Aadhaar Mapper",
    shortDef:
      "Mapping your Aadhaar number to one chosen bank account inside NPCI's central DBT database so government subsidies land reliably.",
    hinglishExplain:
      "Sirf bank mein Aadhaar copy dena kaafi nahi hota. Bank se 'NPCI DBT Seeding' form bharwana padta hai taaki sarkar ka paisa seedha usi account mein aaye.",
  },
  {
    term: "DBT (Direct Benefit Transfer)",
    hindiTitle: "Seedha Bank Transfer",
    shortDef:
      "Government transfers scholarships, subsidies, and pensions straight into the beneficiary's bank account with zero middlemen.",
    hinglishExplain:
      "Sarkar beech ke kisi vyakti ke bina, PFMS ke zariye paisa seedha aapke Aadhaar-seeded bank account mein bhejti hai.",
  },
  {
    term: "Bonafide Student Certificate",
    hindiTitle: "College Satyaapan Patra",
    shortDef:
      "Official letter from your school or college confirming you are currently enrolled in a specific course and academic year.",
    hinglishExplain:
      "Yeh college ka signed letter hai jo confirm karta hai ki aap abhi us course aur semester mein regular student hain.",
  },
  {
    term: "e-KYC",
    hindiTitle: "Digital Pehchan Jaanch",
    shortDef:
      "Instant paperless identity check using Aadhaar OTP or fingerprint biometrics at a CSC centre.",
    hinglishExplain:
      "Mobile OTP ya CSC par angutha lagakar online identity verify karna. PM-KISAN aur NSP ke liye yeh zaroori hai.",
  },
  {
    term: "Domicile Certificate",
    hindiTitle: "Niwas Praman Patra",
    shortDef:
      "State-issued proof that you are a permanent resident of that state, required for state scholarships like UP Post-Matric.",
    hinglishExplain:
      "Yeh batata hai ki aap kis rajya ke sthayi niwasi hain. State schemes ke liye e-District portal se banta hai.",
  },
  {
    term: "Income Certificate",
    hindiTitle: "Aay Praman Patra",
    shortDef:
      "Official Tehsil/e-District certificate stating your family's total annual income from all sources.",
    hinglishExplain:
      "Tehsil se banta hai aur batata hai ki parivar ki saalana kamai scholarship ki limit ke andar hai ya nahi.",
  },
];
