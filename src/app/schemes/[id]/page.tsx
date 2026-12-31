"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  IndianRupee,
  ListOrdered,
  Loader2,
  MapPin,
  MousePointerClick,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useJanSetu } from "@/components/JanSetuProvider";
import { PageHero } from "@/components/PageHero";

interface DetailScheme {
  id: string;
  name: string;
  state: string[];
  stateDisplay: string;
  level: "Central" | "State";
  category: string;
  rawCategories: string[];
  ministry: string;
  gender: string;
  caste: string[];
  maxIncome: number | null;
  minAge: number | null;
  maxAge: number | null;
  residence: string;
  bpl: boolean;
  disability: boolean;
  benefitShort: string;
  benefits: string;
  description: string;
  eligibilityText: string;
  applicationProcess: string;
  documents: string[];
  applyUrl: string;
  officialUrl: string;
}

interface CuratedTip {
  warningTitle: string;
  warningText: string;
  warningPlainHi: string;
}

export default function SchemeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { pointTo } = useJanSetu();

  const [scheme, setScheme] = useState<DetailScheme | null>(null);
  const [tip, setTip] = useState<CuratedTip | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundErr, setNotFoundErr] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/schemes/${encodeURIComponent(id)}`)
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((json) => {
        if (!alive) return;
        setScheme(json.scheme);
        setTip(json.curatedTip ?? null);
        setNotFoundErr(false);
      })
      .catch(() => {
        if (!alive) return;
        setNotFoundErr(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-36">
        <Loader2 className="h-9 w-9 animate-spin text-[#FFB000]" />
        <p className="js-muted mt-3 text-sm font-semibold">
          Loading scheme guide &amp; document checklist…
        </p>
      </div>
    );
  }

  if (notFoundErr || !scheme) {
    return (
      <div className="px-6 py-28 text-center">
        <h1 className="font-display text-3xl font-extrabold">Scheme not found</h1>
        <p className="js-muted mt-2 text-sm">
          Try searching across all 4,693 schemes in the Explorer.
        </p>
        <Link
          href="/schemes"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFB000] px-6 py-3 text-sm font-bold text-[#10122B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explorer
        </Link>
      </div>
    );
  }

  const eligibilityLines = scheme.eligibilityText
    ? scheme.eligibilityText
        .split("\n")
        .map((l) => l.replace(/^[-•*]\s*/, "").trim())
        .filter((l) => l.length > 3)
    : [];

  const processLines = scheme.applicationProcess
    ? scheme.applicationProcess
        .split("\n")
        .map((l) => l.replace(/^[-•*]\s*/, "").trim())
        .filter((l) => l.length > 3)
    : [];

  return (
    <div className="pb-24">
      <div id="scheme-overview" data-stage-thing="scheme-overview">
        <PageHero
          eyebrow={`${scheme.level === "Central" ? "Central · All India" : `${scheme.stateDisplay} State`} · ${scheme.category}`}
          title={scheme.name}
          subtitle={scheme.ministry}
          backLink={
            <Link
              href="/schemes"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/25"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to All-India Explorer
            </Link>
          }
          actions={
            <>
              <Link
                id="btn-start-application"
                href={`/apply/${scheme.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFB000] px-6 py-3.5 text-sm font-bold text-[#10122B] transition hover:bg-[#FFBC26]"
              >
                Start Guided Application
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  pointTo("scheme-warning-box", "Mandatory Alert — Read First")
                }
                className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/25"
              >
                <MousePointerClick className="h-4 w-4" />
                Spotlight Warning
              </button>
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-transparent px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Official myScheme Page
                <ExternalLink className="h-4 w-4" />
              </a>
            </>
          }
        />
      </div>

      <div className="w-full space-y-6 px-6 pt-8 md:px-10 lg:px-14">
        {/* Quick Key Facts Row */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="js-panel flex items-start gap-3.5 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#10A574]/20 text-[#10A574]">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div>
              <p className="js-muted text-xs font-bold uppercase tracking-wide">
                Key Benefit
              </p>
              <p className="mt-1 text-sm font-bold line-clamp-2">
                {scheme.benefitShort}
              </p>
            </div>
          </div>

          <div className="js-panel flex items-start gap-3.5 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFB000]/20 text-[#FFB000]">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="js-muted text-xs font-bold uppercase tracking-wide">
                Income &amp; Age
              </p>
              <p className="mt-1 text-sm font-bold">
                {scheme.maxIncome
                  ? `≤ ₹${scheme.maxIncome.toLocaleString("en-IN")}/yr`
                  : "Check official rules"}
                {scheme.minAge !== null || scheme.maxAge !== null
                  ? ` · Age ${scheme.minAge ?? 0}–${scheme.maxAge ?? "Any"}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="js-panel flex items-start gap-3.5 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2B2BD6]/25 text-[#99A6FF]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="js-muted text-xs font-bold uppercase tracking-wide">
                Caste / Residence
              </p>
              <p className="mt-1 text-sm font-bold capitalize">
                {scheme.caste.join(", ")} · {scheme.residence}
              </p>
            </div>
          </div>
        </div>

        {/* Mandatory Warning Box */}
        <section
          id="scheme-warning-box"
          data-voqalize-target="scheme-warning-box"
          data-stage-thing="scheme-warning"
          role="alert"
          className="rounded-[28px] border-2 border-[#FFB000] bg-[#FFB000]/15 p-6 sm:p-7"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFB000] text-[#10122B]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#FFD266]">
                {tip?.warningTitle ?? "Important: Aadhaar-Seeded NPCI DBT Check"}
              </h2>
              <p className="mt-1.5 text-sm font-medium leading-relaxed">
                {tip?.warningText ??
                  "Ensure your bank account is Aadhaar-seeded with the NPCI DBT mapper enabled and verify latest deadlines on the official myScheme / department portal before applying."}
              </p>
              <p className="js-panel mt-3.5 px-4 py-3 text-sm">
                <strong className="text-[#FFB000]">Plain Hinglish:</strong>{" "}
                {tip?.warningPlainHi ??
                  "Sirf Aadhaar link hona kaafi nahi hota. Bank se 'NPCI DBT mapping' chalu karwayein taaki sarkari paisa seedhe account mein aaye."}
              </p>
            </div>
          </div>
        </section>

        {/* Overview & Benefits */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="js-panel p-6 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold">Overview</h2>
            <p className="js-muted mt-3 text-sm leading-relaxed">
              {scheme.description || "Official Indian government welfare scheme indexed from myScheme.gov.in."}
            </p>
          </section>

          <section
            id="scheme-benefits"
            data-voqalize-target="scheme-benefits"
            className="js-panel p-6 sm:p-8"
          >
            <h2 className="font-display text-2xl font-extrabold">Benefits</h2>
            <div className="js-muted mt-3 whitespace-pre-line text-sm leading-relaxed">
              {scheme.benefits || scheme.benefitShort}
            </div>
          </section>
        </div>

        {/* Document Checklist */}
        <section
          id="document-checklist"
          data-stage-thing="document-checklist"
          className="js-panel p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#10A574]">
                <FileText className="h-4 w-4" />
                <span>Interactive Document Checklist</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold">
                Documents Required ({scheme.documents.length || "Check portal"})
              </h2>
            </div>
            <p className="js-muted text-xs">
              Click &ldquo;Point&rdquo; on any item to spotlight it.
            </p>
          </div>

          {scheme.documents.length === 0 ? (
            <p className="js-muted mt-4 rounded-2xl border js-divider p-4 text-sm">
              Standard KYC (Aadhaar, residence/domicile proof, and bank passbook) usually applies. Check the{" "}
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="js-link"
              >
                official scheme page
              </a>{" "}
              for the exact list.
            </p>
          ) : (
            <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {scheme.documents.map((doc, idx) => {
                const docId = `doc-${idx}`;
                return (
                  <div
                    key={docId}
                    id={docId}
                    data-voqalize-target={docId}
                    className="flex items-start justify-between gap-3 rounded-2xl border js-divider bg-white/[0.03] p-4 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#FFB000]/45 hover:bg-white/[0.055] hover:shadow-lg"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10A574]" />
                      <p className="text-sm font-medium">{doc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => pointTo(docId, doc.slice(0, 48))}
                      className="js-chip shrink-0 px-3 py-1 text-[11px] font-bold"
                    >
                      Point
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Eligibility & Application Process */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section
            id="eligibility-rules"
            data-stage-thing="eligibility-rules"
            className="js-panel p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              <ShieldCheck className="h-5 w-5 text-[#10A574]" />
              <h2 className="font-display text-2xl font-extrabold">Eligibility Criteria</h2>
            </div>
            {eligibilityLines.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {eligibilityLines.slice(0, 14).map((line, i) => (
                  <li key={i} className="js-muted flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10A574]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="js-muted mt-3 text-sm">
                See full eligibility details on the official portal.
              </p>
            )}
          </section>

          <section
            id="application-steps"
            data-stage-thing="application-steps"
            className="js-panel p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              <ListOrdered className="h-5 w-5 text-[#E0346C]" />
              <h2 className="font-display text-2xl font-extrabold">Application Process</h2>
            </div>
            {processLines.length > 0 ? (
              <ol className="mt-4 space-y-2.5">
                {processLines.slice(0, 12).map((line, i) => (
                  <li key={i} className="js-muted flex items-start gap-2.5 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2B2BD6] text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="js-muted mt-3 text-sm">
                Apply online via{" "}
                <a
                  href={scheme.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="js-link"
                >
                  official portal
                </a>
                .
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
