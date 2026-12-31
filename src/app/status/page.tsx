"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  FileText,
  Landmark,
  MousePointerClick,
  PlusCircle,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useJanSetu } from "@/components/JanSetuProvider";
import { PageHero } from "@/components/PageHero";
import { SchemeSeal } from "@/components/SchemeSeal";
import type { ApplicationStatusStage } from "@/types/jansetu";

const TIMELINE_STAGES: {
  label: ApplicationStatusStage;
  desc: string;
}[] = [
  { label: "Submitted", desc: "Saved & receipt issued" },
  { label: "Document Verification", desc: "Income & domicile checked" },
  { label: "Institute Approval", desc: "Nodal officer review" },
  { label: "DBT Disbursed", desc: "PFMS Aadhaar-seeded transfer" },
];

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Recently";
  }
}

export default function StatusTrackerPage() {
  const { applications, pointTo } = useJanSetu();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (refId: string) => {
    try {
      await navigator.clipboard.writeText(refId);
      setCopiedId(refId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === refId ? null : prev));
      }, 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  return (
    <div className="pb-24">
      <PageHero
        eyebrow="Application Status Tracker"
        title="Track Your Submissions"
        subtitle="Ask JanSetu Saathi: “Mera scholarship status kya hai?” to hear your latest stage and spotlight the card below."
        badge={
          <Link
            href="/schemes"
            className="inline-flex items-center gap-2 rounded-full bg-[#FFB000] px-6 py-3.5 text-sm font-bold text-[#10122B] shadow-[0_14px_30px_-10px_rgba(255,176,0,0.55)] transition hover:-translate-y-0.5 hover:bg-[#FFBC26]"
          >
            <PlusCircle className="h-4 w-4" />
            New Application
          </Link>
        }
      />

      <div className="w-full px-6 pt-8 md:px-10 lg:px-14">
        <section
          id="applications-list"
          data-stage-thing="applications-list"
          className="space-y-7"
        >
          {applications.map((app, appIdx) => {
            const safeStageIdx = Math.max(
              0,
              Math.min(app.stageIndex, TIMELINE_STAGES.length - 1)
            );
            const progressPct =
              (safeStageIdx / (TIMELINE_STAGES.length - 1)) * 100;
            const schemeGuideHref = `/schemes/${encodeURIComponent(
              app.schemeId || "up-post-matric-scholarship"
            )}`;
            const applyHref = `/apply/${encodeURIComponent(
              app.schemeId || "up-post-matric-scholarship"
            )}`;
            const isStateScheme = app.state && app.state !== "All India";
            const annualIncomeFmt =
              app.annualIncome && !Number.isNaN(Number(app.annualIncome))
                ? `₹${Number(app.annualIncome).toLocaleString("en-IN")}/yr`
                : app.annualIncome || "Not specified";

            return (
              <article
                key={app.referenceId}
                id={`app-card-${app.referenceId}`}
                data-voqalize-target={`app-card-${app.referenceId}`}
                style={{
                  animationDelay: `${Math.min(appIdx * 80, 320)}ms`,
                  background:
                    "linear-gradient(155deg, rgba(35,38,88,0.96) 0%, rgba(20,22,52,0.98) 58%, rgba(16,18,43,1) 100%)",
                }}
                className="card-enter-3d group relative overflow-hidden rounded-[30px] border border-white/[0.12] shadow-[0_28px_64px_-24px_rgba(12,14,42,0.85)] transition-all duration-300 hover:border-[#FFB000]/45 hover:shadow-[0_32px_72px_-22px_rgba(43,43,214,0.45)]"
              >
                {/* Civic Tricolor Top Strip */}
                <div className="civic-accent-bar h-1.5 w-full" />

                {/* Elevated Header Band */}
                <div
                  className="flex flex-wrap items-start justify-between gap-5 border-b border-white/[0.08] px-6 py-6 sm:px-8"
                  style={{
                    background:
                      "radial-gradient(circle at 8% 0%, rgba(43,43,214,0.38) 0%, rgba(20,22,52,0) 62%)",
                  }}
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="shrink-0">
                      <SchemeSeal
                        name={app.schemeName}
                        ministry={app.state}
                        stateDisplay={app.state}
                        level={isStateScheme ? "State" : "Central"}
                        category="Scholarship"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(app.referenceId)}
                          title="Copy Reference ID"
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 font-mono text-xs font-bold text-white transition hover:border-[#FFB000]/60 hover:bg-white/[0.12]"
                        >
                          <span>{app.referenceId}</span>
                          {copiedId === app.referenceId ? (
                            <Check className="h-3.5 w-3.5 text-[#34D399]" />
                          ) : (
                            <Copy className="h-3 w-3 text-white/60" />
                          )}
                        </button>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB000]/40 bg-[#FFB000]/18 px-3 py-1 text-xs font-bold text-[#FFD666]">
                          <Clock className="h-3.5 w-3.5" />
                          {app.currentStage}
                        </span>

                        {app.benefitAmount ? (
                          <span className="inline-flex items-center rounded-full border border-[#10A574]/35 bg-[#10A574]/16 px-3 py-1 text-xs font-bold text-[#6EE7B7]">
                            {app.benefitAmount}
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-2.5 font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-[1.75rem]">
                        {app.schemeName}
                      </h2>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#A9AFD6]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-[#99A6FF]" />
                          Submitted {formatDate(app.submittedAt)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-[#34D399]" />
                          {app.documentsReadyCount}/{app.totalDocumentsCount} documents ready
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      pointTo(
                        `app-card-${app.referenceId}`,
                        `Status: ${app.currentStage}`
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-xs font-bold text-white transition hover:border-[#FFB000]/60 hover:bg-[#FFB000] hover:text-[#10122B]"
                  >
                    <MousePointerClick className="h-3.5 w-3.5" />
                    Spotlight Card
                  </button>
                </div>

                {/* Body */}
                <div className="space-y-6 px-6 py-6 sm:px-8 sm:py-7">
                  {/* Connected Progress Stepper */}
                  <div className="relative">
                    {/* Connecting Track Bar (desktop) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[26px] hidden h-1 overflow-hidden rounded-full bg-white/[0.1] sm:block"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${progressPct}%`,
                          background:
                            "linear-gradient(90deg, #10A574 0%, #34D399 55%, #FFB000 100%)",
                        }}
                      />
                    </div>

                    <ol className="relative z-10 grid gap-3 sm:grid-cols-4 sm:gap-4">
                      {TIMELINE_STAGES.map((stage, idx) => {
                        const done = idx < safeStageIdx;
                        const current = idx === safeStageIdx;
                        return (
                          <li
                            key={stage.label}
                            className={`rounded-2xl border p-4 transition-all duration-200 ${
                              done
                                ? "border-[#10A574]/45 bg-gradient-to-br from-[#10A574]/22 to-[#065F46]/12 shadow-[0_12px_28px_-18px_rgba(16,165,116,0.65)]"
                                : current
                                  ? "border-[#FFB000]/75 bg-gradient-to-br from-[#FFB000]/22 to-[#B45309]/12 shadow-[0_14px_32px_-16px_rgba(255,176,0,0.55)]"
                                  : "border-white/[0.08] bg-white/[0.03] opacity-75"
                            }`}
                          >
                            <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2.5">
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                  done
                                    ? "bg-[#10A574] text-white shadow-md shadow-[#10A574]/40"
                                    : current
                                      ? "status-dot-pulse bg-[#FFB000] text-[#10122B]"
                                      : "border border-white/20 bg-[#181B3A] text-white/60"
                                }`}
                              >
                                {done ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  idx + 1
                                )}
                              </span>
                              <div>
                                <p
                                  className={`text-sm font-extrabold leading-snug ${
                                    current
                                      ? "text-[#FFE082]"
                                      : done
                                        ? "text-[#A7F3D0]"
                                        : "text-white/80"
                                  }`}
                                >
                                  {stage.label}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-[#A9AFD6]">
                                  {stage.desc}
                                </p>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Elevated Tonal 3-Column Info Bento */}
                  <div className="grid gap-4 md:grid-cols-3">
                    <div
                      className="flex items-start gap-3.5 rounded-2xl border border-[#818CF8]/25 p-4"
                      style={{
                        background:
                          "linear-gradient(145deg, rgba(99,102,241,0.16) 0%, rgba(20,22,52,0.55) 100%)",
                      }}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#2B2BD6] text-white shadow-lg shadow-[#2B2BD6]/35">
                        <UserCheck className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#B6BDFF]">
                          Applicant
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-white">
                          {app.applicantName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#AEB4D9]">
                          {app.socialCategory} · {annualIncomeFmt}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-start gap-3.5 rounded-2xl border border-[#10A574]/25 p-4"
                      style={{
                        background:
                          "linear-gradient(145deg, rgba(16,165,116,0.16) 0%, rgba(20,22,52,0.55) 100%)",
                      }}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#34D399] to-[#06704E] text-[#052319] shadow-lg shadow-[#10A574]/30">
                        <Building2 className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6EE7B7]">
                          Location / Institute
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-white">
                          {app.institutionName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#AEB4D9]">
                          {app.district}, {app.state}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-start gap-3.5 rounded-2xl border border-[#FFB000]/25 p-4"
                      style={{
                        background:
                          "linear-gradient(145deg, rgba(255,176,0,0.15) 0%, rgba(20,22,52,0.55) 100%)",
                      }}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFD666] to-[#D97706] text-[#10122B] shadow-lg shadow-[#FFB000]/30">
                        <Landmark className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD666]">
                          Bank &amp; DBT
                        </p>
                        <p className="mt-1 truncate text-sm font-bold text-white">
                          {app.bankName} · •••• {app.accountLast4}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                              app.aadhaarSeededDbt
                                ? "bg-[#10A574]/22 text-[#6EE7B7]"
                                : "bg-[#E0346C]/22 text-[#FF9DBB]"
                            }`}
                          >
                            <ShieldCheck className="h-3 w-3" />
                            {app.aadhaarSeededDbt ? "NPCI Active" : "NPCI Pending"}
                          </span>
                          {app.ifscCode && app.ifscCode !== "PENDING" ? (
                            <span className="font-mono text-[11px] text-[#AEB4D9]">
                              {app.ifscCode}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Latest Remark + Clear Action Bar */}
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.1] bg-[#0E1026]/80 px-5 py-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#FFB000]" />
                      <p className="text-sm leading-relaxed text-[#C6CAEE]">
                        <strong className="font-bold text-white">
                          Latest Remark:
                        </strong>{" "}
                        {app.remarks}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      <Link
                        href={applyHref}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-white transition hover:border-white/30 hover:bg-white/[0.12]"
                      >
                        <FileCheck2 className="h-3.5 w-3.5 text-[#34D399]" />
                        Application Form
                      </Link>
                      <Link
                        href={schemeGuideHref}
                        className="inline-flex items-center gap-2 rounded-full bg-[#2B2BD6] px-5 py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_-8px_rgba(43,43,214,0.75)] transition hover:-translate-y-0.5 hover:bg-[#FFB000] hover:text-[#10122B]"
                      >
                        View Scheme Guide
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
