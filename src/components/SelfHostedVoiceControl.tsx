"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Globe2,
  MessageSquareText,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  RotateCcw,
  Terminal,
  Trash2,
  Volume2,
  Waves,
} from "lucide-react";
import { useVoiceSession } from "@/components/VoiceSessionContext";

interface VoiceLanguageOption {
  code: string;
  label: string;
  native: string;
}

const VOICE_LANGUAGES: VoiceLanguageOption[] = [
  { code: "hi", label: "Hindi / Hinglish", native: "हिन्दी" },
  { code: "en", label: "English (India)", native: "EN-IN" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ" },
];

const COMMAND_TONES: Record<string, { badge: string; label: string }> = {
  navigate: {
    badge: "bg-[#2B2BD6]/30 text-[#C7CEFF] border-[#5963FF]/45",
    label: "GO",
  },
  navigate_to_apply: {
    badge: "bg-[#2B2BD6]/30 text-[#C7CEFF] border-[#5963FF]/45",
    label: "GO",
  },
  filter_schemes: {
    badge: "bg-[#FFB000]/20 text-[#FFD266] border-[#FFB000]/45",
    label: "FIND",
  },
  point_to_element: {
    badge: "bg-[#E0346C]/20 text-[#FFA8C5] border-[#E0346C]/45",
    label: "POINT",
  },
  fill_form_fields: {
    badge: "bg-[#10A574]/20 text-[#7CE5BE] border-[#10A574]/45",
    label: "FILL",
  },
  set_form_step: {
    badge: "bg-[#10A574]/20 text-[#7CE5BE] border-[#10A574]/45",
    label: "STEP",
  },
  trigger_submit_review: {
    badge: "bg-[#FFB000]/20 text-[#FFD266] border-[#FFB000]/45",
    label: "REVIEW",
  },
  confirm_and_submit: {
    badge: "bg-[#10A574]/25 text-[#8CF0CC] border-[#10A574]/50",
    label: "SUBMIT",
  },
  check_application_status: {
    badge: "bg-[#2B2BD6]/30 text-[#C7CEFF] border-[#5963FF]/45",
    label: "TRACK",
  },
  session_connected: {
    badge: "bg-[#10A574]/20 text-[#7CE5BE] border-[#10A574]/45",
    label: "LIVE",
  },
  session_ended: {
    badge: "bg-white/10 text-white/70 border-white/20",
    label: "END",
  },
};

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
    sessionId,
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

  const [logFilter, setLogFilter] = useState<"all" | "ui" | "session">("all");
  const [rightTab, setRightTab] = useState<"transcript" | "actions">(
    "transcript"
  );

  const filteredLogs = useMemo(() => {
    if (logFilter === "all") return logs;
    if (logFilter === "session") {
      return logs.filter((l) => l.command.startsWith("session_"));
    }
    return logs.filter((l) => !l.command.startsWith("session_"));
  }, [logs, logFilter]);

  const activeLang =
    VOICE_LANGUAGES.find((l) => l.code === language) ?? VOICE_LANGUAGES[0];

  const isLive = status === "connected";
  const isConnecting = status === "connecting";
  const isError = status === "error";

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      {/* Main Voice Studio Card */}
      <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[var(--card)]/95 p-6 shadow-[0_24px_60px_-28px_rgba(43,43,214,0.45)] backdrop-blur-xl transition-all duration-300 sm:p-8 lg:p-9">
        {/* Signature JanSetu top gradient line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2B2BD6] via-[#FFB000] to-[#E0346C]"
        />
        {/* Ambient corner glow reacting to call state */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl transition-all duration-700 ${
            isLive
              ? "bg-[#10A574]/22 opacity-100"
              : isConnecting
                ? "bg-[#FFB000]/22 opacity-100"
                : isError
                  ? "bg-[#E0346C]/22 opacity-100"
                  : "bg-[#2B2BD6]/28 opacity-90"
          }`}
        />

        <div className="relative z-10 flex h-full flex-col justify-between">
          <div>
            {/* Status + Timer Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  isLive
                    ? "border-[#10A574]/45 bg-[#10A574]/15 text-[#7CE5BE]"
                    : isConnecting
                      ? "border-[#FFB000]/45 bg-[#FFB000]/15 text-[#FFD266]"
                      : isError
                        ? "border-[#E0346C]/45 bg-[#E0346C]/15 text-[#FFA8C5]"
                        : "border-[#5963FF]/40 bg-[#2B2BD6]/20 text-[#C7CEFF]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isLive
                      ? "animate-pulse bg-[#10A574]"
                      : isConnecting
                        ? "animate-ping bg-[#FFB000]"
                        : isError
                          ? "bg-[#E0346C]"
                          : "bg-[#8E96FF]"
                  }`}
                />
                <span>
                  {isLive
                    ? botReady
                      ? "LIVE — Active Across Every Page"
                      : "LIVE — Syncing Voice…"
                    : isConnecting
                      ? "Connecting Voice Line…"
                      : isError
                        ? "Connection Error"
                        : "Ready to Listen"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isLive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10A574]/35 bg-[#10A574]/10 px-3 py-1 font-mono text-xs font-bold text-[#7CE5BE]">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDuration(elapsedSec)}
                  </span>
                ) : null}
                {sessionId ? (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] js-muted">
                    #{sessionId.slice(0, 8)}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Voice Orb + Headline */}
            <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={isLive ? toggleMute : startCall}
                disabled={isConnecting}
                aria-label={
                  isLive
                    ? muted
                      ? "Unmute microphone"
                      : "Mute microphone"
                    : "Start live voice call"
                }
                className="group relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-out hover:scale-[1.04] active:scale-[0.97] disabled:opacity-70 sm:h-32 sm:w-32"
              >
                <span
                  className={`absolute inset-0 rounded-full border-2 transition-all duration-500 ${
                    isLive && !muted
                      ? "animate-ping border-[#10A574]/40"
                      : isConnecting
                        ? "animate-pulse border-[#FFB000]/50"
                        : isError
                          ? "border-[#E0346C]/45"
                          : "border-[#FFB000]/25 group-hover:border-[#FFB000]/60"
                  }`}
                />
                <span
                  className={`absolute inset-2.5 rounded-full border transition-colors ${
                    isLive && !muted
                      ? "border-[#10A574]/55 bg-[#10A574]/15"
                      : isConnecting
                        ? "border-[#FFB000]/55 bg-[#FFB000]/15"
                        : isError
                          ? "border-[#E0346C]/50 bg-[#E0346C]/15"
                          : "border-white/15 bg-white/[0.05] group-hover:bg-[#FFB000]/10"
                  }`}
                />
                <span
                  className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full shadow-[0_18px_40px_-10px_rgba(255,176,0,0.45)] transition-all duration-300 sm:h-[92px] sm:w-[92px] ${
                    isLive
                      ? muted
                        ? "bg-gradient-to-br from-[#F0467C] to-[#B0205A] text-white shadow-[#E0346C]/40"
                        : "bg-gradient-to-br from-[#23C992] to-[#0B8F63] text-[#052319] shadow-[#10A574]/45"
                      : "bg-gradient-to-br from-[#FFCA3A] to-[#FFA200] text-[#10122B]"
                  }`}
                >
                  {isLive ? (
                    muted ? (
                      <MicOff className="h-9 w-9" />
                    ) : (
                      <Volume2 className="h-9 w-9 animate-pulse" />
                    )
                  ) : isConnecting ? (
                    <Radio className="h-9 w-9 animate-pulse" />
                  ) : (
                    <Mic className="h-9 w-9 transition-transform duration-200 group-hover:scale-110" />
                  )}
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <h2 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-[2.45rem]">
                  {isLive
                    ? muted
                      ? "Microphone Paused"
                      : speakingState === "bot"
                        ? "JanSetu Brain Speaking…"
                        : speakingState === "user"
                          ? "Listening to You…"
                          : "Boliye, Main Sun Raha Hoon"
                    : isConnecting
                      ? "Connecting Your Voice Line…"
                      : "Operate Every Scheme by Voice"}
                </h2>
                <p className="js-muted mt-2.5 max-w-xl text-sm leading-relaxed">
                  Speak naturally in your language. JanSetu opens schemes,
                  highlights documents, fills forms live, and stays connected
                  across every page.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {isLive ? (
                    <>
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white transition hover:bg-white/[0.12]"
                      >
                        {muted ? (
                          <>
                            <MicOff className="h-4 w-4 text-[#FF8FB4]" />
                            Unmute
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
                        className="inline-flex items-center gap-2 rounded-full bg-[#E0346C] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#E0346C]/30 transition hover:bg-[#C2255A] active:scale-[0.98]"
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
                      className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#FFCA3A] to-[#FFA800] px-7 py-3.5 text-sm font-extrabold text-[#10122B] shadow-[0_14px_30px_-10px_rgba(255,176,0,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-10px_rgba(255,176,0,0.68)] active:scale-[0.98] disabled:opacity-60"
                    >
                      <Waves className="h-4.5 w-4.5" />
                      {isConnecting
                        ? "Connecting…"
                        : `Start Live Call (${activeLang.native})`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Balanced 3×3 Language Grid (zero orphan pill!) */}
          <div className="mt-8 border-t border-dashed border-white/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] js-muted">
                <Globe2 className="h-3.5 w-3.5 text-[#FFB000]" />
                <span>Choose Voice Language</span>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 text-[11px] font-semibold js-muted">
                Active:{" "}
                <strong className="text-white">{activeLang.label}</strong>
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {VOICE_LANGUAGES.map((opt) => {
                const selected = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    disabled={isLive || isConnecting}
                    onClick={() => setLanguage(opt.code)}
                    className={`group flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                      selected
                        ? "border-[#FFB000] bg-gradient-to-br from-[#FFCA3A] to-[#FFA800] text-[#10122B] shadow-[0_8px_20px_-8px_rgba(255,176,0,0.55)]"
                        : "border-white/10 bg-white/[0.03] text-white hover:border-[#5963FF]/60 hover:bg-[#2B2BD6]/20"
                    }`}
                  >
                    <div className="min-w-0 leading-tight">
                      <span className="block truncate text-sm font-extrabold">
                        {opt.native}
                      </span>
                      <span
                        className={`block truncate text-[10px] font-semibold ${
                          selected ? "text-[#10122B]/75" : "js-muted"
                        }`}
                      >
                        {opt.label.split(" ")[0]}
                      </span>
                    </div>
                    {selected ? (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10122B]/15">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg ? (
            <div className="mt-5 rounded-2xl border border-[#E0346C]/45 bg-[#E0346C]/12 p-4 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8FB4]" />
                  <div className="min-w-0">
                    <p className="font-bold text-white">
                      Could not start voice call
                    </p>
                    <p className="mt-1 break-words text-[#FFD0DF]">
                      {errorMsg}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startCall}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 font-bold text-white transition hover:bg-white/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Live Conversation Transcript + RTVI Action Log */}
      <div className="relative flex flex-col overflow-hidden rounded-[32px] border border-white/10 bg-[var(--card)]/95 p-6 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#10A574] via-[#2B2BD6] to-[#FFB000] opacity-90"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0B0D21] p-1">
            <button
              type="button"
              onClick={() => setRightTab("transcript")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all duration-200 ${
                rightTab === "transcript"
                  ? "bg-[#2B2BD6] text-white shadow-md"
                  : "js-muted hover:text-white"
              }`}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              Live Chat
              {transcript.length > 0 ? (
                <span className="rounded-full bg-white/20 px-1.5 text-[10px]">
                  {transcript.length}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => setRightTab("actions")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all duration-200 ${
                rightTab === "actions"
                  ? "bg-[#FFB000] text-[#10122B] shadow-md"
                  : "js-muted hover:text-white"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Actions
              <span
                className={`rounded-full px-1.5 text-[10px] ${
                  rightTab === "actions"
                    ? "bg-[#10122B]/15 text-[#10122B]"
                    : "bg-white/10 text-white/75"
                }`}
              >
                {logs.length}
              </span>
            </button>
          </div>

          {(rightTab === "actions" ? logs.length : transcript.length) > 0 ? (
            <button
              type="button"
              onClick={() =>
                rightTab === "actions" ? clearLogs() : clearTranscript()
              }
              title="Clear"
              className="rounded-full border border-white/10 bg-white/[0.04] p-2 js-muted transition hover:bg-white/10 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        {rightTab === "transcript" ? (
          <div className="mt-4 max-h-[420px] flex-1 space-y-2.5 overflow-y-auto pr-1">
            {transcript.length === 0 ? (
              <div className="flex h-[320px] flex-col items-center justify-center rounded-[24px] border border-dashed border-white/12 bg-[#0B0D21]/65 p-7 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2B2BD6]/25 text-[#9FA8FF] ring-1 ring-[#5963FF]/35">
                  <MessageSquareText className="h-6 w-6" />
                </div>
                <p className="mt-4 font-display text-lg font-extrabold text-white">
                  Live voice transcript appears here
                </p>
                <p className="js-muted mt-1.5 max-w-xs text-xs leading-relaxed">
                  Tap <strong className="text-[#FFB000]">Start Live Call</strong>{" "}
                  and say <em>&ldquo;UP scholarship kholo&rdquo;</em> or{" "}
                  <em>&ldquo;PM Kisan batao&rdquo;</em> — your words and replies
                  stream here live.
                </p>
              </div>
            ) : (
              transcript.map((line) => (
                <div
                  key={line.id}
                  className={`rounded-2xl border p-3.5 text-xs leading-relaxed transition-all ${
                    line.speaker === "user"
                      ? "ml-6 border-[#5963FF]/45 bg-[#2B2BD6]/25 text-white"
                      : "mr-6 border-[#10A574]/40 bg-[#10A574]/12 text-white"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span
                      className={
                        line.speaker === "user"
                          ? "text-[#B6BDFF]"
                          : "text-[#7CE5BE]"
                      }
                    >
                      {line.speaker === "user" ? "You" : "JanSetu Brain"}
                    </span>
                    <span className="js-muted font-mono">{line.time}</span>
                  </div>
                  <p className={line.final ? "opacity-100" : "italic opacity-75"}>
                    {line.text}
                  </p>
                </div>
              ))
            )}
          </div>
        ) : (
          <>
            <div className="mt-3 flex items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "ui", label: "UI Actions" },
                  { id: "session", label: "Session" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLogFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition ${
                    logFilter === tab.id
                      ? "bg-[#2B2BD6] text-white"
                      : "bg-white/[0.04] js-muted hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-4 max-h-[380px] flex-1 space-y-2.5 overflow-y-auto pr-1">
              {filteredLogs.length === 0 ? (
                <div className="flex h-[280px] flex-col items-center justify-center rounded-[24px] border border-dashed border-white/12 bg-[#0B0D21]/65 p-7 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFB000]/15 text-[#FFB000] ring-1 ring-[#FFB000]/30">
                    <Terminal className="h-6 w-6" />
                  </div>
                  <p className="mt-4 font-display text-lg font-extrabold text-white">
                    Waiting for voice commands
                  </p>
                  <p className="js-muted mt-1.5 max-w-xs text-xs leading-relaxed">
                    Every live screen action fires right here with its exact
                    payload.
                  </p>
                </div>
              ) : (
                filteredLogs.map((entry) => {
                  const tone = COMMAND_TONES[entry.command] ?? {
                    badge: "bg-white/10 text-white border-white/20",
                    label: "CMD",
                  };
                  const entries = Object.entries(entry.payload).slice(0, 6);
                  return (
                    <div
                      key={entry.id}
                      className="rounded-2xl border border-white/10 bg-[#0B0D21]/80 p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-extrabold tracking-wider ${tone.badge}`}
                          >
                            {tone.label}
                          </span>
                          <span className="font-mono font-bold text-white">
                            {entry.command}
                          </span>
                        </div>
                        <span className="js-muted font-mono text-[10px]">
                          {entry.time}
                        </span>
                      </div>
                      {entries.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {entries.map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded-lg bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#C7CEFF]"
                            >
                              <span className="text-white/50">{k}:</span>{" "}
                              {String(v).slice(0, 36)}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
