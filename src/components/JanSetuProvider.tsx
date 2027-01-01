"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  DEFAULT_FILTERS,
  type ApplicationFormData,
  type SchemeFilters,
  type SubmittedApplication,
} from "@/types/jansetu";
import { filterSchemes, getSchemeById, SCHEMES } from "@/data/schemes";
import { flashFormField, pointToElement } from "@/lib/highlight";
import {
  generateReferenceId,
  loadApplications,
  saveApplication,
  SEEDED_SAMPLE_APPLICATION,
} from "@/lib/storage";
import { getLanguageByCode } from "@/lib/languages";

export const EMPTY_FORM_DATA: ApplicationFormData = {
  fullName: "",
  dob: "",
  gender: "",
  state: "Uttar Pradesh",
  district: "",
  socialCategory: "",
  mobile: "",
  occupationOrCourse: "",
  currentYear: "",
  institutionName: "",
  annualIncome: "",
  incomeCertNumber: "",
  bankName: "",
  accountNumber: "",
  ifscCode: "",
  aadhaarSeededDbt: false,
  documentsReady: {},
};

export interface ToastMessage {
  id: number;
  text: string;
  tone: "info" | "success" | "warning";
}

export interface JanSetuContextValue {
  filters: SchemeFilters;
  setFilters: React.Dispatch<React.SetStateAction<SchemeFilters>>;
  updateFilters: (partial: Partial<SchemeFilters>) => number;
  resetFilters: () => void;

  applications: SubmittedApplication[];
  addApplication: (app: SubmittedApplication) => void;
  highlightedRefId: string | null;
  setHighlightedRefId: (id: string | null) => void;

  // Active application wizard bridge (for Voqalize voice fill/step/submit)
  activeSchemeId: string | null;
  setActiveSchemeId: (id: string | null) => void;
  formData: ApplicationFormData;
  setFormData: React.Dispatch<React.SetStateAction<ApplicationFormData>>;
  fillFormFields: (fields: Partial<ApplicationFormData>) => string[];
  formStep: number;
  setFormStep: (step: number) => void;
  showConfirmModal: boolean;
  setShowConfirmModal: (open: boolean) => void;
  lastSubmittedApp: SubmittedApplication | null;
  confirmAndSubmit: () => SubmittedApplication | null;
  resetWizardForScheme: (schemeId: string) => void;

  // Toast feedback
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: () => void;

  // Voqalize action helper
  pointTo: (elementId: string, label?: string) => boolean;
}

const JanSetuContext = createContext<JanSetuContextValue | null>(null);

export interface JanSetuGlobalActions {
  navigate: (path: string) => { ok: boolean; path: string };
  filter_schemes: (partial: Partial<SchemeFilters>) => {
    ok: boolean;
    count: number;
    message: string;
    matchingSchemes: string[];
  };
  point_to_element: (
    elementId: string,
    label?: string
  ) => { ok: boolean; elementId: string };
  fill_form_fields: (fields: Partial<ApplicationFormData>) => {
    ok: boolean;
    updatedFields: string[];
  };
  set_form_step: (stepNumber: number) => { ok: boolean; step: number };
  trigger_submit_review: () => { ok: boolean; modalOpen: boolean };
  confirm_and_submit: () => {
    ok: boolean;
    referenceId: string | null;
    message: string;
  };
  check_application_status: (query?: string) => {
    ok: boolean;
    found: number;
    summary: string;
    latest?: SubmittedApplication;
  };
  change_language: (languageCode: string) => {
    ok: boolean;
    languageCode: string;
    languageName: string;
  };
  navigate_to_apply: (schemeId: string) => { ok: boolean; path: string };
}

declare global {
  interface Window {
    JanSetuActions?: JanSetuGlobalActions;
  }
}

