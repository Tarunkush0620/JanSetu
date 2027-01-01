"""JanSetu Saathi — Self-hosted Voqalize voice brain (voqalize-agent-sdk 0.18.0).

Supports BOTH:
  - GeminiBrain (`GEMINI_API_KEY`, default model: gemini-3.5-flash)
  - OpenAIBrain (`OPENAI_API_KEY`, default model: gpt-6.1-terra)

Follows every Voqalize production voice rule:
  - Fixed greeting (`greet`), never a model call
  - All tools `async def`, one Pydantic model arg (cross-brain compatible), < 5ms runtime
  - `@needs_result_now` on reads the caller waits to hear
  - Never blocks on UI or a person (`trigger_submit_review` opens modal & returns at once)
  - Never submits personal applications without explicit user confirmation
"""

from __future__ import annotations

import os
from typing import Any, Literal

from pydantic import BaseModel, Field
from voqalize.sdk import RTVIMessage, Session, SpeechStart
from voqalize.sdk.voice import ToolChoice, needs_result_now
from voqalize.sdk.wire import Config, SttConfig, TtsConfig

from actions import (
    PAGE_EVENTS,
    ChangeLanguage,
    CheckApplicationStatus,
    ConfirmAndSubmit,
    FillFormFields,
    FilterSchemes,
    Navigate,
    NavigateToApply,
    PageChanged,
    PointToElement,
    SetFormStep,
    StatusSnapshot,
    TriggerSubmitReview,
)
from schemes_index import SchemesIndex, explain_jargon_term

SYSTEM_INSTRUCTION = """You are JanSetu Saathi, a fast, warm voice-first guide operating all 4,693 Central and State Indian government schemes LIVE on screen.

CRITICAL RULES:
1. Language: Match the user's language (Hindi, Hinglish, or English). Keep every reply to 1–2 short, natural spoken sentences!
2. ONE TOOL PER TURN (FAST!): NEVER call `search_schemes` multiple times in a loop. Call AT MOST ONE tool, then immediately speak the result in the same turn.
3. Specific Scheme -> `open_scheme_details`: If the user names ANY specific scheme (e.g. "UP scholarship", "PM Kisan", "Ayushman Bharat", "PM Awas", "PM Mudra", "PM Vishwakarma", "Sukanya Samriddhi", or any state/central scheme), call `open_scheme_details` DIRECTLY to open its full `/schemes/<id>` page! Read back its key benefit and document count briefly.
4. Browse / Filter -> `search_schemes`: Only use `search_schemes` when filtering by category/state/income/age (e.g. "Gujarat ke B.Tech scholarships dikhao"). Always translate Hindi terms to English. If `search_schemes` returns 0 matches or the spoken name looks like a speech typo (e.g. "PM Kamal" for PM-KISAN), DO NOT call `search_schemes` again — immediately ask one short clarifying question suggesting PM-KISAN, PM Awas, or PM Vishwakarma.
5. Point & Explain: Call `point_to_element` with `scheme-warning-box`, `scheme-benefits`, `document-checklist`, or `doc-0` to highlight sections on screen. Use `explain_jargon` for NPCI Aadhaar seeding, DBT, e-KYC, Domicile, Income, or Bonafide.
6. Apply & Safety: Use `start_application`, `fill_form_fields`, and `set_form_step` to fill forms live. Call `trigger_submit_review` to open the confirmation modal — NEVER call `confirm_and_submit` until the user explicitly confirms verbally.
7. Status Check: Call `check_application_status` when asked about application status.
8. Switch App Language: If the user asks to translate or switch the website/app language (e.g. "Poora website Hindi mein kar do", "Switch to Tamil", "Marathi mein dikhao", "English please"), call `change_language` with the ISO code (en, hi, bn, te, mr, ta, ur, gu, kn, ml, or, pa, as, mai, sa, ne, sd, gom, doi, mni-Mtei, brx, sat, ks) and immediately continue responding in that language.
"""

