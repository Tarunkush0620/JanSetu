"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  Globe2,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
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
    <div className="overflow-hidden rounded-[36px] border border-white/[0.08] bg-[#12142B]/90 shadow-[0_32px_90px_-30px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
      <div className="grid lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left: Calm Sculptural Voice Stage */}
        <div className="relative flex flex-col items-center justify-center px-6 py-12 text-center sm:px-12 sm:py-16">
          {/* Soft ambient halo behind orb */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px] transition-colors duration-700 ${
              isLive
                ? speakingState === "bot"
                  ? "bg-[#10A574]/22"
                  : "bg-[#2B2BD6]/30"
                : isConnecting
                  ? "bg-[#FFB000]/18"
                  : isError
                    ? "bg-[#E0346C]/20"
                    : "bg-[#2B2BD6]/25"
            }`}
          />

          <div className="relative z-10 flex w-full max-w-md flex-col items-center">
            {/* Subtle Live Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-white/80">
              <span
                className={`h-2 w-2 rounded-full transition-colors ${
                  isLive
                    ? muted
                      ? "bg-[#E0346C]"
                      : "animate-pulse bg-[#10A574]"
                    : isConnecting
                      ? "animate-ping bg-[#FFB000]"
                      : isError
                        ? "bg-[#E0346C]"
                        : "bg-white/40"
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
                    ? "Connecting…"
                    : isError
                      ? "Connection error"
                      : "Ready when you are"}
              </span>
            </div>

            {/* Central Tactile Orb */}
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
              className="group relative mt-9 flex h-40 w-40 items-center justify-center rounded-full transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-[0.97] disabled:opacity-75 sm:h-44 sm:w-44"
            >
              {/* Soft concentric rings */}
              <span
                className={`absolute inset-0 rounded-full border transition-all duration-700 ${
                  isLive && !muted
                    ? "animate-ping border-[#10A574]/30"
                    : isConnecting
                      ? "animate-pulse border-[#FFB000]/35"
                      : "border-white/[0.08] group-hover:border-[#FFB000]/30"
                }`}
              />
              <span
                className={`absolute inset-4 rounded-full border transition-all duration-500 ${
                  isLive && !muted
                    ? "border-[#10A574]/40 bg-[#10A574]/10"
                    : isConnecting
                      ? "border-[#FFB000]/40 bg-[#FFB000]/10"
                      : "border-white/[0.1] bg-white/[0.03]"
                }`}
              />
              <span
                className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full shadow-2xl transition-all duration-300 sm:h-28 sm:w-28 ${
                  isLive
                    ? muted
                      ? "bg-[#E0346C] text-white shadow-[#E0346C]/35"
                      : "bg-[#10A574] text-[#052319] shadow-[#10A574]/40"
                    : "bg-gradient-to-b from-[#FFC947] to-[#FFA700] text-[#10122B] shadow-[#FFB000]/30"
                }`}
              >
                {isLive ? (
                  muted ? (
                    <MicOff className="h-10 w-10" />
                  ) : (
                    <Volume2 className="h-10 w-10 animate-pulse" />
                  )
                ) : (
                  <Mic className="h-10 w-10 transition-transform duration-300 group-hover:scale-110" />
                )}
              </span>
            </button>

            <h2 className="mt-8 font-display text-3xl font-extrabold tracking-tight text-white sm:text-[2.3rem]">
              {isLive
                ? muted
                  ? "Mic is paused"
                  : speakingState === "bot"
                    ? "JanSetu is speaking"
                    : speakingState === "user"
                      ? "I’m listening…"
                      : "Ask me anything"
                : isConnecting
                  ? "Starting your call…"
                  : "Just speak. We’ll do the rest."}
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-[#9DA3CC]">
              {isLive
                ? "Your call stays live automatically as you browse schemes, guides, and forms."
                : "Search schemes, understand documents, and fill forms naturally by voice."}
            </p>

            {/* Clean Primary Controls */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {isLive ? (
                <>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-6 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
                  >
                    {muted ? (
                      <>
                        <MicOff className="h-4 w-4 text-[#FF8FB4]" />
                        Unmute
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4 text-[#7CE5BE]" />
                        Mute
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={endCall}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-[#E0346C] px-7 text-sm font-semibold text-white transition hover:bg-[#C62459]"
                  >
                    <PhoneOff className="h-4 w-4" />
                    End Call
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={startCall}
                  disabled={isConnecting}
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#FFB000] px-8 text-sm font-bold text-[#10122B] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FFBE26] active:translate-y-0 disabled:opacity-60"
                >
                  <Mic className="h-4 w-4" />
                  {isConnecting
                    ? "Connecting…"
                    : `Start Conversation · ${activeLang.native}`}
                </button>
              )}

              {/* Minimal Frosted Language Selector */}
              <div className="relative">
                <Globe2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9DA3CC]" />
                <select
                  aria-label="Choose voice language"
                  value={language}
                  disabled={isLive || isConnecting}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="h-12 cursor-pointer appearance-none rounded-full border border-white/12 bg-white/[0.05] pl-10 pr-9 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.09] focus:border-[#FFB000]/60 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {VOICE_LANGUAGES.map((opt) => (
                    <option
                      key={opt.code}
                      value={opt.code}
                      className="bg-[#12142B] text-white"
                    >
                      {opt.native} — {opt.label.split(" ")[0]}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9DA3CC]" />
              </div>
            </div>

            {errorMsg ? (
              <div className="mt-6 flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E0346C]/35 bg-[#E0346C]/10 px-4 py-3 text-left text-xs text-[#FFD0DF]">
                <div className="flex min-w-0 items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8FB4]" />
                  <p className="break-words leading-relaxed">{errorMsg}</p>
                </div>
                <button
                  type="button"
                  onClick={startCall}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/12 px-3 py-1.5 font-semibold text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right: Seamless Hairline Transcript / Activity Sheet */}
        <div className="flex flex-col border-t border-white/[0.08] bg-white/[0.015] lg:border-l lg:border-t-0">
          {/* Sleek Underline Tabs */}
          <div className="flex items-center justify-between border-b border-white/[0.08] px-6 pt-2">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setRightTab("transcript")}
                className={`relative py-4 text-sm font-semibold transition-colors ${
                  rightTab === "transcript"
                    ? "text-white"
                    : "text-[#8E94BE] hover:text-white/80"
                }`}
              >
                Transcript
                {transcript.length > 0 ? (
                  <span className="ml-2 text-xs text-[#9FA8FF]">
                    {transcript.length}
                  </span>
                ) : null}
                {rightTab === "transcript" ? (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#FFB000]" />
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => setRightTab("activity")}
                className={`relative py-4 text-sm font-semibold transition-colors ${
                  rightTab === "activity"
                    ? "text-white"
                    : "text-[#8E94BE] hover:text-white/80"
                }`}
              >
                Actions
                {uiLogs.length > 0 ? (
                  <span className="ml-2 text-xs text-[#7CE5BE]">
                    {uiLogs.length}
                  </span>
                ) : null}
                {rightTab === "activity" ? (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#FFB000]" />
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
                className="rounded-full p-2 text-[#8E94BE] transition hover:bg-white/[0.06] hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex-1 overflow-y-auto p-6 min-h-[340px] max-h-[500px]">
            {rightTab === "transcript" ? (
              transcript.length === 0 ? (
                <div className="flex h-full min-h-[290px] flex-col items-center justify-center text-center">
                  {/* Minimal calm waveform illustration */}
                  <div
                    aria-hidden="true"
                    className="flex h-12 items-center gap-1.5"
                  >
                    <span className="h-3 w-1 rounded-full bg-white/15" />
                    <span className="h-6 w-1 rounded-full bg-[#5963FF]/45" />
                    <span className="h-10 w-1 rounded-full bg-[#FFB000]/65" />
                    <span className="h-5 w-1 rounded-full bg-[#5963FF]/45" />
                    <span className="h-8 w-1 rounded-full bg-[#10A574]/55" />
                    <span className="h-4 w-1 rounded-full bg-white/15" />
                  </div>
                  <p className="mt-5 font-display text-lg font-bold text-white">
                    Your conversation appears here
                  </p>
                  <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-[#8E94BE]">
                    Try saying{" "}
                    <span className="text-white/90">
                      &ldquo;UP scholarship kholo&rdquo;
                    </span>{" "}
                    or{" "}
                    <span className="text-white/90">
                      &ldquo;PM Kisan ke baare mein batao&rdquo;
                    </span>
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transcript.map((line) => (
                    <div
                      key={line.id}
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        line.speaker === "user"
                          ? "ml-auto bg-[#2B2BD6]/35 text-white"
                          : "mr-auto bg-white/[0.06] text-white/95"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-wider text-white/50">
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
              <div className="flex h-full min-h-[290px] flex-col items-center justify-center text-center">
                <p className="font-display text-lg font-bold text-white">
                  No screen actions yet
                </p>
                <p className="mt-2 max-w-[250px] text-xs leading-relaxed text-[#8E94BE]">
                  Page jumps, live filters, and form fills triggered by your
                  voice will log here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {uiLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#FFD266]">
                        {entry.command.replaceAll("_", " ")}
                      </span>
                      <span className="font-mono text-[10px] text-[#8E94BE]">
                        {entry.time}
                      </span>
                    </div>
                    {Object.keys(entry.payload).length > 0 ? (
                      <p className="mt-1 truncate text-[11px] text-[#9DA3CC]">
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