export function JanSetuProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [filters, setFilters] = useState<SchemeFilters>(DEFAULT_FILTERS);
  const [applications, setApplications] = useState<SubmittedApplication[]>([
    SEEDED_SAMPLE_APPLICATION,
  ]);
  const [highlightedRefId, setHighlightedRefId] = useState<string | null>(null);

  const [activeSchemeId, setActiveSchemeId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ApplicationFormData>(EMPTY_FORM_DATA);
  const [formStep, setFormStepState] = useState<number>(1);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [lastSubmittedApp, setLastSubmittedApp] =
    useState<SubmittedApplication | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate persisted applications from localStorage on client mount
  useEffect(() => {
    setApplications(loadApplications());
  }, []);

  // Prevent Voqalize site.js auto-dodge from lifting the floating pill over sticky cards/headings during scroll
  useEffect(() => {
    const TARGET = "16px";
    let observed: HTMLElement | null = null;
    const pin = (el: HTMLElement) => {
      if (el.style.getPropertyValue("display") === "none") return;
      if (el.style.getPropertyValue("bottom") !== TARGET) {
        el.style.setProperty("bottom", TARGET, "important");
      }
      if (el.style.getPropertyValue("top") !== "auto") {
        el.style.setProperty("top", "auto", "important");
      }
      if (el.style.getPropertyValue("right") !== TARGET) {
        el.style.setProperty("right", TARGET, "important");
      }
    };
    const styleObs = new MutationObserver(() => {
      if (observed) pin(observed);
    });
    const attach = () => {
      const el = document.querySelector("voqalize-site") as HTMLElement | null;
      if (!el) return;
      if (observed !== el) {
        observed = el;
        styleObs.observe(el, { attributes: true, attributeFilter: ["style"] });
      }
      pin(el);
    };
    attach();
    const bodyObs = new MutationObserver(attach);
    bodyObs.observe(document.body, { childList: true });
    return () => {
      styleObs.disconnect();
      bodyObs.disconnect();
    };
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "info") => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, tone });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 4500);
    },
    []
  );

  const updateFilters = useCallback(
    (partial: Partial<SchemeFilters>): number => {
      const merged: SchemeFilters = { ...filters, ...partial };
      setFilters(merged);
      const matched = filterSchemes(SCHEMES, merged);
      showToast(
        `Filters updated — ${matched.length} matching scheme${matched.length === 1 ? "" : "s"} found`,
        "info"
      );
      return matched.length;
    },
    [filters, showToast]
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    showToast("All filters cleared — showing all 14 schemes", "info");
  }, [showToast]);

  const addApplication = useCallback((app: SubmittedApplication) => {
    const updated = saveApplication(app);
    setApplications(updated);
    setLastSubmittedApp(app);
  }, []);

  const resetWizardForScheme = useCallback((schemeId: string) => {
    setActiveSchemeId((prev) => {
      if (prev === schemeId) return prev;
      setFormData(EMPTY_FORM_DATA);
      setFormStepState(1);
      setShowConfirmModal(false);
      setLastSubmittedApp(null);
      return schemeId;
    });
  }, []);

  const setFormStep = useCallback(
    (step: number) => {
      const clamped = Math.max(1, Math.min(4, Math.round(step)));
      setFormStepState(clamped);
      showToast(`Moved to Step ${clamped} of 4`, "info");
    },
    [showToast]
  );

  const fillFormFields = useCallback(
    (fields: Partial<ApplicationFormData>): string[] => {
      const updatedKeys = Object.keys(fields).filter(
        (key) => fields[key as keyof ApplicationFormData] !== undefined
      );
      setFormData((prev) => ({
        ...prev,
        ...fields,
        documentsReady: fields.documentsReady
          ? { ...prev.documentsReady, ...fields.documentsReady }
          : prev.documentsReady,
      }));
      updatedKeys.forEach((key, idx) => {
        setTimeout(() => {
          flashFormField(`field-${key}`);
        }, idx * 80);
      });
      if (updatedKeys.length > 0) {
        showToast(
          `JanSetu Saathi filled ${updatedKeys.length} field${updatedKeys.length === 1 ? "" : "s"}`,
          "success"
        );
      }
      return updatedKeys;
    },
    [showToast]
  );

  const confirmAndSubmit = useCallback((): SubmittedApplication | null => {
    const scheme =
      (activeSchemeId ? getSchemeById(activeSchemeId) : undefined) ??
      SCHEMES[0];
    const refId = generateReferenceId(formData.state || scheme.state);
    const totalDocs = scheme.documents.length;
    const readyCount = scheme.documents.filter(
      (d) => formData.documentsReady[d.id]
    ).length;
    const nowIso = new Date().toISOString();
    const acct = formData.accountNumber.replace(/\D/g, "");
    const record: SubmittedApplication = {
      referenceId: refId,
      schemeId: scheme.id,
      schemeName: scheme.name,
      schemeShortName: scheme.shortName,
      benefitAmount: scheme.benefitAmount,
      submittedAt: nowIso,
      currentStage: "Submitted",
      stageIndex: 0,
      lastUpdated: nowIso,
      remarks:
        "Application submitted via JanSetu portal. Next: District/Institute verification of uploaded documents.",
      applicantName: formData.fullName.trim() || "Applicant",
      state: formData.state || scheme.state,
      district: formData.district.trim() || "Pending",
      socialCategory: formData.socialCategory || "General",
      annualIncome: formData.annualIncome || "Not specified",
      institutionName:
        formData.institutionName.trim() ||
        formData.occupationOrCourse.trim() ||
        "Not specified",
      bankName: formData.bankName.trim() || "Pending",
      accountLast4: acct.length >= 4 ? acct.slice(-4) : "0000",
      ifscCode: formData.ifscCode.trim().toUpperCase() || "PENDING",
      aadhaarSeededDbt: formData.aadhaarSeededDbt,
      documentsReadyCount: readyCount,
      totalDocumentsCount: totalDocs,
    };

    const updated = saveApplication(record);
    setApplications(updated);
    setLastSubmittedApp(record);
    setShowConfirmModal(false);
    showToast(`Submitted! Reference ID: ${refId}`, "success");
    return record;
  }, [activeSchemeId, formData, showToast]);

  const pointTo = useCallback(
    (elementId: string, label?: string): boolean => {
      const ok = pointToElement(elementId, label);
      if (ok) {
        showToast(label || `Highlighting ${elementId}`, "warning");
      }
      return ok;
    },
    [showToast]
  );

  // Register global JanSetuActions API + custom DOM event listener
  useEffect(() => {
    const actions: JanSetuGlobalActions = {
      navigate: (path: string) => {
        const safePath = path.startsWith("/") ? path : `/${path}`;
        router.push(safePath);
        showToast(`Navigating to ${safePath}`, "info");
        return { ok: true, path: safePath };
      },
      navigate_to_apply: (schemeId: string) => {
        const path = `/apply/${schemeId}`;
        router.push(path);
        showToast(`Opening application form for ${schemeId}`, "info");
        return { ok: true, path };
      },
      filter_schemes: (partial: Partial<SchemeFilters>) => {
        const extra = partial as Record<string, unknown>;
        const merged: SchemeFilters = { ...DEFAULT_FILTERS, ...partial };
        setFilters(merged);

        const qVal = (merged.query || (typeof extra.query === "string" ? extra.query : "") || "").trim();
        const stVal = (merged.state || "All").trim();
        const catVal = (merged.category || "All").trim();
        const genVal = typeof extra.gender === "string" ? extra.gender : "all";
        const ageVal = extra.age !== undefined && extra.age !== null ? String(extra.age) : "";
        const casteVal = (merged.socialCategory || "All").trim();
        const incVal = (merged.maxIncome || "any").trim();

        // Encode filters directly in URL so /schemes hydrates immediately with zero race condition!
        const qs = new URLSearchParams();
        if (stVal && stVal !== "All") qs.set("state", stVal);
        if (catVal && catVal !== "All") qs.set("category", catVal);
        if (genVal && genVal !== "all") qs.set("gender", genVal);
        if (casteVal && casteVal !== "All") qs.set("caste", casteVal);
        if (incVal && incVal !== "any") qs.set("maxIncome", incVal);
        if (ageVal) qs.set("age", ageVal);
        if (qVal) qs.set("q", qVal);

        const targetUrl = qs.toString() ? `/schemes?${qs.toString()}` : "/schemes";
        if (pathname !== "/schemes") {
          router.push(targetUrl);
        }

        // Broadcast immediately AND once more after route settles for already-mounted /schemes
        const broadcast = () => {
          window.dispatchEvent(
            new CustomEvent("jansetu:voice-filter", {
              detail: {
                q: qVal,
                state: stVal || "All",
                category: catVal || "All",
                gender: genVal,
                age: ageVal,
                caste: casteVal || "All",
                maxIncome: incVal || "any",
              },
            })
          );
        };
        broadcast();
        setTimeout(broadcast, 350);

        const matched = filterSchemes(SCHEMES, merged);
        const message = `Filtering 4,693+ schemes for ${stVal || "All India"} · ${catVal || "All"}${qVal ? ` · "${qVal}"` : ""}.`;
        showToast(message, "success");
        return {
          ok: true,
          count: matched.length,
          message,
          matchingSchemes: matched.slice(0, 3).map((m) => m.name),
        };
      },
      point_to_element: (elementId: string, label?: string) => {
        const ok = pointTo(elementId, label);
        return { ok, elementId };
      },
      fill_form_fields: (fields: Partial<ApplicationFormData>) => {
        const updatedFields = fillFormFields(fields);
        return { ok: updatedFields.length > 0, updatedFields };
      },
      set_form_step: (stepNumber: number) => {
        setFormStep(stepNumber);
        return { ok: true, step: Math.max(1, Math.min(4, stepNumber)) };
      },
      trigger_submit_review: () => {
        setFormStepState(4);
        setShowConfirmModal(true);
        showToast("Please review details and confirm to submit.", "warning");
        return { ok: true, modalOpen: true };
      },
      confirm_and_submit: () => {
        const record = confirmAndSubmit();
        if (!record) {
          return {
            ok: false,
            referenceId: null,
            message: "Unable to submit application.",
          };
        }
        return {
          ok: true,
          referenceId: record.referenceId,
          message: `Application submitted with reference ID ${record.referenceId}.`,
        };
      },
      check_application_status: (query?: string) => {
        const current = loadApplications();
        setApplications(current);
        const q = (query || "").trim().toLowerCase();
        const found = q
          ? current.filter(
              (a) =>
                a.referenceId.toLowerCase().includes(q) ||
                a.schemeName.toLowerCase().includes(q) ||
                a.schemeShortName.toLowerCase().includes(q) ||
                a.applicantName.toLowerCase().includes(q)
            )
          : current;
        const latest = found[0] ?? current[0];
        if (pathname !== "/status") {
          router.push("/status");
        }
        if (latest) {
          setHighlightedRefId(latest.referenceId);
          setTimeout(() => {
            pointTo(
              `app-card-${latest.referenceId}`,
              `Status: ${latest.currentStage}`
            );
          }, 350);
          return {
            ok: true,
            found: found.length,
            summary: `${latest.schemeShortName} (${latest.referenceId}) is currently at "${latest.currentStage}". ${latest.remarks}`,
            latest,
          };
        }
        return {
          ok: true,
          found: 0,
          summary: "No submitted applications found yet.",
        };
      },
      change_language: (languageCode: string) => {
        const lang = getLanguageByCode(languageCode);
        window.dispatchEvent(
          new CustomEvent("jansetu:set-language", {
            detail: { languageCode: lang.code },
          })
        );
        showToast(
          `Saathi switched language to ${lang.native} (${lang.name})`,
          "success"
        );
        return {
          ok: true,
          languageCode: lang.code,
          languageName: `${lang.native} (${lang.name})`,
        };
      },
    };

    window.JanSetuActions = actions;

    // Also allow external RTVI / Voqalize self-hosted client dispatch
    const handleCustomEvent = (event: Event) => {
      const detail = (
        event as CustomEvent<{ command: string; payload?: Record<string, unknown> }>
      ).detail;
      if (!detail || !detail.command) return;
      const p = detail.payload ?? {};
      switch (detail.command) {
        case "navigate":
          if (typeof p.path === "string") actions.navigate(p.path);
          break;
        case "navigate_to_apply":
          if (typeof p.schemeId === "string")
            actions.navigate_to_apply(p.schemeId);
          break;
        case "filter_schemes":
          actions.filter_schemes(p as Partial<SchemeFilters>);
          break;
        case "point_to_element":
          if (typeof p.elementId === "string") {
            actions.point_to_element(
              p.elementId,
              typeof p.label === "string" ? p.label : undefined
            );
          }
          break;
        case "fill_form_fields":
          actions.fill_form_fields(
            (p.fields ?? p) as Partial<ApplicationFormData>
          );
          break;
        case "set_form_step":
          if (typeof p.stepNumber === "number")
            actions.set_form_step(p.stepNumber);
          break;
        case "trigger_submit_review":
          actions.trigger_submit_review();
          break;
        case "confirm_and_submit":
          actions.confirm_and_submit();
          break;
        case "check_application_status":
          actions.check_application_status(
            typeof p.query === "string" ? p.query : undefined
          );
          break;
        case "change_language":
          if (typeof p.languageCode === "string") {
            actions.change_language(p.languageCode);
          }
          break;
      }
    };

    window.addEventListener("jansetu:action", handleCustomEvent);
    return () => {
      window.removeEventListener("jansetu:action", handleCustomEvent);
    };
  }, [
    confirmAndSubmit,
    fillFormFields,
    pathname,
    pointTo,
    router,
    setFormStep,
    showToast,
  ]);

  const value = useMemo<JanSetuContextValue>(
    () => ({
      filters,
      setFilters,
      updateFilters,
      resetFilters,
      applications,
      addApplication,
      highlightedRefId,
      setHighlightedRefId,
      activeSchemeId,
      setActiveSchemeId,
      formData,
      setFormData,
      fillFormFields,
      formStep,
      setFormStep,
      showConfirmModal,
      setShowConfirmModal,
      lastSubmittedApp,
      confirmAndSubmit,
      resetWizardForScheme,
      toast,
      showToast,
      dismissToast,
      pointTo,
    }),
    [
      filters,
      updateFilters,
      resetFilters,
      applications,
      addApplication,
      highlightedRefId,
      activeSchemeId,
      formData,
      fillFormFields,
      formStep,
      setFormStep,
      showConfirmModal,
      lastSubmittedApp,
      confirmAndSubmit,
      resetWizardForScheme,
      toast,
      showToast,
      dismissToast,
      pointTo,
    ]
  );

  return (
    <JanSetuContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur transition-all ${
            toast.tone === "success"
              ? "border-[#138808]/30 bg-[#EBF7EA] text-[#0E6806]"
              : toast.tone === "warning"
                ? "border-[#FF9933]/40 bg-[#FFF3E6] text-[#9A4B00]"
                : "border-[#0F2942]/15 bg-white/95 text-[#0F2942]"
          }`}
        >
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              toast.tone === "success"
                ? "bg-[#138808]"
                : toast.tone === "warning"
                  ? "bg-[#FF9933]"
                  : "bg-[#0F2942]"
            }`}
          />
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-2 text-xs opacity-60 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      ) : null}
    </JanSetuContext.Provider>
  );
}

export function useJanSetu(): JanSetuContextValue {
  const ctx = useContext(JanSetuContext);
  if (!ctx) {
    throw new Error("useJanSetu must be used inside JanSetuProvider");
  }
  return ctx;
}
