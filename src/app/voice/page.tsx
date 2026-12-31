"use client";

import React, { useEffect } from "react";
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
import { Tilt3D } from "@/components/Tilt3D";

const CAPABILITIES = [
  {
    num: "01",
    icon: Compass,
    title: "Open Any Page",
    desc: "Jump seamlessly across Home, Explorer, Guides, Forms, and Status without clicking.",
    example: "“UP scholarship kholo”",
    iconBg: "linear-gradient(135deg, #4B4BFF 0%, #2B2BD6 100%)",
    cardBg:
      "linear-gradient(155deg, rgba(43,43,214,0.18) 0%, rgba(20,22,51,0.92) 65%)",
    accent: "text-[#B6BDFF]",
    hover: "hover:border-[#5963FF]/50 hover:shadow-[0_20px_48px_-22px_rgba(43,43,214,0.65)]",
  },
  {
    num: "02",
    icon: Search,
    title: "Search 4,693 Schemes",
    desc: "Filter every Central and State scheme by state, income, category, or age in milliseconds.",
    example: "“Gujarat ke B.Tech scholarships”",
    iconBg: "linear-gradient(135deg, #FFD24D 0%, #F59E0B 100%)",
    iconDark: true,
    cardBg:
      "linear-gradient(155deg, rgba(255,176,0,0.14) 0%, rgba(20,22,51,0.92) 65%)",
    accent: "text-[#FFD266]",
    hover: "hover:border-[#FFB000]/50 hover:shadow-[0_20px_48px_-22px_rgba(255,176,0,0.4)]",
  },
  {
    num: "03",
    icon: MousePointerClick,
    title: "Point & Highlight",
    desc: "Spotlights required documents, benefits, and mandatory warnings directly on screen.",
    example: "“Warning box highlight karo”",
    iconBg: "linear-gradient(135deg, #F45B8C 0%, #C81E56 100%)",
    cardBg:
      "linear-gradient(155deg, rgba(224,52,108,0.15) 0%, rgba(20,22,51,0.92) 65%)",
    accent: "text-[#FFA8C5]",
    hover: "hover:border-[#E0346C]/50 hover:shadow-[0_20px_48px_-22px_rgba(224,52,108,0.45)]",
  },
  {
    num: "04",
    icon: BookOpenCheck,
    title: "Plain-Language Help",
    desc: "Explains NPCI Aadhaar seeding, DBT, e-KYC, and certificates in simple Hinglish.",
    example: "“NPCI seeding kya hota hai?”",
    iconBg: "linear-gradient(135deg, #818CF8 0%, #4F46E5 100%)",
    cardBg:
      "linear-gradient(155deg, rgba(99,102,241,0.16) 0%, rgba(20,22,51,0.92) 65%)",
    accent: "text-[#C7CEFF]",
    hover: "hover:border-[#818CF8]/50 hover:shadow-[0_20px_48px_-22px_rgba(99,102,241,0.5)]",
  },
  {
    num: "05",
    icon: FilePenLine,
    title: "Fill Forms Live",
    desc: "Types your details as you speak and asks for confirmation before anything submits.",
    example: "“Mera naam Aarav Sharma bhar do”",
    iconBg: "linear-gradient(135deg, #34D399 0%, #0A845B 100%)",
    iconDark: true,
    cardBg:
      "linear-gradient(155deg, rgba(16,165,116,0.15) 0%, rgba(20,22,51,0.92) 65%)",
    accent: "text-[#7CE5BE]",
    hover: "hover:border-[#10A574]/50 hover:shadow-[0_20px_48px_-22px_rgba(16,165,116,0.45)]",
  },
  {
    num: "06",
    icon: Activity,
    title: "Track Live Status",
    desc: "Opens your application timeline and reads out the latest stage and remark.",
    example: "“Mera scholarship status kya hai?”",
    iconBg: "linear-gradient(135deg, #FBBF24 0%, #D97706 100%)",
    iconDark: true,
    cardBg:
      "linear-gradient(155deg, rgba(245,158,11,0.14) 0%, rgba(20,22,51,0.92) 65%)",
    accent: "text-[#FFE082]",
    hover: "hover:border-[#F59E0B]/50 hover:shadow-[0_20px_48px_-22px_rgba(245,158,11,0.4)]",
  },
];

export default function VoiceBrainPage() {
  // Ensure the Hosted Agent floating pill stays hidden while on /voice (even with inline !important styles)
  useEffect(() => {
    const hide = () => {
      document.querySelectorAll("voqalize-site").forEach((el) => {
        const node = el as HTMLElement;
        node.style.setProperty("display", "none", "important");
        node.style.setProperty("visibility", "hidden", "important");
        node.style.setProperty("pointer-events", "none", "important");
      });
    };
    hide();
    const obs = new MutationObserver(hide);
    obs.observe(document.body, { childList: true });
    return () => {
      obs.disconnect();
      document.querySelectorAll("voqalize-site").forEach((el) => {
        const node = el as HTMLElement;
        node.style.removeProperty("display");
        node.style.setProperty("visibility", "visible", "important");
        node.style.setProperty("pointer-events", "auto", "important");
      });
    };
  }, []);

  return (
    <div className="pb-24">
      <PageHero
        eyebrow="Voice Studio · Live Control"
        title="Talk to JanSetu"
        subtitle="One natural conversation to search, understand, and apply for all 4,693 Indian government schemes."
      />

      <div className="w-full space-y-12 px-6 pt-8 md:px-10 lg:px-14">
        <SelfHostedVoiceControl />

        {/* Elevated Tonal Capability Grid */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                What you can do by voice
              </h2>
              <p className="mt-1 text-sm text-[#9DA3CC]">
                Every action happens live on screen in real time.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Tilt3D
                  as="article"
                  key={item.num}
                  maxTilt={6}
                  scale={1.02}
                  style={{
                    background: item.cardBg,
                    animationDelay: `${Math.min(idx * 55, 320)}ms`,
                  }}
                  className={`card-enter-3d group flex h-full flex-col overflow-hidden rounded-[28px] border border-white/[0.09] p-6 ${item.hover}`}
                >
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <span
                      style={{ background: item.iconBg }}
                      className={`depth-pop flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg ${
                        item.iconDark ? "text-[#10122B]" : "text-white"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="font-display text-2xl font-extrabold leading-none text-white/[0.14] transition-colors group-hover:text-white/30">
                      {item.num}
                    </span>
                  </div>

                  <h3 className="relative z-10 mt-5 font-display text-xl font-extrabold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="relative z-10 mt-2 flex-1 text-sm leading-relaxed text-[#B2B7DC]">
                    {item.desc}
                  </p>

                  <p
                    className={`relative z-10 mt-5 border-t border-white/[0.08] pt-3.5 text-xs font-semibold ${item.accent}`}
                  >
                    {item.example}
                  </p>
                </Tilt3D>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
