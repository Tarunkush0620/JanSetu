"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Landmark,
  Loader2,
  ShieldCheck,
  User,
} from "lucide-react";
import { getSchemeById, INDIAN_STATES, SOCIAL_CATEGORIES } from "@/data/schemes";
import type { Scheme } from "@/types/jansetu";
import { useJanSetu } from "@/components/JanSetuProvider";
import { PageHero } from "@/components/PageHero";
import { Tilt3D } from "@/components/Tilt3D";

const STEPS = [
  { num: 1, title: "Personal Details", icon: User },
  { num: 2, title: "Education & Income", icon: Building2 },
  { num: 3, title: "Bank & Documents", icon: Landmark },
  { num: 4, title: "Review & Confirm", icon: ClipboardCheck },
] as const;

export default function ApplySchemePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const curated = getSchemeById(id);
  const [scheme, setScheme] = useState<Scheme | null>(curated ?? null);
  const [loadingScheme, setLoadingScheme] = useState(!curated);

  const {
    formData,
    setFormData,
    formStep,
    setFormStep,
    resetWizardForScheme,
    showConfirmModal,
    setShowConfirmModal,
    confirmAndSubmit,
    lastSubmittedApp,
    pointTo,
  } = useJanSetu();

  useEffect(() => {
    if (curated) {
      setScheme(curated);
      setLoadingScheme(false);
      return;
    }
    let alive = true;
    fetch(`/api/schemes/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!alive) return;
        const s = json?.scheme;
        if (s) {
          setScheme({
            id: s.id,
            shortName: s.name.slice(0, 28),
            name: s.name,
            ministry: s.ministry,
            level: s.level,
            state: s.stateDisplay,
            category: "Scholarship",
            educationLevels: ["Non-Student"],
            socialCategories: ["All"],
            maxIncome: s.maxIncome,
            maxIncomeLabel: s.maxIncome
              ? `Up to ₹${Number(s.maxIncome).toLocaleString("en-IN")}`
              : "See official portal",
            benefitAmount: s.benefitShort || "Official Scheme Benefit",
            benefitSummary: s.benefitShort || "",
            deadline: "Check official portal",
            officialPortal: s.officialUrl,
            description: s.description || "",
            eligibilityRules: [],
            applicationSteps: [],
            warningTitle: "NPCI Aadhaar Seeding Check",
            warningText:
              "Ensure your bank account is Aadhaar-seeded with NPCI DBT mapper enabled.",
            warningPlainHi: "Bank se NPCI DBT mapping chalu karwayein.",
            documents: (s.documents && s.documents.length > 0
              ? s.documents.slice(0, 8)
              : [
                  "Aadhaar Card",
                  "Bank Passbook (NPCI Seeded)",
                  "Residence / Domicile Proof",
                  "Income / Eligibility Certificate",
                ]
            ).map((name: string, i: number) => ({
              id: `doc-${i}`,
              name,
              nameHi: "Required Document",
              description: name,
              plainExplanation: "Verify exact format on official portal.",
              whereToGet: "e-District / Official Portal",
              mandatory: true,
            })),
            tags: [],
          });
        }
      })
      .finally(() => {
        if (alive) setLoadingScheme(false);
      });
    return () => {
      alive = false;
    };
  }, [id, curated]);

  useEffect(() => {
    if (scheme) resetWizardForScheme(scheme.id);
  }, [scheme, resetWizardForScheme]);

  if (loadingScheme) {
    return (
      <div className="flex flex-col items-center justify-center py-36">
        <Loader2 className="h-9 w-9 animate-spin text-[#FFB000]" />
        <p className="js-muted mt-3 text-sm font-semibold">
          Loading application wizard…
        </p>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold">Scheme not found</h1>
        <Link
          href="/schemes"
          className="mt-5 inline-flex rounded-full bg-[#FFB000] px-6 py-3 text-sm font-bold text-[#10122B]"
        >
          Browse all 4,693 schemes
        </Link>
      </div>
    );
  }

  const updateField = <K extends keyof typeof formData>(
    key: K,
    value: (typeof formData)[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const toggleDoc = (docId: string) =>
    setFormData((prev) => ({
      ...prev,
      documentsReady: {
        ...prev.documentsReady,
        [docId]: !prev.documentsReady[docId],
      },
    }));

  const docsReadyCount = scheme.documents.filter(
    (d) => formData.documentsReady[d.id]
  ).length;

  if (lastSubmittedApp && lastSubmittedApp.schemeId === scheme.id) {
    return (
      <div className="pb-24">
        <PageHero
          eyebrow="Submission Complete"
          title="Application Submitted!"
          subtitle="Saved locally in your browser so you can track it right away."
        />
        <div className="w-full px-6 pt-8 md:px-10 lg:px-14">
          <Tilt3D
            as="div"
            id="submission-receipt"
            data-stage-thing="submission-receipt"
            maxTilt={5}
            scale={1.012}
            className="js-panel receipt-flip-in receipt-holo mx-auto max-w-3xl border-[#FFB000]/35 p-8 text-center shadow-[0_32px_72px_-24px_rgba(255,176,0,0.3)]"
          >
            <div className="depth-pop mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#34D399] to-[#0B8F63] text-white shadow-lg shadow-[#10A574]/40">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="js-muted relative z-10 mt-5 text-xs font-bold uppercase tracking-wider">
              Application Reference ID
            </p>
            <p className="relative z-10 mt-1 font-mono text-3xl font-extrabold tracking-wider text-[#FFB000]">
              {lastSubmittedApp.referenceId}
            </p>
            <div className="relative z-10 mt-6 grid gap-3 text-left text-sm sm:grid-cols-2">
              <div className="rounded-2xl border js-divider bg-white/[0.02] p-4">
                <p className="js-muted text-xs font-semibold">Scheme</p>
                <p className="mt-0.5 font-bold">{lastSubmittedApp.schemeName}</p>
              </div>
              <div className="rounded-2xl border js-divider bg-white/[0.02] p-4">
                <p className="js-muted text-xs font-semibold">Applicant</p>
                <p className="mt-0.5 font-bold">{lastSubmittedApp.applicantName}</p>
              </div>
            </div>
            <div className="relative z-10 mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/status"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFB000] px-7 py-3.5 text-sm font-bold text-[#10122B] transition hover:bg-[#FFBC26]"
              >
                <FileCheck2 className="h-4 w-4" />
                Track Application Status
              </Link>
              <Link
                href="/schemes"
                className="js-chip inline-flex items-center px-6 py-3.5 text-sm font-bold"
              >
                Explore More Schemes
              </Link>
            </div>
          </Tilt3D>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <PageHero
        eyebrow="Guided Conversational Application"
        title={`Apply: ${scheme.name}`}
        subtitle="Speak your details to JanSetu Saathi or fill each step below. Nothing submits without your explicit confirmation."
        backLink={
          <Link
            href={`/schemes/${scheme.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/25"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Guide
          </Link>
        }
      />

      <div className="w-full px-6 pt-8 md:px-10 lg:px-14">
        {/* Progress Bar */}
        <nav
          id="wizard-progress"
          aria-label="Application steps"
          className="js-panel p-4"
        >
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = formStep === s.num;
              const completed = formStep > s.num;
              return (
                <li key={s.num}>
                  <button
                    type="button"
                    onClick={() => setFormStep(s.num)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                      active
                        ? "border-[#2B2BD6] bg-[#2B2BD6] text-white"
                        : completed
                          ? "border-[#10A574]/50 bg-[#10A574]/15 text-[#5EEAD4]"
                          : "js-divider bg-white/[0.03] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        active
                          ? "bg-[#FFB000] text-[#10122B]"
                          : completed
                            ? "bg-[#10A574] text-white"
                            : "border js-divider"
                      }`}
                    >
                      {completed ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="text-[10px] font-bold uppercase opacity-75">
                        Step {s.num}
                      </p>
                      <p className="truncate text-xs font-bold">{s.title}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Form Card */}
        <form
          id="scheme-application-form"
          data-stage-thing="application-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (formStep < 4) setFormStep(formStep + 1);
            else setShowConfirmModal(true);
          }}
          className="js-panel mt-6 p-6 sm:p-9"
        >
          {formStep === 1 ? (
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-extrabold">
                Step 1 — Personal Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="field-fullName" className="js-muted block text-xs font-semibold">
                    Full Name (as per Aadhaar) *
                  </label>
                  <input
                    id="field-fullName"
                    name="fullName"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="e.g., Priya Verma"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-dob" className="js-muted block text-xs font-semibold">
                    Date of Birth
                  </label>
                  <input
                    id="field-dob"
                    name="dob"
                    type="date"
                    value={formData.dob}
                    onChange={(e) => updateField("dob", e.target.value)}
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-gender" className="js-muted block text-xs font-semibold">
                    Gender
                  </label>
                  <select
                    id="field-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={(e) => updateField("gender", e.target.value)}
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  >
                    <option value="">Select gender</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="field-state" className="js-muted block text-xs font-semibold">
                    State / UT
                  </label>
                  <select
                    id="field-state"
                    name="state"
                    value={formData.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  >
                    {INDIAN_STATES.filter((s) => s !== "All" && s !== "All India").map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="field-district" className="js-muted block text-xs font-semibold">
                    District
                  </label>
                  <input
                    id="field-district"
                    name="district"
                    type="text"
                    value={formData.district}
                    onChange={(e) => updateField("district", e.target.value)}
                    placeholder="e.g., Lucknow"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-socialCategory" className="js-muted block text-xs font-semibold">
                    Social Category
                  </label>
                  <select
                    id="field-socialCategory"
                    name="socialCategory"
                    value={formData.socialCategory}
                    onChange={(e) => updateField("socialCategory", e.target.value)}
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  >
                    <option value="">Select category</option>
                    {SOCIAL_CATEGORIES.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="field-mobile" className="js-muted block text-xs font-semibold">
                    Mobile Number (Aadhaar-linked)
                  </label>
                  <input
                    id="field-mobile"
                    name="mobile"
                    type="tel"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) => updateField("mobile", e.target.value)}
                    placeholder="e.g., 9876543210"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {formStep === 2 ? (
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-extrabold">
                Step 2 — Education / Occupation &amp; Income
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor="field-occupationOrCourse" className="js-muted block text-xs font-semibold">
                    Course / Occupation
                  </label>
                  <input
                    id="field-occupationOrCourse"
                    name="occupationOrCourse"
                    type="text"
                    value={formData.occupationOrCourse}
                    onChange={(e) => updateField("occupationOrCourse", e.target.value)}
                    placeholder="e.g., B.Tech CSE / Farmer"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-currentYear" className="js-muted block text-xs font-semibold">
                    Current Year / Semester
                  </label>
                  <input
                    id="field-currentYear"
                    name="currentYear"
                    type="text"
                    value={formData.currentYear}
                    onChange={(e) => updateField("currentYear", e.target.value)}
                    placeholder="e.g., 2nd Year"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-annualIncome" className="js-muted block text-xs font-semibold">
                    Annual Family Income (₹)
                  </label>
                  <input
                    id="field-annualIncome"
                    name="annualIncome"
                    type="number"
                    min={0}
                    value={formData.annualIncome}
                    onChange={(e) => updateField("annualIncome", e.target.value)}
                    placeholder="e.g., 180000"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="field-institutionName" className="js-muted block text-xs font-semibold">
                    Institution / Organization / Village Name
                  </label>
                  <input
                    id="field-institutionName"
                    name="institutionName"
                    type="text"
                    value={formData.institutionName}
                    onChange={(e) => updateField("institutionName", e.target.value)}
                    placeholder="e.g., IET Lucknow"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-incomeCertNumber" className="js-muted block text-xs font-semibold">
                    Income Certificate Number (optional)
                  </label>
                  <input
                    id="field-incomeCertNumber"
                    name="incomeCertNumber"
                    type="text"
                    value={formData.incomeCertNumber}
                    onChange={(e) => updateField("incomeCertNumber", e.target.value)}
                    placeholder="e.g., 261234001298"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {formStep === 3 ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-extrabold">
                  Step 3 — Bank Details &amp; Document Checklist
                </h2>
                <p className="js-muted mt-1 text-xs">
                  Only the last 4 digits of your account number are saved in the receipt summary.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="field-bankName" className="js-muted block text-xs font-semibold">
                    Bank Name
                  </label>
                  <input
                    id="field-bankName"
                    name="bankName"
                    type="text"
                    value={formData.bankName}
                    onChange={(e) => updateField("bankName", e.target.value)}
                    placeholder="e.g., State Bank of India"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-accountNumber" className="js-muted block text-xs font-semibold">
                    Account Number (Demo)
                  </label>
                  <input
                    id="field-accountNumber"
                    name="accountNumber"
                    type="text"
                    value={formData.accountNumber}
                    onChange={(e) => updateField("accountNumber", e.target.value)}
                    placeholder="XXXX XXXX 4821"
                    className="js-input mt-1.5 px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="field-ifscCode" className="js-muted block text-xs font-semibold">
                    IFSC Code
                  </label>
                  <input
                    id="field-ifscCode"
                    name="ifscCode"
                    type="text"
                    value={formData.ifscCode}
                    onChange={(e) => updateField("ifscCode", e.target.value.toUpperCase())}
                    placeholder="SBIN0001234"
                    className="js-input mt-1.5 px-4 py-3 text-sm uppercase"
                  />
                </div>
              </div>

              <div
                id="field-aadhaarSeededDbt"
                className="rounded-2xl border-2 border-[#FFB000] bg-[#FFB000]/15 p-4"
              >
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={formData.aadhaarSeededDbt}
                    onChange={(e) => updateField("aadhaarSeededDbt", e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#10A574]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#FFD266]">
                      My bank account is Aadhaar-seeded with NPCI DBT Mapper
                    </p>
                    <p className="js-muted mt-0.5 text-xs">
                      Required so Direct Benefit Transfer (DBT) credits never fail.
                    </p>
                  </div>
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">
                    Simulated Document Uploads ({docsReadyCount}/{scheme.documents.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => pointTo("field-aadhaarSeededDbt", "NPCI DBT Checkbox")}
                    className="js-link text-xs"
                  >
                    Why NPCI?
                  </button>
                </div>
                <div className="mt-3 grid gap-2.5 md:grid-cols-2">
                  {scheme.documents.map((doc) => {
                    const checked = Boolean(formData.documentsReady[doc.id]);
                    return (
                      <label
                        key={doc.id}
                        className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition ${
                          checked
                            ? "border-[#10A574]/50 bg-[#10A574]/15"
                            : "js-divider bg-white/[0.03]"
                        }`}
                      >
                        <div className="flex items-center gap-3 pr-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDoc(doc.id)}
                            className="h-4 w-4 shrink-0 accent-[#10A574]"
                          />
                          <span className="text-xs font-semibold line-clamp-2">{doc.name}</span>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            checked ? "bg-[#10A574] text-white" : "js-chip"
                          }`}
                        >
                          {checked ? "Ready" : "Pending"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {formStep === 4 ? (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-extrabold">
                Step 4 — Review &amp; Confirm
              </h2>
              <div className="overflow-x-auto rounded-2xl border js-divider">
                <table className="w-full min-w-[320px] text-left text-sm">
                  <tbody className="divide-y js-divider">
                    <tr>
                      <th className="js-muted w-28 sm:w-48 px-4 py-3 text-xs font-bold">Scheme</th>
                      <td className="px-4 py-3 font-bold">{scheme.name}</td>
                    </tr>
                    <tr>
                      <th className="js-muted px-4 py-3 text-xs font-bold">Full Name</th>
                      <td className="px-4 py-3">{formData.fullName || "Not provided"}</td>
                    </tr>
                    <tr>
                      <th className="js-muted px-4 py-3 text-xs font-bold">State / District</th>
                      <td className="px-4 py-3">{formData.state} · {formData.district || "—"}</td>
                    </tr>
                    <tr>
                      <th className="js-muted px-4 py-3 text-xs font-bold">Category &amp; Income</th>
                      <td className="px-4 py-3">{formData.socialCategory || "—"} · ₹{formData.annualIncome || "—"}</td>
                    </tr>
                    <tr>
                      <th className="js-muted px-4 py-3 text-xs font-bold">Bank &amp; DBT</th>
                      <td className="px-4 py-3">
                        {formData.bankName || "—"} · {formData.aadhaarSeededDbt ? "NPCI Confirmed" : "Pending"}
                      </td>
                    </tr>
                    <tr>
                      <th className="js-muted px-4 py-3 text-xs font-bold">Documents Ready</th>
                      <td className="px-4 py-3 font-bold text-[#10A574]">
                        {docsReadyCount} of {scheme.documents.length}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border js-divider bg-white/[0.03] p-4 text-xs">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#10A574]" />
                <span className="js-muted">
                  <strong className="text-[var(--ink)]">Safety Gate:</strong> Clicking Submit opens a final confirmation dialog. Nothing submits automatically.
                </span>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex items-center justify-between border-t js-divider pt-6">
            <button
              type="button"
              onClick={() => setFormStep(Math.max(1, formStep - 1))}
              disabled={formStep === 1}
              className="js-chip inline-flex items-center gap-1.5 px-5 py-3 text-sm font-semibold disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {formStep < 4 ? (
              <button
                id="btn-wizard-next"
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2B2BD6] px-7 py-3 text-sm font-bold text-white hover:bg-[#3B3BE6]"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                id="btn-trigger-submit-review"
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#10A574] px-7 py-3 text-sm font-bold text-white hover:bg-[#0E8F64]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Review &amp; Submit Application
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Safety Confirmation Modal */}
      {showConfirmModal ? (
        <div
          id="safety-confirm-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div className="js-panel w-full max-w-md p-7 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFB000] text-[#10122B]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-extrabold">
                Confirm Final Submission
              </h2>
            </div>
            <p className="js-muted mt-3 text-sm">
              Submit your application for <strong className="text-[var(--ink)]">{scheme.shortName}</strong> as{" "}
              <strong className="text-[var(--ink)]">{formData.fullName || "Applicant"}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="js-chip px-4 py-2.5 text-sm font-semibold"
              >
                Edit Details
              </button>
              <button
                id="btn-confirm-submit"
                type="button"
                onClick={() => confirmAndSubmit()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#10A574] px-6 py-2.5 text-sm font-bold text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
