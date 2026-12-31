"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { PipecatClient, RTVIEvent } from "@pipecat-ai/client-js";
import {
  createVoqalizeTransport,
  VoqalizeMediaManager,
} from "@voqalize/client-transport";
import { Mic, MicOff, PhoneOff, Radio, Volume2 } from "lucide-react";
import { loadApplications } from "@/lib/storage";

export interface ActionLogEntry {
  id: number;
  time: string;
  command: string;
  payload: Record<string, unknown>;
}

export interface TranscriptLine {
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

const withRealHeaders = (p: ConnectParams) => ({
  ...p,
  webrtc_request_params: {
    ...p.webrtc_request_params,
    headers: new Headers(p.webrtc_request_params.headers),
  },
});

export interface VoiceSessionContextValue {
  language: string;
  setLanguage: (lang: string) => void;
  status: "idle" | "connecting" | "connected" | "error";
  errorMsg: string | null;
  micState: string;
  connState: string;
  muted: boolean;
  sessionId: string | null;
  elapsedSec: number;
  botReady: boolean;
  speakingState: "idle" | "user" | "bot";
  logs: ActionLogEntry[];
  clearLogs: () => void;
  transcript: TranscriptLine[];
  clearTranscript: () => void;
  startCall: () => Promise<void>;
  endCall: () => Promise<void>;
  toggleMute: () => void;
}

const VoiceSessionContext = createContext<VoiceSessionContextValue | null>(
  null
);

function formatClock(totalSec: number) {
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function VoiceSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const clientRef = useRef<PipecatClient | null>(null);
  const mediaRef = useRef<VoqalizeMediaManager | null>(null);

  const [language, setLanguage] = useState("hi");
  const [status, setStatus] = useState<
    "idle" | "connecting" | "connected" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micState, setMicState] = useState("ready");
  const [connState, setConnState] = useState("idle");
  const [muted, setMuted] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [botReady, setBotReady] = useState(false);
  const [speakingState, setSpeakingState] = useState<"idle" | "user" | "bot">(
    "idle"
  );
  const [logs, setLogs] = useState<ActionLogEntry[]>([]);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);

  const pushLog = useCallback((command: string, payload: unknown) => {
    const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
    const obj =
      payload && typeof payload === "object"
        ? (payload as Record<string, unknown>)
        : {};
    setLogs((prev) => [
      { id: Date.now() + Math.random(), time, command, payload: obj },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const pushTranscript = useCallback(
    (speaker: "user" | "bot", text: string, final: boolean) => {
      const clean = text.trim();
      if (!clean) return;
      const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
      setTranscript((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.speaker === speaker && !last.final) {
          return [...prev.slice(0, -1), { ...last, text: clean, final, time }];
        }
        return [
          ...prev.slice(-39),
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

  // Elapsed call timer
  useEffect(() => {
    if (status !== "connected") {
      setElapsedSec(0);
      return;
    }
    const id = window.setInterval(() => setElapsedSec((p) => p + 1), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  // Keep brain informed of every route change while the call stays LIVE
  useEffect(() => {
    if (status === "connected" && clientRef.current) {
      syncContextToBrain(clientRef.current, pathname);
    }
  }, [pathname, status, syncContextToBrain]);

  const startCall = useCallback(async () => {
    setErrorMsg(null);
    setBotReady(false);
    setSpeakingState("idle");
    setTranscript([]);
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

      // Dispatch EVERY RTVI ui-command globally into JanSetuProvider!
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

      client.on(RTVIEvent.UserStartedSpeaking, () => setSpeakingState("user"));
      client.on(RTVIEvent.UserStoppedSpeaking, () =>
        setSpeakingState((s) => (s === "user" ? "idle" : s))
      );
      client.on(RTVIEvent.BotStartedSpeaking, () => setSpeakingState("bot"));
      client.on(RTVIEvent.BotStoppedSpeaking, () =>
        setSpeakingState((s) => (s === "bot" ? "idle" : s))
      );

      client.on(RTVIEvent.UserTranscript, (data: unknown) => {
        const d = data as { text?: string; final?: boolean };
        if (d?.text) pushTranscript("user", d.text, Boolean(d.final));
      });

      client.on(RTVIEvent.BotOutput, (data: unknown) => {
        const d = data as { text?: string };
        if (d?.text) pushTranscript("bot", d.text, true);
      });

      client.on(RTVIEvent.Disconnected, () => {
        setStatus("idle");
        setBotReady(false);
        setSpeakingState("idle");
        setSessionId(null);
        clientRef.current = null;
      });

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
  }, [language, pushLog, pushTranscript, syncContextToBrain]);

  const endCall = useCallback(async () => {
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
  }, [pushLog]);

  const toggleMute = useCallback(() => {
    const client = clientRef.current;
    if (!client) return;
    const next = !muted;
    client.enableMic(!next);
    setMuted(next);
  }, [muted]);

  const clearLogs = useCallback(() => setLogs([]), []);
  const clearTranscript = useCallback(() => setTranscript([]), []);

  const value = useMemo<VoiceSessionContextValue>(
    () => ({
      language,
      setLanguage,
      status,
      errorMsg,
      micState,
      connState,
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
    }),
    [
      language,
      status,
      errorMsg,
      micState,
      connState,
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
    ]
  );

  const showFloatingDock =
    pathname !== "/voice" && (status === "connected" || status === "connecting");

  return (
    <VoiceSessionContext.Provider value={value}>
      {children}
      {/* Persistent Floating Call Dock — stays LIVE across /schemes, /apply, /status! */}
      {showFloatingDock ? (
        <div
          role="region"
          aria-label="Live JanSetu Brain call"
          className="fixed bottom-4 left-4 z-[70] flex items-center gap-2.5 rounded-full border border-[#FFB000]/50 bg-[#0D0E22]/95 px-3.5 py-2 text-white shadow-[0_18px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#10A574]/20 text-[#7CE5BE]">
            {status === "connecting" ? (
              <Radio className="h-4 w-4 animate-pulse text-[#FFB000]" />
            ) : speakingState === "bot" ? (
              <Volume2 className="h-4 w-4 animate-pulse text-[#7CE5BE]" />
            ) : (
              <Mic className="h-4 w-4 animate-pulse text-[#7CE5BE]" />
            )}
          </span>
          <Link
            href="/voice"
            className="flex flex-col pr-1 leading-tight hover:opacity-85"
          >
            <span className="text-xs font-extrabold text-white">
              {status === "connecting"
                ? "Connecting Brain…"
                : muted
                  ? "Mic Muted"
                  : speakingState === "bot"
                    ? "Brain Speaking…"
                    : speakingState === "user"
                      ? "Listening…"
                      : "JanSetu Brain LIVE"}
            </span>
            <span className="font-mono text-[10px] text-[#FFD266]">
              {formatClock(elapsedSec)} · View Log
            </span>
          </Link>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute microphone" : "Mute microphone"}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          >
            {muted ? (
              <MicOff className="h-3.5 w-3.5 text-[#E0346C]" />
            ) : (
              <Mic className="h-3.5 w-3.5 text-[#7CE5BE]" />
            )}
          </button>
          <button
            type="button"
            onClick={endCall}
            aria-label="End live voice call"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E0346C] text-white transition hover:bg-[#B0205A]"
          >
            <PhoneOff className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </VoiceSessionContext.Provider>
  );
}

export function useVoiceSession(): VoiceSessionContextValue {
  const ctx = useContext(VoiceSessionContext);
  if (!ctx) {
    throw new Error("useVoiceSession must be used inside VoiceSessionProvider");
  }
  return ctx;
}
