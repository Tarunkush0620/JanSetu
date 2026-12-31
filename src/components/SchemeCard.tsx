"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  BookOpen,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Sprout,
  Users,
  Volume2,
  Wallet,
} from "lucide-react";
import type { Scheme } from "@/types/jansetu";
import { Tilt3D } from "@/components/Tilt3D";

const CATEGORY_STYLE: Record<
  Scheme["category"],
  { bg: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Scholarship: { bg: "#FFB000", icon: GraduationCap },
  Agriculture: { bg: "#7FE0B0", icon: Sprout },
  Healthcare: { bg: "#FF9DBB", icon: HeartPulse },
  Housing: { bg: "#FFC78A", icon: Home },
  Finance: { bg: "#9DB4FF", icon: Wallet },
  Pension: { bg: "#C7CEFF", icon: Users },
  "Women & Child": { bg: "#D7B3FF", icon: Baby },
};

export function SchemeCard({ scheme }: { scheme: Scheme }) {
  const style = CATEGORY_STYLE[scheme.category] ?? {
    bg: "#9DB4FF",
    icon: scheme.category === "Scholarship" ? BookOpen : Landmark,
  };
  const Icon = style.icon;

  const speakSummary = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(
        `${scheme.name}. ${scheme.benefitAmount}. For ${scheme.state}.`
      );
      u.lang = "en-IN";
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <Tilt3D
      as="article"
      id={`scheme-card-${scheme.id}`}
      data-voqalize-target={`scheme-card-${scheme.id}`}
      maxTilt={6}
      scale={1.018}
      className="card-enter-3d scheme-card-tilt flex h-full flex-col justify-between overflow-hidden rounded-[24px] border border-[#10122B]/10 bg-white p-6 shadow-sm hover:border-[#2B2BD6]/35 hover:shadow-xl"
    >
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div
            className="depth-pop flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl text-[#10122B]"
            style={{ backgroundColor: style.bg }}
          >
            <Icon className="h-6 w-6" />
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
              scheme.level === "State"
                ? "bg-[#FFF5D6] text-[#8F6000]"
                : "bg-[#ECECFF] text-[#2B2BD6]"
            }`}
          >
            {scheme.level === "State" ? scheme.state : "All India"}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-bold leading-tight text-[#10122B]">
          {scheme.name}
        </h3>
        <strong className="mt-2 block font-display text-[1.45rem] font-extrabold leading-tight text-[#2B2BD6]">
          {scheme.benefitAmount}
        </strong>
        <p className="mt-2 line-clamp-2 text-sm text-[#53567A]">
          {scheme.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#53567A]">
          <span className="rounded-full bg-[#F5F6FD] px-2.5 py-1 font-semibold text-[#10122B]">
            For {scheme.category}
          </span>
          <span className="truncate">{scheme.maxIncomeLabel}</span>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-dashed border-[#10122B]/10 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={speakSummary}
          aria-label={`Listen to ${scheme.name}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#10122B] hover:text-[#2B2BD6] transition"
        >
          <Volume2 className="h-4 w-4 text-[#E0346C]" />
          Listen
        </button>

        <div className="flex items-center gap-2">
          <Link
            href={`/schemes/${scheme.id}`}
            className="inline-flex items-center gap-1 rounded-full bg-[#2B2BD6] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E1EA8]"
          >
            Guide
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/apply/${scheme.id}`}
            className="inline-flex items-center rounded-full border border-[#10122B]/15 bg-[#F5F6FD] px-3.5 py-2 text-xs font-bold text-[#10122B] transition hover:border-[#FFB000] hover:bg-[#FFF5D6]"
          >
            Apply
          </Link>
        </div>
      </div>
    </Tilt3D>
  );
}