GREETING = (
    "Namaste! Main JanSetu Saathi hoon. Batayein, kis scheme ya scholarship mein madad chahiye?"
)


# ---- Pydantic tool argument models (cross-compatible with GeminiBrain & OpenAIBrain) ----

class NavigateArgs(BaseModel):
    path: str = Field(description="Route path such as '/', '/schemes', '/status', '/schemes/<id>', or '/apply/<id>'.")


class FilterSchemesArgs(BaseModel):
    state: str = Field(default="All", description="State/UT name (e.g. 'Uttar Pradesh', 'Gujarat', 'Bihar', 'All India') or 'All'.")
    category: str = Field(
        default="All",
        description="One of: All, Scholarship, Agriculture, Healthcare, Housing, Finance, Women & Child, Social Welfare, Skills & Jobs, Public Services.",
    )
    gender: Literal["all", "female", "male", "transgender"] = Field(default="all")
    caste: str = Field(default="All", description="Social category: All, General, OBC, SC, ST, EWS.")
    max_income: int | None = Field(default=None, description="Maximum annual family income in INR, e.g. 250000.")
    age: int | None = Field(default=None, description="Applicant age in years, e.g. 20.")
    residence: Literal["both", "rural", "urban"] = Field(default="both")
    query: str = Field(default="", description="Free-text search keyword, e.g. 'b.tech' or 'solar' or 'kisan'.")


class SchemeLookupArgs(BaseModel):
    scheme_id_or_name: str = Field(description="Scheme slug id or part of scheme name.")


class PointArgs(BaseModel):
    element_id: str = Field(description="Target element id such as 'scheme-warning-box', 'document-checklist', 'doc-0', 'scheme-benefits', 'form', 'match', 'how'.")
    label: str = Field(default="Look here", description="Short floating arrow badge label shown above the highlighted box.")


class JargonArgs(BaseModel):
    term: str = Field(description="Term to explain, e.g. 'NPCI', 'DBT', 'e-KYC', 'domicile', 'income', 'bonafide'.")


class FillFormArgs(BaseModel):
    fullName: str | None = Field(default=None, description="Applicant full name.")
    dob: str | None = Field(default=None, description="Date of birth YYYY-MM-DD.")
    gender: str | None = Field(default=None, description="Female, Male, or Other.")
    state: str | None = Field(default=None, description="Indian state or UT.")
    district: str | None = Field(default=None, description="District name.")
    socialCategory: str | None = Field(default=None, description="General, OBC, SC, ST, or EWS.")
    mobile: str | None = Field(default=None, description="10-digit mobile number.")
    occupationOrCourse: str | None = Field(default=None, description="Course or occupation, e.g. B.Tech CSE.")
    currentYear: str | None = Field(default=None, description="Year/semester, e.g. 2nd Year.")
    institutionName: str | None = Field(default=None, description="College, school, or village name.")
    annualIncome: str | None = Field(default=None, description="Annual family income digits.")
    bankName: str | None = Field(default=None, description="Bank name.")
    ifscCode: str | None = Field(default=None, description="IFSC code (only if user speaks it).")


class StepArgs(BaseModel):
    step_number: int = Field(ge=1, le=4, description="Application wizard step between 1 and 4.")


class StatusQueryArgs(BaseModel):
    query: str = Field(default="", description="Optional reference ID or scheme name.")


class ChangeLanguageArgs(BaseModel):
    language_code: str = Field(description="ISO language code: en, hi, bn, te, mr, ta, ur, gu, kn, ml, or, pa, as, mai, sa, ne, sd, gom, doi, mni-Mtei, brx, sat, or ks.")


