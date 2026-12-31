"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Copy,
  Cpu,
  ExternalLink,
  FileEdit,
  Filter,
  Pointer,
  SearchCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { SelfHostedVoiceControl } from "@/components/SelfHostedVoiceControl";

interface SamplePrompt {
  tag: string;
  tool: string;
  text: string;
  tone: string;
}

const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    tag: "Filter Schemes",
    tool: "search_schemes",
    text: "Gujarat ke B.Tech scholarships dikhao jinki income limit 5 lakh se kam ho",
    tone: "bg-[#FFB000]/15 text-[#FFD266] border-[#FFB000]/40",
  },
  {
    tag: "Point & Explain",
    tool: "point_to_element",
    text: "UP Post-Matric Scholarship kholo aur mandatory warning box highlight karo",
    tone: "bg-[#E0346C]/15 text-[#FFA8C5] border-[#E0346C]/40",
  },
  {
    tag: "Jargon Helper",
    tool: "explain_jargon",
    text: "NPCI Aadhaar seeding ka matlab simple Hinglish mein samjhao",
    tone: "bg-[#2B2BD6]/25 text-[#C7CEFF] border-[#5963FF]/45",
  },
  {
    tag: "Auto-Fill Form",
    tool: "fill_form_fields",
    text: "Application form kholo aur mera naam Aarav Sharma, state Uttar Pradesh, district Lucknow bhar do",
    tone: "bg-[#10A574]/15 text-[#7CE5BE] border-[#10A574]/40",
  },
  {
    tag: "Status Tracker",
    tool: "check_application_status",
    text: "Mera scholarship status kya hai?",
    tone: "bg-[#2B2BD6]/25 text-[#C7CEFF] border-[#5963FF]/45",
  },
];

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

const START_CMD = "brain\\.venv\\Scripts\\python.exe brain\\run.py";

export default function VoiceBrainPage() {
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const copyText = async (text: string, isCmd = false) => {
    try {
      await navigator.clipboard.writeText(text);
      if (isCmd) {
        setCopiedCmd(true);
        window.setTimeout(() => setCopiedCmd(false), 1800);
      } else {
        setCopiedPrompt(text);
        window.setTimeout(() => setCopiedPrompt(null), 1800);
      }
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="pb-32">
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

        {/* Try Saying + Tool Matrix */}
        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          {/* Interactive Prompt Cards */}
          <section className="js-panel p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-extrabold">
                  Try Saying These Live
                </h2>
                <p className="js-muted mt-1 text-xs">
                  Speak naturally in Hinglish, Hindi, or English — click any card
                  to copy.
                </p>
              </div>
              <Sparkles className="h-5 w-5 shrink-0 text-[#FFB000]" />
            </div>

            <div className="mt-5 space-y-2.5">
              {SAMPLE_PROMPTS.map((p) => {
                const isCopied = copiedPrompt === p.text;
                return (
                  <button
                    key={p.text}
                    type="button"
                    onClick={() => copyText(p.text)}
                    className="group flex w-full items-start justify-between gap-3 rounded-2xl border js-divider bg-white/[0.03] px-4 py-3.5 text-left transition hover:border-[#5963FF]/55 hover:bg-[#2B2BD6]/15"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${p.tone}`}
                        >
                          {p.tag}
                        </span>
                        <code className="js-muted text-[10px]">
                          → {p.tool}
                        </code>
                      </div>
                      <p className="mt-2 text-sm font-semibold leading-snug">
                        &ldquo;{p.text}&rdquo;
                      </p>
                    </div>
                    <span className="mt-1 shrink-0 rounded-full border js-divider bg-white/[0.04] p-2 js-muted transition group-hover:text-white">
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#10A574]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 11-Tool Agent Capability Matrix */}
          <section className="js-panel p-6 sm:p-7">
            <h2 className="font-display text-2xl font-extrabold">
              What the Brain Can Control
            </h2>
            <p className="js-muted mt-1 text-xs">
              Typed RTVI <code className="rounded bg-white/10 px-1">ui-command</code>{" "}
              tools running in-memory (&lt;5 ms latency, well inside Voqalize&apos;s
              20 ms limit).
            </p>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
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
                    <p className="mt-2 font-mono text-[10px] text-[#C7CEFF] break-words">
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

        {/* Bottom Cortex Status & Quick Navigation */}
        <section className="js-panel p-6 sm:p-7">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#FFB000]">
                <Cpu className="h-4 w-4" />
                <span>Local Self-Hosted Cortex Brain (No Tunnel Required)</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#10A574]/45 bg-[#10A574]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#7CE5BE]">
                  Cortex Relay
                </span>
              </div>
              <p className="js-muted mt-2 text-xs leading-relaxed">
                Your Python worker dials out securely to{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5">
                  wss://cortex.prod.voqalize.com/agent
                </code>{" "}
                using <code className="rounded bg-white/10 px-1.5 py-0.5">brain/.env</code>.
                Restart anytime with:
              </p>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border js-divider bg-[#08091A] px-4 py-3">
                <code className="overflow-x-auto text-xs text-[#C7CEFF] whitespace-nowrap">
                  {START_CMD}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(START_CMD, true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20"
                >
                  {copiedCmd ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10A574]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#10A574]/40 bg-[#10A574]/10 p-4 text-xs">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#10A574]" />
                <span className="js-muted leading-relaxed">
                  Final form submission is always guarded by a{" "}
                  <strong className="text-white">Safety Confirmation Modal</strong>
                  . The agent never submits personal data without your explicit
                  verbal yes.
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/schemes"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2B2BD6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#3A3AE6]"
                >
                  Explore 4,693 Schemes
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/apply/up-post-matric-scholarship"
                  className="js-chip inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold"
                >
                  Try Form Wizard
                </Link>
                <Link
                  href="/status"
                  className="js-chip inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold"
                >
                  Status Tracker
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
