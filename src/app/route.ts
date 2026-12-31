import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const htmlPath = path.join(process.cwd(), "JanSetu (2).html");
  let html = fs.readFileSync(htmlPath, "utf8");

  const voqalizeKey = process.env.NEXT_PUBLIC_VOQALIZE_KEY;
  if (voqalizeKey && voqalizeKey !== "pk_live_replace_with_your_key") {
    const safeKey = voqalizeKey.replaceAll('"', "&quot;");
    const snippet = `<script async src="https://cdn.voqalize.com/sites/site.js" data-key="${safeKey}"></script>`;
    html = html.replace("</body>", `${snippet}\n</body>`);
  }

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
