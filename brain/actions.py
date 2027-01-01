"""Typed Voqalize Actions (brain -> page) and AppEvents (page -> brain)."""

from __future__ import annotations

from typing import Any

from voqalize.sdk import Action, AppEvent, AppEvents


# ---- Brain -> Page (RTVI ui-command) ----

class Navigate(Action, name="navigate"):
    path: str


class NavigateToApply(Action, name="navigate_to_apply"):
    schemeId: str


class FilterSchemes(Action, name="filter_schemes"):
    state: str = "All"
    category: str = "All"
    gender: str = "all"
    socialCategory: str = "All"
    maxIncome: str = "any"
    query: str = ""
    age: str = ""


class PointToElement(Action, name="point_to_element"):
    elementId: str
    label: str | None = None


class FillFormFields(Action, name="fill_form_fields"):
    fields: dict[str, Any]


class SetFormStep(Action, name="set_form_step"):
    stepNumber: int


class TriggerSubmitReview(Action, name="trigger_submit_review"):
    pass


class ConfirmAndSubmit(Action, name="confirm_and_submit"):
    pass


class CheckApplicationStatus(Action, name="check_application_status"):
    query: str | None = None


class ChangeLanguage(Action, name="change_language"):
    languageCode: str


# ---- Page -> Brain (RTVI ui-event) ----

class PageChanged(AppEvent, name="page_changed"):
    path: str


class StatusSnapshot(AppEvent, name="status_snapshot"):
    applications: list[dict[str, Any]] = []


PAGE_EVENTS = AppEvents(PageChanged, StatusSnapshot)