class JanSetuToolMixin:
    """Shared callbacks & <5ms tools for both GeminiBrain and OpenAIBrain."""

    index: SchemesIndex
    current_path: str
    applications: list[dict[str, Any]]
    last_action_summary: str | None

    def _init_jansetu_state(self, index: SchemesIndex) -> None:
        self.index = index
        self.current_path = "/"
        self.applications = []
        self.last_action_summary = None

    async def on_session_start(self, session: Session) -> None:
        # Match both STT and TTS legs to the selected language (bare BCP-47 tag from session.init)
        raw_lang = str((session.init or {}).get("language", "hi") or "hi")
        lang = raw_lang.split("-")[0].strip().lower() or "hi"
        if lang not in {"en", "hi", "bn", "gu", "kn", "mr", "pa", "ta", "te"}:
            lang = "hi"
        if session.can_configure_strings:
            try:
                await session.configure(
                    Config(
                        stt=SttConfig(language=lang),
                        tts=TtsConfig(language=lang, voice="aurivox-1/aditya"),
                    )
                )
            except Exception:
                # Ignore if connect config already locked voice/language
                pass

    async def greet(self, session: Session) -> str:
        return GREETING

    @property
    def tools(self):
        return [
            self.navigate,
            self.search_schemes,
            self.open_scheme_details,
            self.start_application,
            self.point_to_element,
            self.explain_jargon,
            self.fill_form_fields,
            self.set_form_step,
            self.trigger_submit_review,
            self.confirm_and_submit,
            self.check_application_status,
            self.change_language,
        ]

    async def on_rtvi(self, session: Session, msg: RTVIMessage) -> None:
        event = PAGE_EVENTS.parse(msg)
        if isinstance(event, PageChanged):
            self.current_path = event.path
            self.append_note(f"(User is now viewing page: {event.path})")
        elif isinstance(event, StatusSnapshot):
            self.applications = list(event.applications)

    async def respond(self, session: Session):
        spoke = False
        async for event in super().respond(session):  # type: ignore[misc]
            if isinstance(event, SpeechStart):
                spoke = True
            yield event
        if not spoke:
            # Never leave the caller in silence after a tool call
            if self.last_action_summary:
                line = self.last_action_summary
                self.last_action_summary = None
                async for event in self.say_line(line):  # type: ignore[attr-defined]
                    yield event
            else:
                async for event in self.respond_with(session, tools=ToolChoice.NONE):  # type: ignore[attr-defined]
                    yield event

    # ---- Tools (all async def, single Pydantic arg, <5ms) ----

    async def navigate(self, args: NavigateArgs) -> str:
        """Navigate the browser to a route ('/', '/schemes', '/status', '/schemes/<id>', '/apply/<id>')."""
        path = args.path if args.path.startswith("/") else f"/{args.path}"
        self.current_path = path
        self.last_action_summary = f"Opening {path} on your screen."
        self.session.dispatch(Navigate(path=path))  # type: ignore[attr-defined]
        return f"Done. Navigated to {path}."

    @needs_result_now
    async def search_schemes(self, args: FilterSchemesArgs) -> str:
        """Filter all 4,693 Indian government schemes live on /schemes and return the exact match count and top 3 names."""
        count, top = self.index.search(
            state=args.state,
            category=args.category,
            gender=args.gender,
            caste=args.caste,
            max_income=args.max_income,
            age=args.age,
            residence=args.residence,
            query=args.query,
            limit=3,
        )
        self.session.dispatch(  # type: ignore[attr-defined]
            FilterSchemes(
                state=args.state,
                category=args.category,
                gender=args.gender,
                socialCategory=args.caste,
                maxIncome=str(args.max_income) if args.max_income is not None else "any",
                query=args.query,
                age=str(args.age) if args.age is not None else "",
            )
        )
        self.current_path = "/schemes"
        if count == 0:
            self.last_action_summary = "Is filter se koi scheme nahi mili. Income ya age thoda badha kar try karein."
            return "Found 0 matching schemes. Suggest widening income, age, or clearing one filter."
        top_name = top[0]["name"]
        self.last_action_summary = f"Screen par {count} matching schemes khul gaye hain! Top match hai {top_name}."
        names = ", ".join(f"{s['name']} (id: {s['id']}, {s['stateDisplay']})" for s in top)
        return f"Done. Showing {count} matching schemes on /schemes. Top 3: {names}. Now briefly tell the user in their language what is shown on screen."

    @needs_result_now
    async def open_scheme_details(self, args: SchemeLookupArgs) -> str:
        """Open a scheme's full guide and document checklist at /schemes/<id> and return its key benefit and warning summary."""
        scheme = self.index.find_one(args.scheme_id_or_name)
        if not scheme:
            return f"NOT DONE. No scheme found matching '{args.scheme_id_or_name}'."
        sid = scheme["id"]
        path = f"/schemes/{sid}"
        self.current_path = path
        self.session.dispatch(Navigate(path=path))  # type: ignore[attr-defined]
        self.last_action_summary = f"Opened {scheme['name']}."
        docs_count = len(scheme.get("documents") or [])
        return (
            f"Done. Opened {scheme['name']} ({scheme['stateDisplay']}). "
            f"Key benefit: {scheme.get('benefitShort', 'See page')}. "
            f"Documents listed: {docs_count}. Official portal: {scheme.get('officialUrl', 'myscheme.gov.in')}."
        )

    async def start_application(self, args: SchemeLookupArgs) -> str:
        """Open the 4-step guided application wizard for a scheme at /apply/<id>."""
        scheme = self.index.find_one(args.scheme_id_or_name)
        sid = scheme["id"] if scheme else args.scheme_id_or_name.strip().lower().replace(" ", "-")
        self.current_path = f"/apply/{sid}"
        self.last_action_summary = "Opening the 4-step application form."
        self.session.dispatch(NavigateToApply(schemeId=sid))  # type: ignore[attr-defined]
        return f"Done. Opened guided application wizard at /apply/{sid}."

    async def point_to_element(self, args: PointArgs) -> str:
        """Scroll smoothly to a card, warning box, or document and highlight it with a glowing orange spotlight ring."""
        self.last_action_summary = f"Highlighted {args.label} on screen."
        self.session.dispatch(PointToElement(elementId=args.element_id, label=args.label))  # type: ignore[attr-defined]
        return f"Done. Highlighted element '{args.element_id}' with label '{args.label}'."

    @needs_result_now
    async def explain_jargon(self, args: JargonArgs) -> str:
        """Look up plain-language explanation for civic terms like NPCI Aadhaar seeding, DBT, e-KYC, Domicile, Income, or Bonafide Certificate."""
        return explain_jargon_term(args.term)

    async def fill_form_fields(self, args: FillFormArgs) -> str:
        """Live-fill one or more fields on the active /apply/[id] wizard with a green flash."""
        fields = {k: v for k, v in args.model_dump().items() if v is not None and str(v).strip() != ""}
        if not fields:
            return "NOT DONE. No field values supplied."
        self.last_action_summary = f"Filled {len(fields)} fields on the form."
        self.session.dispatch(FillFormFields(fields=fields))  # type: ignore[attr-defined]
        return f"Done. Filled fields: {', '.join(fields.keys())}."

    async def set_form_step(self, args: StepArgs) -> str:
        """Move the /apply/[id] wizard to step 1 (Personal), 2 (Education/Income), 3 (Bank/Documents), or 4 (Review)."""
        self.last_action_summary = f"Moved to step {args.step_number}."
        self.session.dispatch(SetFormStep(stepNumber=args.step_number))  # type: ignore[attr-defined]
        return f"Done. Switched wizard to step {args.step_number} of 4."

    async def trigger_submit_review(self) -> str:
        """Open the final Safety Confirmation Modal on step 4. Never submits automatically."""
        self.last_action_summary = "Opened the confirmation modal. Please review and confirm to submit."
        self.session.dispatch(TriggerSubmitReview())  # type: ignore[attr-defined]
        return "Done. Confirmation modal is open on screen. Summarize key details and ask the user for verbal confirmation before calling confirm_and_submit."

    async def confirm_and_submit(self) -> str:
        """Submit the application ONLY after the user explicitly confirmed verbally."""
        self.last_action_summary = "Submitting your application now."
        self.session.dispatch(ConfirmAndSubmit())  # type: ignore[attr-defined]
        return "Done. Triggered final submission and receipt generation on screen."

    @needs_result_now
    async def check_application_status(self, args: StatusQueryArgs) -> str:
        """Navigate to /status, spotlight the matching application card, and return its latest known status."""
        self.current_path = "/status"
        self.session.dispatch(CheckApplicationStatus(query=args.query or None))  # type: ignore[attr-defined]
        self.last_action_summary = "Opened your application status tracker."
        apps = self.applications
        if not apps:
            return "Done. Opened /status. Default sample application JS-UP-2026-10482 (UP Post-Matric Scholarship) is at Institute Approval stage."
        q = args.query.strip().lower()
        found = [
            a for a in apps
            if not q or q in str(a.get("referenceId", "")).lower() or q in str(a.get("schemeName", "")).lower()
        ]
        top = (found or apps)[0]
        return (
            f"Done. Opened /status. Highlighted {top.get('referenceId')} "
            f"({top.get('schemeShortName') or top.get('schemeName')}): "
            f"Stage = {top.get('currentStage')}. Remark: {top.get('remarks', 'In progress')}."
        )

    async def change_language(self, args: ChangeLanguageArgs) -> str:
        """Switch the entire JanSetu web app language (UI + all 4,693 schemes) and continue responding in that language."""
        code = args.language_code.strip()
        self.last_action_summary = f"Switched the app language to {code}."
        self.session.dispatch(ChangeLanguage(languageCode=code))  # type: ignore[attr-defined]
        self.append_note(f"(The user switched the app language to '{code}'. Continue replying naturally in '{code}'.)")
        return f"Done. App language switched to {code}. Continue responding to the user in {code}."


