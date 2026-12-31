# JanSetu (जनसेतु) — Voice-First Indian Government Scheme & Scholarship Navigator

Built for the **Voqalize "Developers Assemble"** hackathon.

JanSetu helps citizens discover Indian Central & State welfare schemes, understand mandatory documents and jargon (like **NPCI Aadhaar Seeding** and **DBT**) in English, Hindi, Hinglish, or 60+ languages, and fill guided multi-step applications with human-in-the-loop safety confirmation.

---

## Architecture Decision (Verified via Voqalize MCP)

Per the official Voqalize MCP documentation (`how-it-works.md`, `hosted.md`, `build/client.md`, `build/connect.md`), Voqalize supports two architectures:

| Mode | Brain Host | Best For | Setup Needed |
|---|---|---|---|
| **Hosted Agent (`hosted`) — Recommended for JanSetu** | Voqalize Cloud | Public Next.js / Vercel apps with no login or private DB | One script tag (`https://cdn.voqalize.com/sites/site.js` with `data-key="pk_live_..."`) + uploaded knowledge bundle (`start_code_study`) |
| **Self-Hosted Agent (`self_hosted`) — Optional** | Your Python/Go server (`voqalize-agent-sdk==0.18.0`) | Apps behind auth with private DBs or custom backend tools | Separate always-on WebSocket brain + `POST /api/voqalize/session` (`sessions.connect` using `sk_`) + `@pipecat-ai/client-js` & `@voqalize/client-transport@0.5.0` |

JanSetu ships **ready for Hosted Agent out of the box** (works directly on Vercel with zero separate backend server or LLM key), AND includes the full client action bridge (`window.JanSetuActions` + `jansetu:action` DOM event) plus `/api/voqalize/session` for optional self-hosted expansion.

---

## Features & Routes

- **`/` (Home / Portal Hub):** Hero, multilingual callout (English, Hindi, Hinglish, 60+ languages), Quick Voice Command Chips, Category Grid, Popular Schemes, and Plain-Language Civic Jargon Dictionary.
- **`/schemes` (Scheme Explorer):** 14 seeded Central & State schemes with filtering by state, category, education level, social category, annual income bracket, and keyword search.
- **`/schemes/[id]` (Scheme Detail & Document Guide):** Full eligibility, deadlines, step-by-step process, mandatory warning box (`#scheme-warning-box`), and interactive Document Checklist cards with `id` and `data-voqalize-target` attributes for spotlighting and plain Hinglish explanations.
- **`/apply/[id]` (4-Step Application Wizard):** Personal Details → Education/Occupation & Income → Bank & Documents (with simulated upload toggles + NPCI DBT confirmation) → Review & Safety Confirmation Modal. Persists submitted applications with unique `JS-<STATE>-2027-XXXXX` IDs in `localStorage`.
- **`/status` (Application Status Tracker):** Lists submitted applications (plus 1 pre-seeded sample application `JS-UP-2026-10482`) with a 4-stage timeline (`Submitted → Document Verification → Institute Approval → DBT Disbursed`).

---

## Client-Side Action Bridge (`window.JanSetuActions`)

All actions are registered globally in `src/components/JanSetuProvider.tsx` and also listen to `window.dispatchEvent(new CustomEvent("jansetu:action", { detail: { command, payload } }))`:

- `navigate(path)` — route navigation
- `navigate_to_apply(schemeId)` — open the application wizard
- `filter_schemes(partialFilters)` — programmatically filter `/schemes` and return match count
- `point_to_element(elementId, label?)` — smooth-scroll + glowing animated orange spotlight ring + floating arrow badge for 5 seconds
- `fill_form_fields(fieldsObject)` — live-update wizard fields with green highlight flash
- `set_form_step(stepNumber)` — navigate between steps 1–4
- `trigger_submit_review()` — open final safety confirmation modal (never auto-submits)
- `confirm_and_submit()` — save application to `localStorage` and display receipt
- `check_application_status(query?)` — jump to `/status`, read status, and spotlight card

---

## JanSetu Saathi — Agent Persona & Rules

- Speak naturally in English, Hindi, Hinglish, or regional Indian languages, switching seamlessly mid-conversation.
- Keep spoken replies concise, warm, and jargon-free (2–3 short sentences per turn).
- Always act on screen (navigate, filter, spotlight warnings/documents, fill form fields) instead of only reading instructions.
- Before final submission, summarize key details and leave final Submit / consent confirmation to the user.

---

## Local Setup

```bash
npm install
cp .env.local.example .env.local
# Add your NEXT_PUBLIC_VOQALIZE_KEY=pk_live_...
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build & Vercel Deployment

1. Push the repository to GitHub and import it in [Vercel](https://vercel.com).
2. Add environment variable `NEXT_PUBLIC_VOQALIZE_KEY` in **Project Settings → Environment Variables**.
3. Deploy and obtain your `https://<your-app>.vercel.app` URL.
4. Call Voqalize MCP `set_website_url(organization, agent_id, url="https://<your-app>.vercel.app")` so the same live key authorizes your production domain.
