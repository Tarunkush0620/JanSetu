"""In-memory index over all 4,693 Indian government schemes + flagship aliases for <5ms voice tool reads."""

from __future__ import annotations

import difflib
import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

SCHEMES_PATH = Path(__file__).resolve().parent.parent / "public" / "data" / "schemes.json"

HINDI_TERM_MAP: dict[str, str] = {
    "यूपी": "uttar pradesh",
    "उत्तर": "uttar",
    "प्रदेश": "pradesh",
    "पीएम": "pm",
    "प्रधानमंत्री": "pradhan mantri",
    "योजना": "yojana",
    "स्कीम": "scheme",
    "स्कॉलरशिप": "scholarship",
    "छात्रवृत्ति": "scholarship",
    "किसान": "kisan",
    "खेती": "agriculture farmer",
    "आवास": "awas housing",
    "घर": "housing awas",
    "मकान": "housing awas",
    "पेंशन": "pension",
    "वृद्धावस्था": "old age pension",
    "स्वास्थ्य": "health",
    "इलाज": "health ayushman",
    "आयुष्मान": "ayushman",
    "बीमा": "insurance",
    "मुद्रा": "mudra",
    "विश्वकर्मा": "vishwakarma",
    "सुकन्या": "sukanya",
    "समृद्धि": "samriddhi",
    "प्रगति": "pragati",
    "अभ्युदय": "abhyudaya",
    "कन्या": "kanya",
    "सुमंगला": "sumangala",
    "कमल": "kamal",
    "कुसुम": "kusum",
    "उज्ज्वला": "ujjwala",
    "सूर्य": "surya",
    "महिला": "women",
    "लड़की": "girl",
    "बेटी": "girl",
    "बालिका": "girl",
    "शिक्षा": "education",
    "पढ़ाई": "education",
    "लोन": "loan",
    "ऋण": "loan",
    "रोजगार": "employment",
    "नौकरी": "employment",
    "गुजरात": "gujarat",
    "बिहार": "bihar",
    "महाराष्ट्र": "maharashtra",
    "दिल्ली": "delhi",
    "राजस्थान": "rajasthan",
    "कर्नाटक": "karnataka",
    "तमिलनाडु": "tamil nadu",
    "बंगाल": "west bengal",
}

FILLER_WORDS = {
    "yojana", "scheme", "schemes", "pm", "pradhan", "mantri", "the", "of",
    "for", "and", "in", "ke", "baare", "mein", "batao", "dikhao", "kholo",
    "mujhe", "tell", "me", "about", "show", "open", "yojna", "national",
    "india", "indian", "govt", "government", "sarkari", "pradhanmantri",
}

