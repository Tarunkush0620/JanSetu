import { NextRequest, NextResponse } from "next/server";

/**
 * Optional server-side session starter for a Voqalize self-hosted agent.
 *
 * Per Voqalize MCP docs (build/connect.md):
 *   POST https://signal.voqalize.com/api/v1/sessions.connect
 *   Authorization: Bearer <VOQALIZE_SECRET_KEY (sk_...)>
 *
 * The recommended default for JanSetu is Voqalize's Hosted Agent (`site.js`),
 * which requires no separate Python WebSocket brain or LLM API key.
 * Use this endpoint only when attaching a self-hosted `voqalize-agent-sdk` brain.
 */
export async function POST(req: NextRequest) {
  const secretKey = process.env.VOQALIZE_SECRET_KEY;
  const agentId = process.env.VOQALIZE_AGENT_ID;

  if (!secretKey || !agentId) {
    return NextResponse.json(
      {
        error: {
          code: "not_configured",
          message:
            "Self-hosted Voqalize credentials are not set. Set NEXT_PUBLIC_VOQALIZE_KEY for the recommended Hosted Agent, or set VOQALIZE_SECRET_KEY and VOQALIZE_AGENT_ID for self-hosted mode.",
        },
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const rawConfig = (body.config ?? {}) as {
    tts?: Record<string, unknown>;
    stt?: Record<string, unknown> & { languages?: unknown; language?: unknown };
    record?: boolean;
    [key: string]: unknown;
  };

  // Normalize stt config: Voqalize sessions.connect expects `stt.language` (bare BCP-47 tag), not `stt.languages`.
  const sttIn = rawConfig.stt ?? {};
  const rawLang =
    typeof sttIn.language === "string"
      ? sttIn.language
      : Array.isArray(sttIn.languages) && typeof sttIn.languages[0] === "string"
        ? sttIn.languages[0]
        : "hi";
  const sttLang = rawLang.split("-")[0].toLowerCase() || "hi";

  const ttsIn = rawConfig.tts ?? {};
  const ttsLang =
    typeof ttsIn.language === "string"
      ? ttsIn.language.split("-")[0].toLowerCase() || sttLang
      : sttLang;
  const ttsVoice =
    typeof ttsIn.voice === "string" && ttsIn.voice.trim()
      ? ttsIn.voice.trim()
      : "aurivox-1/aditya";

  const safeConfig = {
    ...rawConfig,
    tts: { ...ttsIn, language: ttsLang, voice: ttsVoice },
    stt: {
      ...(typeof sttIn.patience === "number" ? { patience: sttIn.patience } : {}),
      language: sttLang,
    },
    record: typeof rawConfig.record === "boolean" ? rawConfig.record : false,
  };

  const upstream = await fetch(
    "https://signal.voqalize.com/api/v1/sessions.connect",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        agent_id: agentId,
        config: safeConfig,
        init: body.init ?? { app: "jansetu" },
      }),
    }
  );

  const data = await upstream.text();
  return new NextResponse(data, {
    status: upstream.status,
    headers: { "Content-Type": "application/json" },
  });
}