def build_brain(index: SchemesIndex):
    """Return a Brain instance backed by GeminiBrain or OpenAIBrain depending on env keys."""
    provider = os.environ.get("LLM_PROVIDER", "").strip().lower()
    has_gemini = bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"))
    has_openai = bool(os.environ.get("OPENAI_API_KEY"))

    use_openai = provider == "openai" or (provider != "gemini" and has_openai and not has_gemini)

    if use_openai:
        from openai import AsyncOpenAI
        from voqalize.sdk.openai import OpenAIBrain

        class JanSetuOpenAIBrain(JanSetuToolMixin, OpenAIBrain):
            def __init__(self) -> None:
                OpenAIBrain.__init__(
                    self,
                    client=AsyncOpenAI(),
                    model=os.environ.get("OPENAI_MODEL", "gpt-6.1-terra"),
                    reasoning="medium",
                    system_instruction=SYSTEM_INSTRUCTION,
                )
                self._init_jansetu_state(index)

        return JanSetuOpenAIBrain()

    # Default: GeminiBrain using gemini-3.5-flash-lite (~1.2s tool calls vs ~24s on gemini-3.5-flash)
    from google import genai
    from voqalize.sdk.gemini import GeminiBrain

    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError(
            "No LLM API key configured. Set GEMINI_API_KEY (recommended) or OPENAI_API_KEY in brain/.env."
        )

    gemini_model = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"

    class JanSetuGeminiBrain(JanSetuToolMixin, GeminiBrain):
        def __init__(self) -> None:
            GeminiBrain.__init__(
                self,
                client=genai.Client(api_key=api_key),
                model=gemini_model,
                max_tool_hops=2,
                system_instruction=SYSTEM_INSTRUCTION,
            )
            self._init_jansetu_state(index)

    return JanSetuGeminiBrain()