# Instant exact shortcuts for flagship schemes across Hindi/Hinglish/English
FLAGSHIP_ALIASES: dict[str, dict[str, Any]] = {
    "up-post-matric-scholarship": {
        "id": "up-post-matric-scholarship",
        "name": "UP Post-Matric Scholarship",
        "stateDisplay": "Uttar Pradesh",
        "state": ["Uttar Pradesh"],
        "category": "Scholarship",
        "benefitShort": "Full tuition & fee reimbursement for UP students (income < ₹2L–₹2.5L)",
        "documents": ["Aadhaar Card", "Income Certificate", "UP Domicile", "Caste Certificate", "Bonafide Student Certificate", "NPCI-Linked Bank Passbook"],
        "officialUrl": "https://scholarship.up.gov.in/",
        "aliases": ["up post matric", "up scholarship", "uttar pradesh scholarship", "up chhatravritti", "post matric up", "up post-matric"],
    },
    "nsp-central-sector": {
        "id": "nsp-central-sector",
        "name": "Central Sector Scheme of Scholarship (NSP)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Scholarship",
        "benefitShort": "₹12,000/yr (UG) to ₹20,000/yr (PG) for top 20 percentile students",
        "documents": ["Aadhaar Card", "Class 12 Marksheet", "Income Certificate", "Bonafide Certificate", "Bank Passbook"],
        "officialUrl": "https://scholarships.gov.in/",
        "aliases": ["central sector scholarship", "nsp scholarship", "nsp central sector", "central sector"],
    },
    "pragati-scholarship-girls": {
        "id": "pragati-scholarship-girls",
        "name": "Pragati Scholarship for Girls (AICTE)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Scholarship",
        "benefitShort": "₹50,000 per year for girl students in technical diploma/degree courses",
        "documents": ["Aadhaar Card", "Admission Letter", "Income Certificate", "10th/12th Marksheet", "Bank Passbook"],
        "officialUrl": "https://www.aicte-india.org/",
        "aliases": ["pragati scholarship", "aicte pragati", "girls scholarship aicte", "pragati"],
    },
    "nmms-scholarship": {
        "id": "nmms-scholarship",
        "name": "National Means-cum-Merit Scholarship (NMMS)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Scholarship",
        "benefitShort": "₹12,000 per year for Class 9–12 meritorious students",
        "documents": ["Aadhaar Card", "Class 8 Marksheet", "Income Certificate", "Bank Passbook"],
        "officialUrl": "https://scholarships.gov.in/",
        "aliases": ["nmms", "nmms scholarship", "means cum merit"],
    },
    "pm-kisan-samman-nidhi": {
        "id": "pm-kisan-samman-nidhi",
        "name": "PM-KISAN Samman Nidhi",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Agriculture",
        "benefitShort": "₹6,000 per year in 3 installments of ₹2,000 directly to farmer bank accounts",
        "documents": ["Aadhaar Card", "Land Records (Khatauni)", "NPCI-Linked Bank Passbook", "e-KYC OTP"],
        "officialUrl": "https://pmkisan.gov.in/",
        "aliases": ["pm kisan", "pm-kisan", "kisan samman", "kisan yojana", "kisan nidhi", "pm kisan samman nidhi"],
    },
    "ayushman-bharat-pmjay": {
        "id": "ayushman-bharat-pmjay",
        "name": "Ayushman Bharat (PM-JAY)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Healthcare",
        "benefitShort": "₹5 lakh per family per year cashless hospital cover",
        "documents": ["Aadhaar Card", "Ration Card / SECC ID", "Family Photo"],
        "officialUrl": "https://pmjay.gov.in/",
        "aliases": ["ayushman bharat", "ayushman", "pm jay", "pm-jay", "pmjay", "ayushman card", "health card"],
    },
    "pm-awas-yojana": {
        "id": "pm-awas-yojana",
        "name": "Pradhan Mantri Awas Yojana (PMAY)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Housing",
        "benefitShort": "₹1.2L (Gramin) to ₹2.5L (Urban) financial support for pucca housing",
        "documents": ["Aadhaar Card", "Income Proof", "Bank Account", "Land/House Declaration"],
        "officialUrl": "https://pmaymis.gov.in/",
        "aliases": ["pm awas", "pmay", "awas yojana", "pradhan mantri awas", "housing scheme"],
    },
    "sukanya-samriddhi-yojana": {
        "id": "sukanya-samriddhi-yojana",
        "name": "Sukanya Samriddhi Yojana (SSY)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Women & Child",
        "benefitShort": "8.2% p.a. tax-free government savings account for girl children under 10",
        "documents": ["Girl Child Birth Certificate", "Parent Aadhaar & PAN", "Address Proof"],
        "officialUrl": "https://www.indiapost.gov.in/",
        "aliases": ["sukanya samriddhi", "sukanya", "ssy", "beti savings"],
    },
    "pm-mudra-yojana": {
        "id": "pm-mudra-yojana",
        "name": "PM Mudra Yojana (PMMY)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Finance",
        "benefitShort": "Collateral-free business loans up to ₹20 lakh (Shishu, Kishor, Tarun, Tarun Plus)",
        "documents": ["Aadhaar Card", "PAN Card", "Business Plan / Proof", "Bank Statement"],
        "officialUrl": "https://www.mudra.org.in/",
        "aliases": ["pm mudra", "mudra loan", "mudra yojana", "pmmy", "mudra"],
    },
    "pm-vishwakarma": {
        "id": "pm-vishwakarma",
        "name": "PM Vishwakarma Yojana",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Finance",
        "benefitShort": "₹15,000 toolkit grant + skill stipend + collateral-free loan up to ₹3 lakh",
        "documents": ["Aadhaar Card", "Mobile Linked to Aadhaar", "Ration Card", "Bank Passbook"],
        "officialUrl": "https://pmvishwakarma.gov.in/",
        "aliases": ["pm vishwakarma", "vishwakarma", "vishwakarma yojana", "artisan scheme"],
    },
    "stand-up-india": {
        "id": "stand-up-india",
        "name": "Stand-Up India Scheme",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Finance",
        "benefitShort": "Bank loans from ₹10 lakh to ₹1 crore for SC/ST and women entrepreneurs",
        "documents": ["Aadhaar Card", "PAN Card", "Category Certificate (SC/ST)", "Business Project Report"],
        "officialUrl": "https://www.standupmitra.in/",
        "aliases": ["stand up india", "stand-up india", "standup india"],
    },
    "ignoaps-old-age-pension": {
        "id": "ignoaps-old-age-pension",
        "name": "National Old Age Pension Scheme (IGNOAPS)",
        "stateDisplay": "All India",
        "state": ["All India"],
        "category": "Social Welfare",
        "benefitShort": "Monthly pension for BPL senior citizens aged 60+ (higher for 80+)",
        "documents": ["Aadhaar Card", "Age Proof", "BPL Card", "Bank Passbook"],
        "officialUrl": "https://nsap.nic.in/",
        "aliases": ["old age pension", "ignoaps", "vriddhavastha pension", "senior citizen pension", "pension yojana"],
    },
    "up-kanya-sumangala-yojana": {
        "id": "up-kanya-sumangala-yojana",
        "name": "UP Kanya Sumangala Yojana",
        "stateDisplay": "Uttar Pradesh",
        "state": ["Uttar Pradesh"],
        "category": "Women & Child",
        "benefitShort": "₹25,000 total financial assistance in 6 stages from birth to graduation",
        "documents": ["UP Domicile", "Birth Certificate", "Income Certificate (< ₹3L)", "Aadhaar Card", "Bank Passbook"],
        "officialUrl": "https://mksy.up.gov.in/",
        "aliases": ["kanya sumangala", "up kanya sumangala", "mksy"],
    },
    "up-mukhyamantri-abhyudaya": {
        "id": "up-mukhyamantri-abhyudaya",
        "name": "Mukhyamantri Abhyudaya Yojana (UP)",
        "stateDisplay": "Uttar Pradesh",
        "state": ["Uttar Pradesh"],
        "category": "Scholarship",
        "benefitShort": "Free coaching for UPSC, UPPSC, JEE, NEET, NDA & CDS exams for UP youth",
        "documents": ["Aadhaar Card", "UP Domicile", "Academic Marksheets", "Passport Photo"],
        "officialUrl": "https://abhyuday.up.gov.in/",
        "aliases": ["abhyudaya", "abhyudaya coaching", "mukhyamantri abhyudaya", "free coaching up"],
    },
}

