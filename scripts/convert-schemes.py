import csv
import html
import json
import re
import sys
from collections import Counter
from pathlib import Path

csv.field_size_limit(sys.maxsize if hasattr(sys, "maxsize") else 2**31 - 1)

SRC = Path(r"C:\Users\tarun\.gemini\antigravity\brain\7cff0c5a-12e2-4386-aa78-b277f141d7cd\scratch\Schemes.csv")
OUT_SCHEMES = Path(r"c:\Users\tarun\OneDrive\Desktop\JanSetu\public\data\schemes.json")
OUT_META = Path(r"c:\Users\tarun\OneDrive\Desktop\JanSetu\public\data\schemes-meta.json")

CANONICAL_STATES = {
    "andaman and nicobar": "Andaman and Nicobar Islands",
    "andaman & nicobar": "Andaman and Nicobar Islands",
    "andaman and nicobar islands": "Andaman and Nicobar Islands",
    "andhra pradesh": "Andhra Pradesh",
    "arunachal pradesh": "Arunachal Pradesh",
    "assam": "Assam",
    "bihar": "Bihar",
    "chandigarh": "Chandigarh",
    "chhattisgarh": "Chhattisgarh",
    "dadra and nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
    "dadra and nagar haveli and daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
    "delhi": "Delhi",
    "nct of delhi": "Delhi",
    "goa": "Goa",
    "gujarat": "Gujarat",
    "haryana": "Haryana",
    "himachal pradesh": "Himachal Pradesh",
    "jammu and kashmir": "Jammu and Kashmir",
    "jammu & kashmir": "Jammu and Kashmir",
    "jharkhand": "Jharkhand",
    "karnataka": "Karnataka",
    "kerala": "Kerala",
    "ladakh": "Ladakh",
    "lakshadweep": "Lakshadweep",
    "madhya pradesh": "Madhya Pradesh",
    "maharashtra": "Maharashtra",
    "manipur": "Manipur",
    "meghalaya": "Meghalaya",
    "mizoram": "Mizoram",
    "nagaland": "Nagaland",
    "odisha": "Odisha",
    "orissa": "Odisha",
    "puducherry": "Puducherry",
    "pondicherry": "Puducherry",
    "punjab": "Punjab",
    "rajasthan": "Rajasthan",
    "sikkim": "Sikkim",
    "tamil nadu": "Tamil Nadu",
    "telangana": "Telangana",
    "tripura": "Tripura",
    "uttar pradesh": "Uttar Pradesh",
    "uttarakhand": "Uttarakhand",
    "west bengal": "West Bengal",
    "all": "All India",
    "all india": "All India",
    "central": "All India",
}

def clean_text(raw: str | None, max_len: int = 0) -> str:
    if not raw or raw.strip().lower() in ("null", "none", "nan"):
        return ""
    s = html.unescape(raw)
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"</?(p|div|li|ul|ol|strong|b|em|i|h[1-6]|span|a)[^>]*>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    s = s.strip().strip('"').strip()
    if max_len and len(s) > max_len:
        s = s[:max_len].rsplit(" ", 1)[0] + "…"
    return s

def parse_json_list(raw: str | None) -> list[str]:
    if not raw or raw.strip().lower() in ("null", "none", "[]", ""):
        return []
    try:
        val = json.loads(raw)
        if isinstance(val, list):
            return [str(x).strip() for x in val if str(x).strip()]
    except Exception:
        pass
    return [x.strip() for x in raw.split(",") if x.strip()]

def parse_num(raw: str | None):
    if not raw or raw.strip().lower() in ("null", "none", "nan", ""):
        return None
    try:
        n = float(raw.strip())
        return int(n) if n.is_integer() else n
    except Exception:
        return None

def parse_bool(raw: str | None) -> bool:
    return (raw or "").strip().lower() in ("true", "1", "yes")

def norm_state_name(s: str) -> str:
    key = re.sub(r"\s+", " ", s.strip().lower())
    return CANONICAL_STATES.get(key, s.strip())

def map_primary_category(raw_cat: str) -> str:
    c = raw_cat.lower()
    if any(k in c for k in ["education", "learning", "scholarship"]):
        return "Scholarship"
    if any(k in c for k in ["agriculture", "rural", "environment", "farmer"]):
        return "Agriculture"
    if any(k in c for k in ["health", "wellness", "medical"]):
        return "Healthcare"
    if any(k in c for k in ["housing", "shelter"]):
        return "Housing"
    if any(k in c for k in ["women", "child"]):
        return "Women & Child"
    if any(k in c for k in ["banking", "financial", "business", "entrepreneur"]):
        return "Finance"
    if any(k in c for k in ["pension", "senior", "social welfare"]):
        return "Social Welfare"
    if any(k in c for k in ["skill", "employment", "labour"]):
        return "Skills & Jobs"
    if any(k in c for k in ["science", "it", "technology", "transport", "sports", "culture", "utility", "public safety"]):
        return "Public Services"
    return "General"

