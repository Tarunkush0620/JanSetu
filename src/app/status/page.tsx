"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Landmark,
  MousePointerClick,
  PlusCircle,
} from "lucide-react";
import { useJanSetu } from "@/components/JanSetuProvider";
import { PageHero } from "@/components/PageHero";
import { Tilt3D } from "@/components/Tilt3D";
import type { ApplicationStatusStage } from "@/types/jansetu";

const TIMELINE_STAGES: ApplicationStatusStage[] = [
  "Submitted",
  "Document Verification",
  "Institute Approval",
  "DBT Disbursed",
];

export default function StatusTrackerPage() {
  const { applications, pointTo } = useJanSetu();

  return (
    <div className="pb-24">
      <PageHero
        eyebrow="Application Status Tracker"
        title="Track Your Submissions"
        subtitle="Ask JanSetu Saathi: “Mera scholarship status kya hai?” to hear your latest status and spotlight the card below."
        badge={
          <Link
            href="/schemes"
            className="inline-flex items-center gap-2 rounded-full bg-[#FFB000] px-6 py-3.5 text-sm font-bold text-[#10122B] hover:bg-[#FFBC26]"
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
          className="space-y-6"
        >
          {applications.map((app, appIdx) => (
            <Tilt3D
              as="article"
              key={app.referenceId}
              id={`app-card-${app.referenceId}`}
              data-voqalize-target={`app-card-${app.referenceId}`}
              maxTilt={3.5}
              scale={1.008}
              style={{ animationDelay: `${Math.min(appIdx * 80, 320)}ms` }}
              className="js-panel card-enter-3d overflow-hidden hover:border-[#FFB000]/45 hover:shadow-[0_24px_56px_-22px_rgba(43,43,214,0.45)]"
            >
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b js-divider bg-white/[0.03] px-6 py-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border js-divider px-3 py-0.5 font-mono text-xs font-bold">
                      {app.referenceId}
                    </span>
                    <span className="js-badge-state inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold">
                      <Clock className="h-3 w-3" />
                      {app.currentStage}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-extrabold">
                    {app.schemeName}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    pointTo(
                      `app-card-${app.referenceId}`,
                      `Status: ${app.currentStage}`
                    )
                  }
                  className="js-chip inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
                >
                  <MousePointerClick className="h-3.5 w-3.5" />
                  Spotlight Card
                </button>
              </div>

              <div className="relative z-10 px-6 py-6">
                <ol className="grid gap-3 sm:grid-cols-4">
                  {TIMELINE_STAGES.map((stage, idx) => {
                    const done = idx < app.stageIndex;
                    const current = idx === app.stageIndex;
                    return (
                      <li
                        key={stage}
                        className={`rounded-2xl border p-3.5 transition-transform duration-200 hover:-translate-y-0.5 ${
                          done
                            ? "border-[#10A574]/50 bg-[#10A574]/15"
                            : current
                              ? "border-[#FFB000] bg-[#FFB000]/15"
                              : "js-divider bg-white/[0.02] opacity-70"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              done
                                ? "bg-[#10A574] text-white"
                                : current
                                  ? "status-dot-pulse bg-[#FFB000] text-[#10122B]"
                                  : "border js-divider"
                            }`}
                          >
                            {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                          </span>
                          <span className="text-xs font-bold">{stage}</span>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-5 grid gap-3 text-xs sm:grid-cols-3">
                  <div className="flex items-start gap-2.5 rounded-2xl border js-divider p-3.5">
                    <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#99A6FF]" />
                    <div>
                      <p className="font-bold">Applicant</p>
                      <p className="js-muted">
                        {app.applicantName} ({app.socialCategory})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-2xl border js-divider p-3.5">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10A574]" />
                    <div>
                      <p className="font-bold">Location / Institute</p>
                      <p className="js-muted">
                        {app.district}, {app.state} · {app.institutionName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-2xl border js-divider p-3.5">
                    <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB000]" />
                    <div>
                      <p className="font-bold">Bank &amp; DBT</p>
                      <p className="js-muted">
                        {app.bankName} (•••• {app.accountLast4}) ·{" "}
                        {app.aadhaarSeededDbt ? "NPCI Active" : "NPCI Pending"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border js-divider bg-white/[0.03] px-4 py-3 text-xs">
                  <p className="js-muted">
                    <strong className="text-[var(--ink)]">Latest Remark:</strong>{" "}
                    {app.remarks}
                  </p>
                  <Link
                    href={`/schemes/${app.schemeId}`}
                    className="js-link inline-flex items-center gap-1"
                  >
                    View Scheme Guide <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Tilt3D>
          ))}
        </section>
      </div>
    </div>
  );
}