JARGON: dict[str, str] = {
    "npci": (
        "NPCI Aadhaar Seeding means mapping your Aadhaar to one chosen bank account in "
        "NPCI's central DBT database. Giving only an Aadhaar copy at the bank is not enough; "
        "ask the bank branch to enable the Aadhaar Seeding DBT Mapper."
    ),
    "dbt": (
        "DBT means Direct Benefit Transfer: government scholarships, subsidies, and pensions "
        "go straight into your Aadhaar-seeded bank account via PFMS with no middlemen."
    ),
    "ekyc": (
        "e-KYC is paperless identity verification using Aadhaar OTP or fingerprint biometrics "
        "at a Common Service Centre. It is mandatory for PM-KISAN and NSP scholarships."
    ),
    "domicile": (
        "Domicile Certificate (Niwas Praman Patra) proves permanent residence in your state. "
        "You can get it online from your state e-District portal or Tehsil."
    ),
    "income": (
        "Income Certificate (Aay Praman Patra) is issued by Tehsil or e-District and proves "
        "your family's total annual income is within the scheme limit."
    ),
    "bonafide": (
        "Bonafide Student Certificate is an official signed letter from your school or college "
        "confirming you are currently enrolled in that course and academic year."
    ),
    "pfms": (
        "PFMS is the Public Financial Management System that tracks and disburses government "
        "DBT payments straight into beneficiary bank accounts."
    ),
}


def _normalize_query(q: str) -> str:
    tokens = re.findall(r"[^\s,.;:!?()]+", q.strip().lower())
    out: list[str] = []
    for raw in tokens:
        mapped = HINDI_TERM_MAP.get(raw)
        if mapped:
            out.extend(mapped.split())
        else:
            out.append(raw)
    return " ".join(out)


def _normalize_state(state: str) -> str:
    s = state.strip()
    low = s.lower()
    if s in ("यूपी", "यू.पी.") or low in ("up", "u.p.", "uttarpradesh"):
        return "Uttar Pradesh"
    if s in ("एमपी",) or low in ("mp", "m.p."):
        return "Madhya Pradesh"
    if low in ("all", "any", ""):
        return ""
    norm = _normalize_query(s)
    return norm.title() if s in HINDI_TERM_MAP else s