def parse_docs(raw: str | None) -> list[str]:
    txt = clean_text(raw)
    if not txt:
        return []
    lines = []
    for line in txt.splitlines():
        l = re.sub(r"^[\-\*•\d\.\)\s]+", "", line).strip()
        if len(l) >= 3 and l.lower() not in ("not applicable", "na", "nil", "none"):
            lines.append(l[:220])
    # Deduplicate preserving order, cap at 20
    seen = set()
    out = []
    for l in lines:
        k = l.lower()
        if k not in seen:
            seen.add(k)
            out.append(l)
    return out[:20]

def main():
    schemes = []
    seen_ids = set()
    state_counter = Counter()
    cat_counter = Counter()

    with open(SRC, encoding="utf-8-sig", errors="replace", newline="") as f:
        reader = csv.DictReader(f)
        for idx, row in enumerate(reader):
            raw_slug = (row.get("slug") or "").strip().lower()
            slug = re.sub(r"[^a-z0-9-]+", "-", raw_slug).strip("-") or f"scheme-{idx}"
            if slug in seen_ids:
                slug = f"{slug}-{idx}"
            name = clean_text(row.get("name"))
            if not name:
                continue
            seen_ids.add(slug)

            # States array
            st_list = [norm_state_name(s) for s in parse_json_list(row.get("eligibility_state"))]
            primary_st = norm_state_name(clean_text(row.get("state")))
            if not st_list:
                st_list = [primary_st] if primary_st else ["All India"]
            # If empty or null ministry and Central
            is_central = "All India" in st_list or primary_st in ("", "All India")
            state_display = "All India" if is_central else (st_list[0] if st_list else primary_st)

            raw_cat = clean_text(row.get("category"))
            categories = [c.strip() for c in raw_cat.split(",") if c.strip() and c.strip().lower() != "null"]
            primary_cat = map_primary_category(raw_cat)

            caste_raw = parse_json_list(row.get("eligibility_caste"))
            caste = [c.upper() if c.lower() in ("sc", "st", "obc", "ews", "dnt", "sbc", "ebc") else c.title() for c in caste_raw] or ["All"]

            gender = (clean_text(row.get("eligibility_gender")) or "all").lower()
            if gender not in ("all", "male", "female", "transgender"):
                gender = "all"

            residence = (clean_text(row.get("eligibility_residence")) or "both").lower()
            if residence not in ("rural", "urban", "both"):
                residence = "both"

            benefits = clean_text(row.get("benefits"), 1400)
            description = clean_text(row.get("description"), 600)
            elig_text = clean_text(row.get("eligibility_text"), 1400)
            app_process = clean_text(row.get("application_process"), 1200)
            docs = parse_docs(row.get("documents_required"))

            ministry = clean_text(row.get("ministry"))
            department = clean_text(row.get("department"))
            official_url = clean_text(row.get("official_url")) or f"https://www.myscheme.gov.in/schemes/{slug}"
            apply_url = clean_text(row.get("apply_url")) or official_url

            max_income = parse_num(row.get("eligibility_income_max"))
            min_age = parse_num(row.get("eligibility_age_min"))
            max_age = parse_num(row.get("eligibility_age_max"))

            # Short benefit snippet for cards
            first_benefit = benefits.split("\n")[0].strip() if benefits else ""
            benefit_short = (first_benefit[:95].rsplit(" ", 1)[0] + "…") if len(first_benefit) > 95 else (first_benefit or "See official benefits")

            rec = {
                "id": slug,
                "name": name,
                "state": st_list,
                "stateDisplay": state_display,
                "level": "Central" if is_central else "State",
                "category": primary_cat,
                "rawCategories": categories[:4],
                "ministry": ministry or department or ("Government of India" if is_central else f"Government of {state_display}"),
                "gender": gender,
                "caste": caste,
                "maxIncome": max_income,
                "minAge": min_age,
                "maxAge": max_age,
                "residence": residence,
                "bpl": parse_bool(row.get("eligibility_bpl")),
                "disability": parse_bool(row.get("eligibility_disability")),
                "benefitShort": benefit_short,
                "benefits": benefits,
                "description": description,
                "eligibilityText": elig_text,
                "applicationProcess": app_process,
                "documents": docs,
                "applyUrl": apply_url if apply_url.startswith("http") else official_url,
                "officialUrl": official_url if official_url.startswith("http") else "https://www.myscheme.gov.in/",
            }
            schemes.append(rec)
            for s in set(st_list):
                state_counter[s] += 1
            cat_counter[primary_cat] += 1

    OUT_SCHEMES.parent.mkdir(parents=True, exist_ok=True)
    OUT_SCHEMES.write_text(json.dumps(schemes, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    meta = {
        "total": len(schemes),
        "states": [{"name": k, "count": v} for k, v in sorted(state_counter.items(), key=lambda x: (x[0] != "All India", x[0]))],
        "categories": [{"name": k, "count": v} for k, v in cat_counter.most_common()],
    }
    OUT_META.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

    size_mb = OUT_SCHEMES.stat().st_size / (1024 * 1024)
    print(f"SAVED {len(schemes)} schemes -> {OUT_SCHEMES} ({size_mb:.2f} MB)")
    print(f"UNIQUE_STATES={len(state_counter)} CATEGORIES={dict(cat_counter.most_common())}")
    print("TOP_STATES:", state_counter.most_common(12))

if __name__ == "__main__":
    main()
