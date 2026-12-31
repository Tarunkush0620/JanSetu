"use client";

import React from "react";
import {
  Baby,
  Briefcase,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Sprout,
  Users,
  Wallet,
} from "lucide-react";

const STATE_CODE: Record<string, string> = {
  "All India": "IN",
  "Andaman and Nicobar Islands": "AN",
  "Andhra Pradesh": "AP",
  "Arunachal Pradesh": "AR",
  Assam: "AS",
  Bihar: "BR",
  Chandigarh: "CH",
  Chhattisgarh: "CG",
  "Dadra and Nagar Haveli and Daman and Diu": "DN",
  Delhi: "DL",
  Goa: "GA",
  Gujarat: "GJ",
  Haryana: "HR",
  "Himachal Pradesh": "HP",
  "Jammu and Kashmir": "JK",
  Jharkhand: "JH",
  Karnataka: "KA",
  Kerala: "KL",
  Ladakh: "LA",
  Lakshadweep: "LD",
  "Madhya Pradesh": "MP",
  Maharashtra: "MH",
  Manipur: "MN",
  Meghalaya: "ML",
  Mizoram: "MZ",
  Nagaland: "NL",
  Odisha: "OD",
  Puducherry: "PY",
  Punjab: "PB",
  Rajasthan: "RJ",
  Sikkim: "SK",
  "Tamil Nadu": "TN",
  Telangana: "TS",
  Tripura: "TR",
  "Uttar Pradesh": "UP",
  Uttarakhand: "UK",
  "West Bengal": "WB",
};

const CAT_ACCENT: Record<
  string,
  { bar: string; badge: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Scholarship: { bar: "#FFB000", badge: "#FFB000", icon: GraduationCap },
  Agriculture: { bar: "#10A574", badge: "#7FE0B0", icon: Sprout },
  Healthcare: { bar: "#E0346C", badge: "#FF9DBB", icon: HeartPulse },
  Housing: { bar: "#F97316", badge: "#FFC78A", icon: Home },
  Finance: { bar: "#3B82F6", badge: "#9DB4FF", icon: Wallet },
  "Women & Child": { bar: "#A855F7", badge: "#D7B3FF", icon: Baby },
  "Social Welfare": { bar: "#6366F1", badge: "#C7CEFF", icon: Users },
  "Skills & Jobs": { bar: "#06B6D4", badge: "#BAE6FD", icon: Briefcase },
  "Public Services": { bar: "#64748B", badge: "#CBD5E1", icon: Landmark },
  General: { bar: "#64748B", badge: "#CBD5E1", icon: Landmark },
};

export function getCategoryAccent(category: string): string {
  return CAT_ACCENT[category]?.bar ?? "#2B2BD6";
}

function getOrgMonogram(name: string, ministry: string): { text: string; bg: string; fg: string } | null {
  const hay = `${name} ${ministry}`.toLowerCase();
  if (hay.includes("aicte")) return { text: "AICTE", bg: "#0F2942", fg: "#FFB000" };
  if (hay.includes("pm-kisan") || hay.includes("kisan samman")) return { text: "KISAN", bg: "#06704E", fg: "#FFFFFF" };
  if (hay.includes("ayushman") || hay.includes("pm-jay")) return { text: "PMJAY", bg: "#B0205A", fg: "#FFFFFF" };
  if (hay.includes("awas")) return { text: "PMAY", bg: "#D97706", fg: "#FFFFFF" };
  if (hay.includes("mudra") || hay.includes("pmmy")) return { text: "MUDRA", bg: "#1E3A8A", fg: "#FFB000" };
  if (hay.includes("vishwakarma")) return { text: "PMVY", bg: "#7C2D12", fg: "#FFD266" };
  if (hay.includes("ujjwala")) return { text: "PMUY", bg: "#0E7490", fg: "#FFFFFF" };
  if (hay.includes("surya ghar")) return { text: "SOLAR", bg: "#CA8A04", fg: "#10122B" };
  if (hay.includes("sukanya")) return { text: "SSY", bg: "#BE185D", fg: "#FFFFFF" };
  if (hay.includes("msme") || hay.includes("micro, small")) return { text: "MSME", bg: "#1E293B", fg: "#FDE047" };
  return null;
}