@dataclass(frozen=True, slots=True)
class SchemeEntry:
    raw: dict[str, Any]
    name_low: str
    haystack: str
    states_low: tuple[str, ...]
    category_low: str
    gender_low: str
    castes_low: frozenset[str]
    residence_low: str
    max_income: float | None
    min_age: float | None
    max_age: float | None


class SchemesIndex:
    def __init__(self, path: Path = SCHEMES_PATH) -> None:
        self.entries: list[SchemeEntry] = []
        self.by_category: dict[str, list[SchemeEntry]] = {}
        self.by_state: dict[str, list[SchemeEntry]] = {}
        self.by_id: dict[str, dict[str, Any]] = {}
        self.alias_index: list[tuple[str, dict[str, Any]]] = []
        self.total = 0
        self.load(path)

    def load(self, path: Path) -> None:
        entries: list[SchemeEntry] = []
        by_category: dict[str, list[SchemeEntry]] = {}
        by_state: dict[str, list[SchemeEntry]] = {}
        by_id: dict[str, dict[str, Any]] = {}
        alias_index: list[tuple[str, dict[str, Any]]] = []

        # 1. Seed flagship curated schemes + aliases first
        for sid, flag in FLAGSHIP_ALIASES.items():
            by_id[sid] = flag
            for al in flag["aliases"]:
                alias_index.append((al.lower(), flag))

        # 2. Load full 4,693-scheme dataset with pre-parsed filter fields for <3ms searches
        if path.exists():
            data = json.loads(path.read_text(encoding="utf-8"))
            for row in data:
                sid = str(row.get("id") or "")
                if not sid:
                    continue
                by_id[sid] = row
                name_low = str(row.get("name", "")).lower()
                states_low = tuple(str(x).lower() for x in (row.get("state") or []))
                category_low = str(row.get("category", "")).lower()
                gender_low = str(row.get("gender", "all")).lower()
                castes_low = frozenset(str(c).lower() for c in (row.get("caste") or ["All"]))
                residence_low = str(row.get("residence", "both")).lower()
                mi = row.get("maxIncome")
                min_a = row.get("minAge")
                max_a = row.get("maxAge")
                hay = " ".join(
                    [
                        name_low,
                        category_low,
                        " ".join(row.get("rawCategories") or []),
                        str(row.get("stateDisplay", "")),
                        " ".join(states_low),
                        str(row.get("ministry", "")),
                        str(row.get("benefitShort", "")),
                    ]
                ).lower()
                entry = SchemeEntry(
                    raw=row,
                    name_low=name_low,
                    haystack=hay,
                    states_low=states_low,
                    category_low=category_low,
                    gender_low=gender_low,
                    castes_low=castes_low,
                    residence_low=residence_low,
                    max_income=float(mi) if isinstance(mi, (int, float)) else None,
                    min_age=float(min_a) if isinstance(min_a, (int, float)) else None,
                    max_age=float(max_a) if isinstance(max_a, (int, float)) else None,
                )
                entries.append(entry)
                by_category.setdefault(category_low, []).append(entry)
                for st_key in states_low:
                    by_state.setdefault(st_key, []).append(entry)

        self.entries = entries
        self.by_category = by_category
        self.by_state = by_state
        self.by_id = by_id
        self.alias_index = alias_index
        self.total = len(entries)

    def search(
        self,
        *,
        state: str = "",
        category: str = "",
        gender: str = "",
        caste: str = "",
        max_income: int | None = None,
        age: int | None = None,
        residence: str = "",
        query: str = "",
        limit: int = 5,
    ) -> tuple[int, list[dict[str, Any]]]:
        st = _normalize_state(state).lower()
        cat = category.strip().lower()
        gen = gender.strip().lower()
        cst = caste.strip().lower()
        res = residence.strip().lower()
        raw_tokens = [t for t in _normalize_query(query).split() if t]
        tokens = [t for t in raw_tokens if t not in FILLER_WORDS] or raw_tokens

        # Narrow candidate pool via pre-indexed category or state buckets (<2ms!)
        use_cat = bool(cat and cat not in ("all", "any"))
        use_st = bool(st and st not in ("all", "any"))
        use_gen = bool(gen and gen not in ("all", "any"))
        use_cst = bool(cst and cst not in ("all", "any"))
        use_res = bool(res and res not in ("both", "all", "any"))

        if use_cat:
            pool = self.by_category.get(cat, [])
        elif use_st:
            if st == "all india":
                pool = self.by_state.get("all india", [])
            else:
                # Preserve uniqueness across state + all-india schemes
                seen_ids: set[int] = set()
                pool = []
                for e in self.by_state.get(st, ()):
                    eid = id(e)
                    if eid not in seen_ids:
                        seen_ids.add(eid)
                        pool.append(e)
                for e in self.by_state.get("all india", ()):
                    eid = id(e)
                    if eid not in seen_ids:
                        seen_ids.add(eid)
                        pool.append(e)
            use_st = False  # Already filtered by index
        else:
            pool = self.entries

        scored: list[tuple[int, dict[str, Any]]] = []
        for entry in pool:
            if use_st:
                if st == "all india":
                    if "all india" not in entry.states_low:
                        continue
                elif st not in entry.states_low and "all india" not in entry.states_low:
                    continue

            if use_gen and entry.gender_low != "all" and entry.gender_low != gen:
                continue

            if use_cst and "all" not in entry.castes_low and cst not in entry.castes_low:
                continue

            if max_income is not None and entry.max_income is not None and entry.max_income < max_income:
                continue

            if age is not None:
                if entry.min_age is not None and age < entry.min_age:
                    continue
                if entry.max_age is not None and age > entry.max_age:
                    continue

            if use_res and entry.residence_low != "both" and entry.residence_low != res:
                continue

            score = 0
            if tokens:
                all_hit = True
                for tok in tokens:
                    if tok in entry.name_low:
                        score += 5
                    elif tok in entry.haystack:
                        score += 2
                    else:
                        all_hit = False
                        break
                if not all_hit:
                    continue
            scored.append((score, entry.raw))

        if tokens and scored:
            scored.sort(key=lambda x: x[0], reverse=True)

        return len(scored), [s for _, s in scored[:limit]]

    def find_one(self, query_or_id: str) -> dict[str, Any] | None:
        raw_key = query_or_id.strip().lower()
        if not raw_key:
            return None

        # 1. Exact ID match (covers all 4,693 schemes + 14 flagships)
        if raw_key in self.by_id:
            return self.by_id[raw_key]

        norm = _normalize_query(raw_key)

        # 2. Exact/substring flagship alias match (fast & accurate for Hindi/Hinglish!)
        for alias, scheme in self.alias_index:
            if alias in norm or norm in alias:
                return scheme

        # 3. Direct substring match on all 4,693 scheme names
        tokens = [t for t in norm.split() if t not in FILLER_WORDS] or norm.split()
        best: tuple[float, dict[str, Any]] | None = None
        for entry in self.entries:
            if norm and norm in entry.name_low:
                return entry.raw
            hits = sum(1 for t in tokens if t in entry.name_low)
            hay_hits = sum(1 for t in tokens if t in entry.haystack) if hits < len(tokens) else hits
            if hits == 0 and hay_hits < len(tokens):
                continue
            score = (hits * 1.0 + (hay_hits - hits) * 0.55) / max(len(tokens), 1)
            # Small bonus when all tokens hit
            if hits == len(tokens):
                score += 0.5
            elif hay_hits == len(tokens):
                score += 0.25
            # Prefer concise titles (closer match to spoken query)
            score -= min(len(entry.name_low), 120) * 0.001
            if best is None or score > best[0]:
                best = (score, entry.raw)

        if best and best[0] >= 0.75:
            return best[1]

        # 4. Phonetic / typo fuzzy fallback across flagship aliases (e.g. "pm kamal" -> PM-KISAN!)
        alias_keys = [a for a, _ in self.alias_index]
        close = difflib.get_close_matches(norm, alias_keys, n=1, cutoff=0.76)
        if close:
            for a, sch in self.alias_index:
                if a == close[0]:
                    return sch

        # 5. Last resort: return strong partial hit from full 4,693 list
        if best and best[0] >= 0.5:
            return best[1]

        return None


def explain_jargon_term(term: str) -> str:
    low = term.strip().lower()
    for key, text in JARGON.items():
        if key in low or low in key:
            return text
    return (
        "Common Indian scheme terms include NPCI Aadhaar Seeding (DBT bank mapping), "
        "DBT (direct bank transfer), e-KYC (OTP/biometric ID check), Domicile (state residence proof), "
        "Income Certificate, and Bonafide Student Certificate."
    )
