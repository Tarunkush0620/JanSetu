"use client";

import React from "react";
import {
  Activity,
  BookOpenCheck,
  Compass,
  FilePenLine,
  MousePointerClick,
  Search,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { SelfHostedVoiceControl } from "@/components/SelfHostedVoiceControl";

const TOOL_CAPABILITIES = [
  {
    icon: Compass,
    group: "GO",
    title: "Open Any Page Instantly",
    desc: "Switches smoothly between Home, Explorer, Scheme Guides, Application Form, and Status Tracker.",
    tools: ["navigate", "open_scheme", "start_apply"],
    bar: "#2B2BD6",
    iconBg: "linear-gradient(135deg, #4B4BFF 0%, #2B2BD6 100%)",
    pillClass: "bg-[#2B2BD6]/25 text-[#C7CEFF] border-[#5963FF]/45",
    glow: "hover:border-[#5963FF]/65 hover:shadow-[0_20px_44px_-18px_rgba(43,43,214,0.65)]",
  },
  {
    icon: Search,
    group: "FIND",
    title: "Search 4,693 Schemes",
    desc: "Filters every Central & State scheme by state, category, gender, caste, income, and age in milliseconds.",
    tools: ["search_schemes"],
    bar: "#FFB000",
    iconBg: "linear-gradient(135deg, #FFD24D 0%, #F59E0B 100%)",
    iconDark: true,
    pillClass: "bg-[#FFB000]/18 text-[#FFD266] border-[#FFB000]/45",
    glow: "hover:border-[#FFB000]/65 hover:shadow-[0_20px_44px_-18px_rgba(255,176,0,0.45)]",
  },
  {
    icon: MousePointerClick,
    group: "POINT",
    title: "Spotlight Key Sections",
    desc: "Scrolls straight to required documents, benefits, or mandatory warning alerts with a glowing ring.",
    tools: ["point_to_element"],
    bar: "#E0346C",
    iconBg: "linear-gradient(135deg, #F45B8C 0%, #C81E56 100%)",
    pillClass: "bg-[#E0346C]/20 text-[#FFA8C5] border-[#E0346C]/45",
    glow: "hover:border-[#E0346C]/65 hover:shadow-[0_20px_44px_-18px_rgba(224,52,108,0.5)]",
  },
  {
    icon: BookOpenCheck,
    group: "EXPLAIN",
    title: "Plain-Language Help",
    desc: "Breaks down NPCI Aadhaar seeding, DBT, e-KYC, Domicile, Income, and Bonafide terms in simple Hinglish.",
    tools: ["explain_jargon"],
    bar: "#6366F1",
    iconBg: "linear-gradient(135deg, #818CF8 0%, #4F46E5 100%)",
    pillClass: "bg-[#6366F1]/22 text-[#D3D6FF] border-[#818CF8]/45",
    glow: "hover:border-[#818CF8]/65 hover:shadow-[0_20px_44px_-18px_rgba(99,102,241,0.5)]",
  },
  {
    icon: FilePenLine,
    group: "FILL & SUBMIT",
    title: "Fill Forms Hands-Free",
    desc: "Types your details live with a green flash and asks for your verbal confirmation before submitting.",
    tools: ["fill_fields", "set_step", "confirm_submit"],
    bar: "#10A574",
    iconBg: "linear-gradient(135deg, #2AD097 0%, #0A845B 100%)",
    pillClass: "bg-[#10A574]/20 text-[#7CE5BE] border-[#10A574]/45",
    glow: "hover:border-[#10A574]/65 hover:shadow-[0_20px_44px_-18px_rgba(16,165,116,0.5)]",
  },
  {
    icon: Activity,
    group: "TRACK",
    title: "Check Live Status",
    desc: "Opens your application tracker, highlights the card, and reads back the latest stage and remark.",
    tools: ["check_status"],
    bar: "#F59E0B",
    iconBg: "linear-gradient(135deg, #FBBF24 0%, #D97706 100%)",
    iconDark: true,
    pillClass: "bg-[#FFB000]/18 text-[#FFD266] border-[#FFB000]/45",
    glow: "hover:border-[#FFB000]/65 hover:shadow-[0_20px_44px_-18px_rgba(245,158,11,0.45)]",
  },
];

export default function VoiceBrainPage() {
  return (
    <div className="pb-24">
      {/* Hide the floating Hosted Agent widget on /voice so users only use the Self-Hosted Brain studio */}
      <style>{`voqalize-site { display: none !important; }`}</style>
      <PageHero
        eyebrow="Live Voice Assistant · Hands-Free Control"
        title="JanSetu Voice Studio"
        subtitle="Speak naturally in your language and watch JanSetu search, explain, highlight, fill, and track all 4,693 Indian government schemes."
        badge={
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
              <p className="font-display text-2xl font-extrabold text-[#FFB000]">
                4,693
              </p>
              <p className="text-[11px] font-semibold text-white/80">
                Schemes
              </p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
              <p className="font-display text-2xl font-extrabold text-white">
                11
              </p>
              <p className="text-[11px] font-semibold text-white/80">
                Voice Actions
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm sm:col-span-1">
              <p className="font-display text-2xl font-extrabold text-[#7CE5BE]">
                9
              </p>
              <p className="text-[11px] font-semibold text-white/80">
                Languages
              </p>
            </div>
          </div>
        }
      />

      <div className="w-full space-y-8 px-6 pt-8 md:px-10 lg:px-14">
        <SelfHostedVoiceControl />

        {/* Capabilities Showcase */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">
                What Your Voice Can Control
              </h2>
              <p className="js-muted mt-1 text-sm">
                Everything runs live on screen — no typing or digging through
                menus.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.group}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-white/10 bg-[var(--card)]/95 p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 ${item.glow}`}
                >
                  {/* Top colored accent bar */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1.5 opacity-90 transition-opacity group-hover:opacity-100"
                    style={{ backgroundColor: item.bar }}
                  />

                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${
                        item.iconDark ? "text-[#10122B]" : "text-white"
                      }`}
                      style={{ background: item.iconBg }}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-[0.08em] ${item.pillClass}`}
                    >
                      {item.group}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-extrabold leading-snug text-white">
                    {item.title}
                  </h3>
                  <p className="js-muted mt-2 flex-1 text-sm leading-relaxed">
                    {item.desc}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-dashed border-white/10 pt-3.5">
                    {item.tools.map((t) => (
                      <code
                        key={t}
                        className="rounded-lg bg-white/[0.06] px-2 py-1 font-mono text-[10px] font-semibold text-[#C7CEFF]"
                      >
                        {t}
                      </code>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
