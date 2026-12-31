"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  Globe2,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { useVoiceSession } from "@/components/VoiceSessionContext";

const VOICE_LANGUAGES = [
  { code: "hi", label: "Hindi / Hinglish", native: "हिन्दी" },
  { code: "en", label: "English (India)", native: "English" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ" },
];

const QUICK_HINTS = [
  "UP scholarship kholo",
  "PM Kisan batao",
  "Ayushman Bharat",
];

function formatDuration(totalSec: number) {
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function SelfHostedVoiceControl() {
  const {
    language,
    setLanguage,
    status,
    errorMsg,
    muted,
    elapsedSec,
    botReady,
    speakingState,
    logs,
    clearLogs,
    transcript,
    clearTranscript,
    startCall,
    endCall,
    toggleMute,
  } = useVoiceSession();

  const [rightTab, setRightTab] = useState<"transcript" | "activity">(
    "transcript"
  );

  const uiLogs = useMemo(
    () => logs.filter((l) => !l.command.startsWith("session_")),
    [logs]
  );

  const activeLang =
    VOICE_LANGUAGES.find((l) => l.code === language) ?? VOICE_LANGUAGES[0];

  const isLive = status === "connected";
  const isConnecting = status === "connecting";
  const isError = status === "error";

  return (
    <div className="overflow-hidden rounded-[36px] border border-white/[0.11] bg-[#141633] shadow-[0_34px_90px_-30px_rgba(43,43,214,0.55)]">
      <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left: Rich Ultramarine Radial Voice Stage */}
        <div
          className="relative flex flex-col items-center justify-center overflow-hidden px-6 py-12 text-center sm:px-10 sm:py-14"
          style={{
            background: isLive
              ? "radial-gradient(circle at 50% 34%, rgba(16,165,116,0.28) 0%, rgba(28,32,96,0.65) 45%, #12142F 85%)"
              : isConnecting
                ? "radial-gradient(circle at 50% 34%, rgba(255,176,0,0.26) 0%, rgba(43,43,214,0.42) 48%, #12142F 85%)"
                : "radial-gradient(circle at 50% 34%, rgba(43,43,214,0.52) 0%, rgba(27,29,88,0.68) 46%, #12142F 88%)",
          }}
        >
          {/* Subtle decorative concentric background arcs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[38%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.05]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[38%] h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.035]"
          />

          <div className="relative z-10 flex w-full max-w-lg flex-col items-center">
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full ${
                  isLive
                    ? muted
                      ? "bg-[#E0346C]"
                      : "animate-pulse bg-[#34D399]"
                    : isConnecting
                      ? "animate-ping bg-[#FFB000]"
                      : isError
                        ? "bg-[#E0346C]"
                        : "bg-[#FFB000]"
                }`}
              />
              <span>
                {isLive
                  ? botReady
                    ? muted
                      ? `Muted · ${formatDuration(elapsedSec)}`
                      : speakingState === "bot"
                        ? `Speaking · ${formatDuration(elapsedSec)}`
                        : speakingState === "user"
                          ? `Listening · ${formatDuration(elapsedSec)}`
                          : `Live · ${formatDuration(elapsedSec)}`
                    : "Syncing voice…"
                  : isConnecting
                    ? "Connecting voice…"
                    : isError
                      ? "Connection error"
                      : "Voice Studio · Ready"}
              </span>
            </div>

            {/* Sculptural 3D Orbiting Voice Orb */}
            <button
              type="button"
              onClick={isLive ? toggleMute : startCall}
              disabled={isConnecting}
              aria-label={
                isLive
                  ? muted
                    ? "Unmute microphone"
                    : "Mute microphone"
                  : "Start live voice conversation"
              }
              className="orb-3d-stage group relative mt-8 flex h-44 w-44 items-center justify-center rounded-full transition-transform duration-300 ease-out hover:scale-[1.06] active:scale-[0.97] disabled:opacity-75 sm:h-48 sm:w-48"
            >
              {/* Soft volumetric halo */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-4 rounded-full blur-2xl transition-colors duration-500 ${
                  isLive
                    ? muted
                      ? "bg-[#E0346C]/35"
                      : "bg-[#10A574]/45"
                    : isConnecting
                      ? "bg-[#FFB000]/45"
                      : "bg-[#FFB000]/28 group-hover:bg-[#FFB000]/42"
                }`}
              />
              {/* 3D Gyroscope Orbiting Rings */}
              <span
                aria-hidden="true"
                className={`orb-ring-a pointer-events-none absolute inset-1 rounded-full border-2 ${
                  isLive && !muted
                    ? "orb-ring-fast border-[#34D399]/75 shadow-[0_0_20px_rgba(52,211,153,0.45)]"
                    : isConnecting
                      ? "orb-ring-fast border-[#FFD666]/75"
                      : "border-[#FFD666]/45 group-hover:border-[#FFD666]/75"
                }`}
              />
              <span
                aria-hidden="true"
                className={`orb-ring-b pointer-events-none absolute inset-2.5 rounded-full border ${
                  isLive && !muted
                    ? "orb-ring-fast border-[#7CE5BE]/60"
                    : isConnecting
                      ? "orb-ring-fast border-[#FFB000]/55"
                      : "border-[#99A6FF]/45 group-hover:border-[#99A6FF]/75"
                }`}
              />
              <span
                aria-hidden="true"
                className={`orb-ring-c pointer-events-none absolute inset-4 rounded-full border border-dashed ${
                  isLive && !muted
                    ? "orb-ring-fast border-[#A7F3D0]/55"
                    : "border-white/30 group-hover:border-white/55"
                }`}
              />
              {/* Expanding live pulse */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-1 rounded-full border transition-all duration-700 ${
                  isLive && !muted
                    ? "animate-ping border-[#34D399]/35"
                    : isConnecting
                      ? "animate-pulse border-[#FFB000]/40"
                      : "border-transparent"
                }`}
              />
              {/* Floating 3D Glass Core Sphere */}
              <span
                className={`orb-core-float relative z-10 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full shadow-[0_24px_54px_-10px_rgba(255,176,0,0.58),inset_0_-10px_22px_rgba(0,0,0,0.28),inset_0_8px_18px_rgba(255,255,255,0.48)] ring-2 ring-white/30 transition-all duration-300 sm:h-28 sm:w-28 ${
                  isLive
                    ? muted
                      ? "bg-gradient-to-br from-[#F45B8C] via-[#E0346C] to-[#9E1442] text-white shadow-[#E0346C]/50"
                      : "bg-gradient-to-br from-[#6EE7B7] via-[#10A574] to-[#065F46] text-[#052319] shadow-[#10A574]/55"
                    : "bg-gradient-to-br from-[#FFF0B3] via-[#FFB000] to-[#D97706] text-[#10122B]"
                }`}
              >
                {/* Specular sphere highlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-2.5 h-7 w-10 -rotate-12 rounded-full bg-white/40 blur-[4px]"
                />
                {isLive ? (
                  muted ? (
                    <MicOff className="relative z-10 h-10 w-10" />
                  ) : (
                    <Volume2 className="relative z-10 h-10 w-10 animate-pulse" />
                  )
                ) : (
                  <Mic className="relative z-10 h-10 w-10 transition-transform duration-300 group-hover:scale-110" />
                )}
              </span>
            </button>

            <h2 className="mt-8 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-[2.5rem]">
              {isLive
                ? muted
                  ? "Mic is paused"
                  : speakingState === "bot"
                    ? "JanSetu is speaking…"
                    : speakingState === "user"
                      ? "I’m listening…"
                      : "Ask me anything"
                : isConnecting
                  ? "Starting your call…"
                  : "Just speak. We’ll help."}
            </h2>

            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#C6CAEE]">
              {isLive
                ? "Your live voice call stays connected automatically across every scheme, guide, and form."
                : "Discover schemes, clarify documents, and fill forms naturally — hands-free in your own language."}
            </p>

            {/* Clean Inline Controls Row */}
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {isLive ? (
                <>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    {muted ? (
                      <>
                        <MicOff className="h-4 w-4 text-[#FF8FB4]" />
                        Unmute Mic
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4 text-[#7CE5BE]" />
                        Mute Mic
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={endCall}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-[#E0346C] px-7 text-sm font-bold text-white shadow-lg shadow-[#E0346C]/30 transition hover:bg-[#C62459]"
                  >
                    <PhoneOff className="h-4 w-4" />
                    End Call
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={startCall}
                    disabled={isConnecting}
                    className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#FFCE44] to-[#FFA600] px-7 text-sm font-extrabold text-[#10122B] shadow-[0_14px_32px_-10px_rgba(255,176,0,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-10px_rgba(255,176,0,0.72)] active:translate-y-0 disabled:opacity-60"
                  >
                    <Mic className="h-4 w-4" />
                    {isConnecting
                      ? "Connecting…"
                      : `Start Call · ${activeLang.native}`}
                  </button>

                  <div className="relative">
                    <Globe2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6CAEE]" />
                    <select
                      aria-label="Choose voice language"
                      value={language}
                      disabled={isLive || isConnecting}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="h-12 cursor-pointer appearance-none rounded-full border border-white/20 bg-white/[0.08] pl-10 pr-9 text-sm font-semibold text-white backdrop-blur-md transition hover:border-[#FFB000]/60 hover:bg-white/[0.14] focus:border-[#FFB000] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {VOICE_LANGUAGES.map((opt) => (
                        <option
                          key={opt.code}
                          value={opt.code}
                          className="bg-[#141633] text-white"
                        >
                          {opt.native} — {opt.label.split(" ")[0]}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6CAEE]" />
                  </div>
                </>
              )}
            </div>

            {/* Subtle Example Pills */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/55">
                <Sparkles className="h-3 w-3 text-[#FFB000]" />
                Try:
              </span>
              {QUICK_HINTS.map((hint) => (
                <span
                  key={hint}
                  className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-[11px] font-medium text-white/80"
                >
                  &ldquo;{hint}&rdquo;
                </span>
              ))}
            </div>

            {errorMsg ? (
              <div className="mt-5 flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E0346C]/40 bg-[#E0346C]/15 px-4 py-3 text-left text-xs text-[#FFD0DF]">
                <div className="flex min-w-0 items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8FB4]" />
                  <p className="break-words leading-relaxed">{errorMsg}</p>
                </div>
                <button
                  type="button"
                  onClick={startCall}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 font-semibold text-white hover:bg-white/25"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right: Alive Frosted Conversation Panel */}
        <div className="flex flex-col border-t border-white/[0.09] bg-[#0E1026]/85 lg:border-l lg:border-t-0">
          {/* Clean Header with Segmented Switcher */}
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
            <div className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => setRightTab("transcript")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all duration-200 ${
                  rightTab === "transcript"
                    ? "bg-[#2B2BD6] text-white shadow-md"
                    : "text-[#9DA3CC] hover:text-white"
                }`}
              >
                Transcript
                {transcript.length > 0 ? (
                  <span className="ml-1.5 rounded-full bg-white/20 px-1.5 text-[10px]">
                    {transcript.length}
                  </span>
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => setRightTab("activity")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all duration-200 ${
                  rightTab === "activity"
                    ? "bg-[#FFB000] text-[#10122B] shadow-md"
                    : "text-[#9DA3CC] hover:text-white"
                }`}
              >
                Actions
                {uiLogs.length > 0 ? (
                  <span className="ml-1.5 rounded-full bg-[#10122B]/15 px-1.5 text-[10px]">
                    {uiLogs.length}
                  </span>
                ) : null}
              </button>
            </div>

            {(rightTab === "transcript" ? transcript.length : uiLogs.length) >
            0 ? (
              <button
                type="button"
                onClick={() =>
                  rightTab === "transcript" ? clearTranscript() : clearLogs()
                }
                aria-label="Clear"
                className="rounded-full border border-white/10 bg-white/[0.04] p-2 text-[#9DA3CC] transition hover:bg-white/10 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span className="text-[11px] font-semibold text-[#7C82B2]">
                {isLive ? "Live Sync" : "Preview"}
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 min-h-[360px] max-h-[520px]">
            {rightTab === "transcript" ? (
              transcript.length === 0 ? (
                <div className="flex h-full flex-col justify-between gap-6">
                  {/* Alive preview conversation so the panel never feels dead/empty */}
                  <div className="space-y-3.5">
                    <div className="ml-auto max-w-[82%] rounded-[20px] rounded-br-md border border-[#5963FF]/35 bg-[#2B2BD6]/30 px-4 py-3 text-sm text-white/95 shadow-sm">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#B6BDFF]">
                        You
                      </p>
                      <p>&ldquo;UP Post-Matric Scholarship kholo&rdquo;</p>
                    </div>

                    <div className="mr-auto max-w-[88%] rounded-[20px] rounded-bl-md border border-[#10A574]/30 bg-[#10A574]/12 px-4 py-3 text-sm text-white/95 shadow-sm">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#7CE5BE]">
                        JanSetu
                      </p>
                      <p>
                        UP Post-Matric Scholarship khul gaya hai — full tuition
                        fee reimbursement &amp; 6 required documents screen par
                        hain.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-2xl border border-[#FFB000]/25 bg-[#FFB000]/10 px-3.5 py-2.5 text-xs text-[#FFE082]">
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#FFB000]" />
                      <span className="font-medium">
                        Action fired: Opened{" "}
                        <strong className="text-white">
                          UP Post-Matric Scholarship Guide
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Calm bottom caption */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-2 w-2 rounded-full bg-[#10A574] ring-4 ring-[#10A574]/20" />
                      <span className="text-xs font-medium text-[#C6CAEE]">
                        Real transcripts appear here the moment you speak.
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="hidden items-end gap-0.5 sm:flex h-4"
                    >
                      <span className="h-2 w-0.5 rounded-full bg-[#5963FF]/60" />
                      <span className="h-4 w-0.5 rounded-full bg-[#FFB000]/80" />
                      <span className="h-2.5 w-0.5 rounded-full bg-[#10A574]/70" />
                      <span className="h-3.5 w-0.5 rounded-full bg-[#5963FF]/60" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {transcript.map((line) => (
                    <div
                      key={line.id}
                      className={`max-w-[88%] rounded-[20px] px-4 py-3 text-sm leading-relaxed ${
                        line.speaker === "user"
                          ? "ml-auto rounded-br-md border border-[#5963FF]/45 bg-[#2B2BD6]/35 text-white"
                          : "mr-auto rounded-bl-md border border-[#10A574]/35 bg-[#10A574]/14 text-white"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-4 text-[10px] font-bold uppercase tracking-wider text-white/60">
                        <span>
                          {line.speaker === "user" ? "You" : "JanSetu"}
                        </span>
                        <span className="font-mono">{line.time}</span>
                      </div>
                      <p className={line.final ? "" : "italic opacity-75"}>
                        {line.text}
                      </p>
                    </div>
                  ))}
                </div>
              )
            ) : uiLogs.length === 0 ? (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFB000]/15 text-[#FFB000]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="mt-4 font-display text-lg font-bold text-white">
                  No screen actions yet
                </p>
                <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-[#9DA3CC]">
                  Every page jump, live filter, highlight, and form fill
                  triggered by your voice shows up here live.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {uiLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#FFD266]">
                        {entry.command.replaceAll("_", " ")}
                      </span>
                      <span className="font-mono text-[10px] text-[#9DA3CC]">
                        {entry.time}
                      </span>
                    </div>
                    {Object.keys(entry.payload).length > 0 ? (
                      <p className="mt-1 truncate text-[11px] text-[#C6CAEE]">
                        {Object.entries(entry.payload)
                          .slice(0, 3)
                          .map(([k, v]) => `${k}: ${String(v)}`)
                          .join(" · ")}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