function getOfficialLogo(name: string, ministry: string, stateDisplay: string): { src: string; alt: string } | null {
  const hay = `${name} ${ministry} ${stateDisplay}`.toLowerCase();
  if (hay.includes("aicte")) return { src: "/logos/aicte.png", alt: "AICTE official logo" };
  if (hay.includes("ayushman") || hay.includes("pm-jay") || hay.includes("pmjay")) return { src: "/logos/pmjay.png", alt: "Ayushman Bharat PM-JAY official logo" };
  if (hay.includes("awas") || hay.includes("pmay")) return { src: "/logos/pmay.png", alt: "PM Awas Yojana official logo" };
  if (hay.includes("mudra") || hay.includes("pmmy")) return { src: "/logos/pm-mudra.svg", alt: "PM Mudra Yojana official logo" };
  if (hay.includes("vishwakarma")) return { src: "/logos/pm-vishwakarma.svg", alt: "PM Vishwakarma official logo" };
  if (hay.includes("national scholarship") || hay.includes("nsp")) return { src: "/logos/nsp-logo.svg", alt: "National Scholarship Portal official logo" };
  if (stateDisplay === "Uttar Pradesh" || hay.includes("uttar pradesh")) return { src: "/logos/up-seal.svg", alt: "Government of Uttar Pradesh official seal" };
  return null;
}

export function SchemeSeal({
  name,
  ministry,
  stateDisplay,
  level,
  category,
}: {
  name: string;
  ministry: string;
  stateDisplay: string;
  level: "Central" | "State";
  category: string;
}) {
  const cat = CAT_ACCENT[category] ?? CAT_ACCENT.General;
  const Icon = cat.icon;
  const code = STATE_CODE[stateDisplay] ?? "IN";
  const officialLogo = getOfficialLogo(name, ministry, stateDisplay);
  const org = getOrgMonogram(name, ministry);

  return (
    <div className="relative h-14 w-14 shrink-0">
      {officialLogo ? (
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md ring-2 ring-[#FFB000]/50"
          title={officialLogo.alt}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={officialLogo.src}
            alt={officialLogo.alt}
            className="h-full w-full object-contain"
          />
        </div>
      ) : level === "Central" ? (
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md ring-2 ring-[#FFB000]/45"
          title="Government of India Official Emblem"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/emblem-india.svg"
            alt="State Emblem of India"
            className="h-full w-full object-contain"
          />
        </div>
      ) : org ? (
        <div
          className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl shadow-md ring-2 ring-white/20"
          style={{ backgroundColor: org.bg, color: org.fg }}
          title={ministry}
        >
          <span className="font-display text-[11px] font-extrabold tracking-tight leading-none">
            {org.text}
          </span>
          <span className="mt-0.5 text-[8px] font-bold opacity-80">GOV.IN</span>
        </div>
      ) : (
        <div
          className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-white shadow-md ring-2"
          style={{ borderColor: cat.bar, color: "#10122B" }}
          title={`Government of ${stateDisplay}`}
        >
          <span className="font-display text-lg font-extrabold leading-none tracking-tight text-[#0F2942]">
            {code}
          </span>
          <span
            className="mt-0.5 rounded px-1 py-[1px] text-[7px] font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: cat.bar }}
          >
            GOV
          </span>
        </div>
      )}

      {/* Tiny category emblem badge on bottom-right corner */}
      <span
        className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#181A38] text-[#10122B] shadow-sm"
        style={{ backgroundColor: cat.badge }}
        aria-hidden="true"
      >
        <Icon className="h-3 w-3" />
      </span>
    </div>
  );
}
