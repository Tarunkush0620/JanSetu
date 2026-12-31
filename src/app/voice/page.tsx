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

const CAPABILITIES = [
  {
    icon: Compass,
    title: "Open Any Page",
    desc: "Jump effortlessly across Home, Explorer, Guides, Forms, and Status hands-free.",
    tint: "text-[#99A6FF] bg-[#2B2BD6]/20",
  },
  {
    icon: Search,
    title: "Search 4,693 Schemes",
    desc: "Filter Central and State schemes by state, income, category, or age in milliseconds.",
    tint: "text-[#FFD266] bg-[#FFB000]/15",
  },
  {
    icon: MousePointerClick,
    title: "Point & Highlight",
    desc: "Spotlights required documents, benefits, and mandatory warnings directly on screen.",
    tint: "text-[#FFA8C5] bg-[#E0346C]/15",
  },
  {
    icon: BookOpenCheck,
    title: "Plain-Language Help",
    desc: "Explains NPCI Aadhaar seeding, DBT, e-KYC, and certificates in simple Hinglish.",
    tint: "text-[#C7CEFF] bg-[#6366F1]/18",
  },
  {
    icon: FilePenLine,
    title: "Fill Forms Live",
    desc: "Types your details as you speak and asks for confirmation before anything submits.",
    tint: "text-[#7CE5BE] bg-[#10A574]/15",
  },
  {
    icon: Activity,
    title: "Track Live Status",
    desc: "Opens your application timeline and reads out the latest stage and remark.",
    tint: "text-[#FFD266] bg-[#F59E0B]/15",
  },
];

export default function VoiceBrainPage() {
  return (
    <div className="pb-24">
      {/* Hide the floating Hosted Agent widget on /voice so users only use the Voice Studio */}
      <style>{`voqalize-site { display: none !important; }`}</style>
      <PageHero
        eyebrow="Voice Studio"
        title="Talk to JanSetu"
        subtitle="One natural conversation to discover, understand, and apply for all 4,693 Indian government schemes."
      />

      <div className="w-full space-y-12 px-6 pt-8 md:px-10 lg:px-14">
        <SelfHostedVoiceControl />

        {/* Calm Editorial Capability Grid */}
        <section>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              What you can do by voice
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="group rounded-[26px] border border-white/[0.07] bg-white/[0.025] p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-white/[0.16] hover:bg-white/[0.045]"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${item.tint}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9DA3CC]">
                    {item.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
