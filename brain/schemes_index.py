"""In-memory index over all 4,693 Indian government schemes for <5ms voice tool reads."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

SCHEMES_PATH = Path(__file__).resolve().parent.parent / "public" / "data" / "schemes.json"

HINDI_TERM_MAP: dict[str, str] = {
    "यूपी": "uttar pradesh",
    "उत्तर": "uttar",
    "प्रदेश": "pradesh",
    "स्कॉलरशिप": "scholarship",
    "छात्रवृत्ति": "scholarship",
    "किसान": "kisan farmer",
    "खेती": "agriculture farmer",
    "आवास": "housing awas",
    "घर": "housing",
    "मकान": "housing",
    "पेंशन": "pension",
    "वृद्धावस्था": "old age pension",
    "स्वास्थ्य": "health",
    "इलाज": "health ayushman",
    "बीमा": "insurance",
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

def _normalize_query(q: str) -> str:
    parts: list[str] = []
    for raw in q.strip().lower().split():
        mapped = HINDI_TERM_MAP.get(raw)
        if mapped:
            parts.append(mapped)
        else:
            parts.append(raw)
    return " ".join(parts)

def _normalize_state(state: str) -> str:
    s = state.strip()
    if s in ("यूपी", "यू.पी.", "up", "UP"):
        return "Uttar Pradesh"
    if s in ("एमपी", "mp", "MP"):
        return "Madhya Pradesh"
    return HINDI_TERM_MAP.get(s, s).title() if s in HINDI_TERM_MAP else s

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


@dataclass(frozen=True)
class SchemeEntry:
    raw: dict[str, Any]
    haystack: str


class SchemesIndex:
    def __init__(self, path: Path = SCHEMES_PATH) -> None:
        self.entries: list[SchemeEntry] = []
        self.by_id: dict[str, dict[str, Any]] = {}
        self.total = 0
        self.load(path)

    def load(self, path: Path) -> None:
        if not path.exists():
            return
        data = json.loads(path.read_text(encoding="utf-8"))
        entries: list[SchemeEntry] = []
        by_id: dict[str, dict[str, Any]] = {}
        for row in data:
            sid = str(row.get("id") or "")
            if not sid:
                continue
            by_id[sid] = row
            hay = " ".join(
                [
                    str(row.get("name", "")),
                    str(row.get("category", "")),
                    " ".join(row.get("rawCategories") or []),
                    str(row.get("stateDisplay", "")),
                    " ".join(row.get("state") or []),
                    str(row.get("ministry", "")),
                    str(row.get("benefitShort", "")),
                    str(row.get("description", ""))[:260],
                ]
            ).lower()
            entries.append(SchemeEntry(raw=row, haystack=hay))
        self.entries = entries
        self.by_id = by_id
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
        st = _normalize_state(state)
        cat = category.strip().lower()
        gen = gender.strip().lower()
        cst = caste.strip().lower()
        res = residence.strip().lower()
        tokens = [t for t in _normalize_query(query).split() if t]

        matched: list[dict[str, Any]] = []
        for entry in self.entries:
            s = entry.raw

            if st and st.lower() not in ("all", "any"):
                states = s.get("state") or []
                if st.lower() == "all india":
                    if "All India" not in states:
                        continue
                else:
                    if not any(x.lower() == st.lower() for x in states) and "All India" not in states:
                        continue

            if cat and cat not in ("all", "any"):
                if str(s.get("category", "")).lower() != cat:
                    continue

            if gen and gen not in ("all", "any"):
                sg = str(s.get("gender", "all")).lower()
                if sg != "all" and sg != gen:
                    continue

            if cst and cst not in ("all", "any"):
                scastes = [str(c).lower() for c in (s.get("caste") or ["All"])]
                if "all" not in scastes and cst not in scastes:
                    continue

            if max_income is not None:
                s_max = s.get("maxIncome")
                if isinstance(s_max, (int, float)) and s_max < max_income:
                    continue

            if age is not None:
                min_a = s.get("minAge")
                max_a = s.get("maxAge")
                if isinstance(min_a, (int, float)) and age < min_a:
                    continue
                if isinstance(max_a, (int, float)) and age > max_a:
                    continue

            if res and res not in ("both", "all", "any"):
                sr = str(s.get("residence", "both")).lower()
                if sr != "both" and sr != res:
                    continue

            if tokens and not all(tok in entry.haystack for tok in tokens):
                continue

            matched.append(s)

        return len(matched), matched[:limit]

    def find_one(self, query_or_id: str) -> dict[str, Any] | None:
        key = query_or_id.strip().lower()
        if key in self.by_id:
            return self.by_id[key]
        # Fuzzy name match
        for entry in self.entries:
            if key in str(entry.raw.get("name", "")).lower():
                return entry.raw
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
