"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PipecatClient, RTVIEvent } from "@pipecat-ai/client-js";
import {
  createVoqalizeTransport,
  VoqalizeMediaManager,
} from "@voqalize/client-transport";
import {
  Activity,
  AlertCircle,
  Check,
  Clock,
  Cpu,
  Globe2,
  MessageSquareText,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  RotateCcw,
  Sparkles,
  Terminal,
  Trash2,
  Volume2,
} from "lucide-react";
import { loadApplications } from "@/lib/storage";

interface ActionLogEntry {
  id: number;
  time: string;
  command: string;
  payload: Record<string, unknown>;
}

interface TranscriptLine {
  id: string;
  speaker: "user" | "bot";
  text: string;
  final: boolean;
  time: string;
}

type ConnectParams = {
  webrtc_request_params: {
    endpoint: string;
    headers: Record<string, string>;
  };
  [key: string]: unknown;
};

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

const withRealHeaders = (p: ConnectParams) => ({
  ...p,
  webrtc_request_params: {
    ...p.webrtc_request_params,
    headers: new Headers(p.webrtc_request_params.headers),
  },
});

function formatDuration(totalSec: number) {
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function SelfHostedVoiceControl() {
  const pathname = usePathname();
  const clientRef = useRef<PipecatClient | null>(null);
  const mediaRef = useRef<VoqalizeMediaManager | null>(null);

  const [language, setLanguage] = useState<string>("hi");
  const [status, setStatus] = useState<
    "idle" | "connecting" | "connected" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micState, setMicState] = useState<string>("ready");
  const [connState, setConnState] = useState<string>("idle");
  const [muted, setMuted] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [logs, setLogs] = useState<ActionLogEntry[]>([]);
  const [logFilter, setLogFilter] = useState<"all" | "ui" | "session">("all");
  const [botReady, setBotReady] = useState(false);
  const [speakingState, setSpeakingState] = useState<"idle" | "user" | "bot">(
    "idle"
  );
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [rightTab, setRightTab] = useState<"transcript" | "actions">(
    "transcript"
  );

  const pushLog = useCallback((command: string, payload: unknown) => {
    const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
    const obj =
      payload && typeof payload === "object"
        ? (payload as Record<string, unknown>)
        : {};
    setLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        time,
        command,
        payload: obj,
      },
      ...prev.slice(0, 39),
    ]);
  }, []);

  const syncContextToBrain = useCallback(
    (client: PipecatClient, currentPath: string) => {
      try {
        client.sendUIEvent("page_changed", { path: currentPath });
        client.sendUIEvent("status_snapshot", {
          applications: loadApplications().slice(0, 10),
        });
      } catch {
        // Ignore if BotReady hasn't fired yet
      }
    },
    []
  );

  // Call duration timer
  useEffect(() => {
    if (status !== "connected") {
      setElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  // Sync route changes to connected brain
  useEffect(() => {
    if (status === "connected" && clientRef.current) {
      syncContextToBrain(clientRef.current, pathname);
    }
  }, [pathname, status, syncContextToBrain]);

  useEffect(() => {
    return () => {
      const c = clientRef.current;
      if (c) {
        c.disconnectBot();
        c.disconnect().catch(() => {});
      }
    };
  }, []);

  const pushTranscript = useCallback(
    (speaker: "user" | "bot", text: string, final: boolean) => {
      const clean = text.trim();
      if (!clean) return;
      const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
      setTranscript((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.speaker === speaker && !last.final) {
          return [
            ...prev.slice(0, -1),
            { ...last, text: clean, final, time },
          ];
        }
        return [
          ...prev.slice(-29),
          {
            id: `${speaker}-${Date.now()}-${Math.random()}`,
            speaker,
            text: clean,
            final,
            time,
          },
        ];
      });
    },
    []
  );

  const startCall = async () => {
    setErrorMsg(null);
    setBotReady(false);
    setSpeakingState("idle");
    setTranscript([]);
    setRightTab("transcript");
    setStatus("connecting");
    try {
      const mediaManager = new VoqalizeMediaManager();
      mediaRef.current = mediaManager;
      mediaManager.onCallHealthChanged(({ mic, connection }) => {
        setMicState(mic.state);
        setConnState(connection.state);
      });

      const transport = createVoqalizeTransport({
        mediaManager,
        keepAcrossPageLoads: true,
      });

      const client = new PipecatClient({
        transport,
        enableMic: true,
      });
      clientRef.current = client;

      client.on(RTVIEvent.UICommand, (action: unknown) => {
        const msg = action as {
          command?: string;
          payload?: Record<string, unknown>;
        };
        if (!msg?.command) return;
        pushLog(msg.command, msg.payload);
        window.dispatchEvent(
          new CustomEvent("jansetu:action", {
            detail: { command: msg.command, payload: msg.payload ?? {} },
          })
        );
      });

      client.on(RTVIEvent.BotReady, () => {
        setBotReady(true);
        setStatus("connected");
        syncContextToBrain(client, window.location.pathname);
      });

      client.on(RTVIEvent.UserStartedSpeaking, () => {
        setSpeakingState("user");
      });

      client.on(RTVIEvent.UserStoppedSpeaking, () => {
        setSpeakingState((s) => (s === "user" ? "idle" : s));
      });

      client.on(RTVIEvent.BotStartedSpeaking, () => {
        setSpeakingState("bot");
      });

      client.on(RTVIEvent.BotStoppedSpeaking, () => {
        setSpeakingState((s) => (s === "bot" ? "idle" : s));
      });

      client.on(RTVIEvent.UserTranscript, (data: unknown) => {
        const d = data as { text?: string; final?: boolean };
        if (d?.text) pushTranscript("user", d.text, Boolean(d.final));
      });

      client.on(RTVIEvent.BotOutput, (data: unknown) => {
        const d = data as { text?: string; aggregated_by?: string };
        if (d?.text) pushTranscript("bot", d.text, true);
      });

      client.on(RTVIEvent.Disconnected, () => {
        setStatus("idle");
        setBotReady(false);
        setSpeakingState("idle");
        setSessionId(null);
      });

      // Voqalize sessions.connect accepts bare BCP-47 `stt.language` (not `stt.languages`)
      const res = await fetch("/api/voqalize/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: {
            tts: { language, voice: "aurivox-1/aditya" },
            stt: { language },
            record: false,
          },
          init: {
            app: "jansetu",
            path: window.location.pathname,
            language,
          },
        }),
      });

      const params = (await res.json()) as ConnectParams & {
        session_id?: string;
        info?: string;
        error?: { message?: string };
      };

      if (!res.ok) {
        throw new Error(
          params.info || params.error?.message || `HTTP ${res.status}`
        );
      }

      if (params.session_id) setSessionId(params.session_id);
      await client.connect(withRealHeaders(params));
      setStatus("connected");
      pushLog("session_connected", {
        session_id: params.session_id ?? "live",
        language,
        voice: "aurivox-1/aditya",
      });
    } catch (e) {
      setStatus("error");
      setBotReady(false);
      setErrorMsg(
        e instanceof Error
          ? e.message
          : "Could not start self-hosted Voqalize call."
      );
    }
  };

  const endCall = async () => {
    const client = clientRef.current;
    if (client) {
      client.disconnectBot();
      await client.disconnect().catch(() => {});
      clientRef.current = null;
    }
    setStatus("idle");
    setBotReady(false);
    setSpeakingState("idle");
    setMuted(false);
    setSessionId(null);
    pushLog("session_ended", {});
  };

  const toggleMute = () => {
    const client = clientRef.current;
    if (!client) return;
    const next = !muted;
    client.enableMic(!next);
    setMuted(next);
  };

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
      {/* Call Studio Panel */}
      <div className="js-panel relative overflow-hidden p-6 sm:p-8 lg:p-9">
        {/* Subtle studio glow behind orb */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl transition-opacity duration-500 ${
            isLive
              ? "bg-[#10A574]/25 opacity-100"
              : isConnecting
                ? "bg-[#FFB000]/20 opacity-100"
                : isError
                  ? "bg-[#E0346C]/20 opacity-100"
                  : "bg-[#2B2BD6]/30 opacity-80"
          }`}
        />

        <div className="relative z-10">
          {/* Status + Session Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                isLive
                  ? "border-[#10A574]/50 bg-[#10A574]/15 text-[#7CE5BE]"
                  : isConnecting
                    ? "border-[#FFB000]/50 bg-[#FFB000]/15 text-[#FFD266]"
                    : isError
                      ? "border-[#E0346C]/50 bg-[#E0346C]/15 text-[#FFA8C5]"
                      : "border-[#5963FF]/45 bg-[#2B2BD6]/20 text-[#C7CEFF]"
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
                    ? "LIVE — JanSetu Brain Listening"
                    : "LIVE — Syncing Brain…"
                  : isConnecting
                    ? "Connecting over WebRTC…"
                    : isError
                      ? "Connection Error"
                      : "Ready — Self-Hosted Cortex Brain"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border js-divider bg-white/[0.04] px-3 py-1 font-mono text-xs font-bold text-[#7CE5BE]">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDuration(elapsedSec)}
                </span>
              ) : null}
              {sessionId ? (
                <span className="rounded-full border js-divider bg-white/[0.04] px-3 py-1 font-mono text-[11px] js-muted">
                  ID: {sessionId.slice(0, 10)}…
                </span>
              ) : null}
            </div>
          </div>

          {/* Interactive Orb + Heading Row */}
          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center">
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
              className="group relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] disabled:opacity-70 sm:h-32 sm:w-32"
            >
              {/* Outer animated rings */}
              <span
                className={`absolute inset-0 rounded-full border-2 transition-all duration-500 ${
                  isLive && !muted
                    ? "animate-ping border-[#10A574]/40"
                    : isConnecting
                      ? "animate-pulse border-[#FFB000]/45"
                      : isError
                        ? "border-[#E0346C]/45"
                        : "border-[#FFB000]/30 group-hover:border-[#FFB000]/60"
                }`}
              />
              <span
                className={`absolute inset-2.5 rounded-full border ${
                  isLive && !muted
                    ? "border-[#10A574]/60 bg-[#10A574]/15"
                    : isConnecting
                      ? "border-[#FFB000]/55 bg-[#FFB000]/15"
                      : isError
                        ? "border-[#E0346C]/50 bg-[#E0346C]/15"
                        : "border-[#5963FF]/50 bg-[#2B2BD6]/25"
                }`}
              />
              {/* Core button */}
              <span
                className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full shadow-2xl transition sm:h-24 sm:w-24 ${
                  isLive
                    ? muted
                      ? "bg-[#E0346C] text-white"
                      : "bg-[#10A574] text-[#052319]"
                    : isConnecting
                      ? "bg-[#FFB000] text-[#10122B]"
                      : "bg-[#FFB000] text-[#10122B] group-hover:bg-[#FFBC26]"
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
                  <Mic className="h-9 w-9" />
                )}
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                {isLive
                  ? muted
                    ? "Microphone Paused"
                    : speakingState === "bot"
                      ? "JanSetu Brain Speaking…"
                      : speakingState === "user"
                        ? "Listening to You…"
                        : "Boliye, Main Sun Raha Hoon"
                  : isConnecting
                    ? "Setting Up Your Voice Line…"
                    : "Operate Every Scheme by Voice"}
              </h2>
              <p className="js-muted mt-2 max-w-xl text-sm leading-relaxed">
                Direct WebRTC link to your self-hosted Python{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">
                  voqalize-agent-sdk
                </code>{" "}
                brain. Search all <strong>4,693 schemes</strong>, spotlight
                documents, fill forms live, and track applications hands-free.
              </p>

              {/* Equalizer bars when live */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {isLive ? (
                  <>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="js-chip inline-flex items-center gap-2 px-5 py-3 text-sm font-bold"
                    >
                      {muted ? (
                        <>
                          <MicOff className="h-4 w-4 text-[#E0346C]" />
                          Unmute
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 text-[#10A574]" />
                          Mute Mic
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={endCall}
                      className="inline-flex items-center gap-2 rounded-full bg-[#E0346C] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#B0205A]"
                    >
                      <PhoneOff className="h-4 w-4" />
                      End Call
                    </button>
                    {!muted ? (
                      <div
                        className="ml-1 inline-flex items-end gap-1 h-5"
                        aria-hidden="true"
                      >
                        <span className="h-2.5 w-1 animate-pulse rounded-full bg-[#10A574]" />
                        <span className="h-5 w-1 animate-pulse rounded-full bg-[#10A574] [animation-delay:120ms]" />
                        <span className="h-3.5 w-1 animate-pulse rounded-full bg-[#FFB000] [animation-delay:240ms]" />
                        <span className="h-4.5 w-1 animate-pulse rounded-full bg-[#10A574] [animation-delay:360ms]" />
                        <span className="h-2 w-1 animate-pulse rounded-full bg-[#FFB000] [animation-delay:480ms]" />
                      </div>
                    ) : null}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startCall}
                    disabled={isConnecting}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#FFB000] px-7 py-3.5 text-sm font-extrabold text-[#10122B] shadow-lg transition hover:bg-[#FFBC26] disabled:opacity-60"
                  >
                    <Mic className="h-4.5 w-4.5" />
                    {isConnecting
                      ? "Connecting to Cortex…"
                      : `Start Live Call (${activeLang.native})`}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Language Picker */}
          <div className="mt-7 border-t border-dashed js-divider pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider js-muted">
                <Globe2 className="h-3.5 w-3.5 text-[#FFB000]" />
                <span>Voice & Recognizer Language (Aurivox-1 Aditya)</span>
              </div>
              <span className="text-[11px] js-muted">
                Selected:{" "}
                <strong className="text-[var(--ink)]">
                  {activeLang.label} ({activeLang.code})
                </strong>
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {VOICE_LANGUAGES.map((opt) => {
                const selected = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    disabled={isLive || isConnecting}
                    onClick={() => setLanguage(opt.code)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      selected
                        ? "border-[#FFB000] bg-[#FFB000] text-[#10122B] shadow-md"
                        : "js-divider bg-white/[0.03] text-[var(--ink)] hover:border-[#5963FF]/60 hover:bg-[#2B2BD6]/20"
                    }`}
                  >
                    {selected ? <Check className="h-3.5 w-3.5" /> : null}
                    <span>{opt.native}</span>
                    <span
                      className={`text-[10px] font-semibold ${
                        selected ? "text-[#10122B]/75" : "js-muted"
                      }`}
                    >
                      {opt.label.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Error Banner */}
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
                    <p className="mt-2 text-[#FFD0DF]/80">
                      Ensure your Python brain is running:{" "}
                      <code className="rounded bg-black/30 px-1.5 py-0.5">
                        brain\.venv\Scripts\python.exe brain\run.py
                      </code>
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

          {/* 3-Tile Telemetry Strip */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border js-divider bg-white/[0.03] px-4 py-3 text-xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10A574]/15 text-[#10A574]">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <p className="js-muted font-semibold">Microphone</p>
                <p className="font-bold capitalize">
                  {muted ? "Muted" : micState}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border js-divider bg-white/[0.03] px-4 py-3 text-xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFB000]/15 text-[#FFB000]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="js-muted font-semibold">WebRTC Link</p>
                <p className="font-bold capitalize">
                  {isLive ? "Connected" : connState}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border js-divider bg-white/[0.03] px-4 py-3 text-xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2B2BD6]/30 text-[#9FA8FF]">
                <Cpu className="h-4 w-4" />
              </div>
              <div>
                <p className="js-muted font-semibold">Brain Engine</p>
                <p className="font-bold">Gemini Flash-Lite · 11 Tools</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Conversation Transcript + RTVI Action Log */}
      <div className="js-panel flex flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b js-divider pb-4">
          <div className="flex items-center gap-1.5 rounded-full bg-white/[0.04] p-1 border js-divider">
            <button
              type="button"
              onClick={() => setRightTab("transcript")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                rightTab === "transcript"
                  ? "bg-[#2B2BD6] text-white"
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
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                rightTab === "actions"
                  ? "bg-[#FFB000] text-[#10122B]"
                  : "js-muted hover:text-white"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              RTVI Log
              <span className="rounded-full bg-black/20 px-1.5 text-[10px]">
                {logs.length}
              </span>
            </button>
          </div>

          {(rightTab === "actions" ? logs.length : transcript.length) > 0 ? (
            <button
              type="button"
              onClick={() =>
                rightTab === "actions" ? setLogs([]) : setTranscript([])
              }
              title="Clear"
              className="rounded-full border js-divider p-1.5 js-muted transition hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        {rightTab === "transcript" ? (
          <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1 max-h-[420px]">
            {transcript.length === 0 ? (
              <div className="flex h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed js-divider bg-[#08091A]/50 p-6 text-center">
                <MessageSquareText className="h-8 w-8 text-[#5963FF]/70" />
                <p className="mt-3 text-sm font-bold">
                  Live voice transcript appears here
                </p>
                <p className="js-muted mt-1.5 max-w-xs text-xs leading-relaxed">
                  Click <strong>Start Live Call</strong> and say:{" "}
                  <em>&ldquo;Mujhe UP Post-Matric Scholarship dikhao&rdquo;</em>{" "}
                  — you&apos;ll see your words, JanSetu Brain&apos;s reply, and
                  every UI command fire live.
                </p>
              </div>
            ) : (
              transcript.map((line) => (
                <div
                  key={line.id}
                  className={`rounded-2xl border p-3.5 text-xs leading-relaxed ${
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
                  <p className={line.final ? "opacity-100" : "opacity-75 italic"}>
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
                  { id: "all", label: "All Events" },
                  { id: "ui", label: "UI Actions" },
                  { id: "session", label: "Session" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLogFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    logFilter === tab.id
                      ? "bg-[#2B2BD6] text-white"
                      : "bg-white/[0.04] js-muted hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1 max-h-[390px]">
              {filteredLogs.length === 0 ? (
                <div className="flex h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed js-divider bg-[#08091A]/50 p-6 text-center">
                  <Terminal className="h-8 w-8 text-[#5963FF]/70" />
                  <p className="mt-3 text-sm font-bold">
                    Waiting for voice commands
                  </p>
                  <p className="js-muted mt-1.5 max-w-xs text-xs leading-relaxed">
                    Commands like{" "}
                    <code className="text-[#FFD266]">filter_schemes</code>,{" "}
                    <code className="text-[#FFA8C5]">point_to_element</code>,
                    and <code className="text-[#7CE5BE]">fill_form_fields</code>{" "}
                    appear here instantly.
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
                      className="rounded-xl border js-divider bg-[#08091A]/70 p-3.5 text-xs"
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
                              className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#C7CEFF]"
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
