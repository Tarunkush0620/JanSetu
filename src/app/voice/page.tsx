"use client";

import React from "react";
import {
  BookOpen,
  Compass,
  FileEdit,
  Filter,
  Pointer,
  SearchCheck,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { SelfHostedVoiceControl } from "@/components/SelfHostedVoiceControl";

const TOOL_CAPABILITIES = [
  {
    icon: Compass,
    group: "GO",
    name: "navigate / open_scheme_details / start_application",
    desc: "Switches pages across /, /schemes, /schemes/[id], /apply/[id], and /status hands-free.",
    color: "text-[#9FA8FF] bg-[#2B2BD6]/25",
  },
  {
    icon: Filter,
    group: "FIND",
    name: "search_schemes",
    desc: "Filters all 4,693 Central & State schemes by state, category, gender, caste, income, age, and query in <5 ms.",
    color: "text-[#FFD266] bg-[#FFB000]/15",
  },
  {
    icon: Pointer,
    group: "POINT",
    name: "point_to_element",
    desc: "Scrolls directly to documents, benefits, or warning alerts with a glowing animated spotlight ring.",
    color: "text-[#FFA8C5] bg-[#E0346C]/15",
  },
  {
    icon: BookOpen,
    group: "EXPLAIN",
    name: "explain_jargon",
    desc: "Breaks down NPCI Aadhaar seeding, DBT, e-KYC, Domicile, Income, and Bonafide terms in plain Hinglish.",
    color: "text-[#C7CEFF] bg-[#5963FF]/20",
  },
  {
    icon: FileEdit,
    group: "FILL & PRESS",
    name: "fill_form_fields / set_form_step / trigger_submit_review / confirm_and_submit",
    desc: "Populates fields live with a green flash and requires explicit verbal confirmation before submitting.",
    color: "text-[#7CE5BE] bg-[#10A574]/15",
  },
  {
    icon: SearchCheck,
    group: "TRACK",
    name: "check_application_status",
    desc: "Reads back the latest stage and remarks from your local application tracker while highlighting the card.",
    color: "text-[#FFD266] bg-[#FFB000]/15",
  },
];

export default function VoiceBrainPage() {
  return (
    <div className="pb-24">
      {/* Hide the floating Hosted Agent widget on /voice so users only use the Self-Hosted Brain studio */}
      <style>{`voqalize-site { display: none !important; }`}</style>
      <PageHero
        eyebrow="Self-Hosted Voqalize Python Brain · Cortex Relay"
        title="JanSetu Brain Live Control Room"
        subtitle="Talk directly to your Gemini-powered voqalize-agent-sdk 0.18.0 brain with 11 typed tools operating all 4,693 Indian government schemes."
        badge={
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
              <p className="font-display text-2xl font-extrabold text-[#FFB000]">
                4,693
              </p>
              <p className="text-[11px] font-semibold text-white/80">
                Schemes Indexed
              </p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
              <p className="font-display text-2xl font-extrabold text-white">
                11
              </p>
              <p className="text-[11px] font-semibold text-white/80">
                Live UI Tools
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-center backdrop-blur-sm sm:col-span-1">
              <p className="font-display text-2xl font-extrabold text-[#7CE5BE]">
                9
              </p>
              <p className="text-[11px] font-semibold text-white/80">
                Indian Languages
              </p>
            </div>
          </div>
        }
      />

      <div className="w-full space-y-8 px-6 pt-8 md:px-10 lg:px-14">
        <SelfHostedVoiceControl />

        {/* 11-Tool Agent Capability Matrix (balanced full-width 3x2 grid) */}
        <section className="js-panel p-6 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold">
            What the Brain Can Control
          </h2>
          <p className="js-muted mt-1 text-xs">
            Typed RTVI <code className="rounded bg-white/10 px-1">ui-command</code>{" "}
            tools running in-memory (&lt;5 ms latency, well inside Voqalize&apos;s
            20 ms limit).
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.group}
                  className="rounded-2xl border js-divider bg-white/[0.03] p-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-xs font-extrabold tracking-wider text-white">
                      {item.group}
                    </span>
                  </div>
                  <p className="mt-2 break-words font-mono text-[10px] text-[#C7CEFF]">
                    {item.name}
                  </p>
                  <p className="js-muted mt-1.5 text-xs leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
