<div align="center">

<img src="./public/favicon.svg" alt="JanSetu Logo" width="88" height="88" />

# JanSetu · जनसेतु

### **Bolo. Scheme mil jayegi.**

*A voice-first Indian Government Scheme & Scholarship Navigator that actually **operates the website for you** — built for the **Voqalize "Developers Assemble"** hackathon.*

<p>
  <a href="https://github.com/Tarunkush0620/JanSetu/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-FFB000?style=for-the-badge" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Voqalize_SDK-0.18.0-2B2BD6?style=for-the-badge" alt="Voqalize SDK" />
  <img src="https://img.shields.io/badge/Schemes-4,693_All--India-10A574?style=for-the-badge" alt="4,693 Schemes" />
</p>

<p>
  <strong>English · हिन्दी · Hinglish · বাংলা · मराठी · ગુજરાતી · தமிழ் · తెలుగు · ಕನ್ನಡ · ਪੰਜਾਬੀ</strong>
</p>

[Features](#-key-features) · [Architecture](#-how-it-works-architecture) · [Voice Tools](#-11-live-voice-tools) · [Quick Start](#-quick-start) · [Deploy](#-deploy-on-vercel) · [License](#-license)

</div>

---

## Why JanSetu?

India has **4,693+ active Central & State government schemes** across all 28 States and 8 Union Territories — yet millions of eligible students, farmers, and families miss out because portals are buried in PDFs, English bureaucracy, and confusing forms (like *NPCI Aadhaar Seeding* or *PFMS DBT*).

**JanSetu turns the entire portal into a conversation.** Just say who you are in Hindi, Hinglish, English, or your regional language — **JanSetu Saathi** filters schemes live on screen, highlights mandatory warnings and documents, fills forms field-by-field as you speak, asks for verbal confirmation before submitting, and tracks your application status.

---

## ✨ Key Features

- **Dual Voqalize Agent Architecture:**
  - **Hosted Agent (`site.js`):** Zero-backend voice assistant embedded right into the site widget with instant Hinglish/English guidance.
  - **Self-Hosted Python Brain (`voqalize-agent-sdk==0.18.0`):** Runs over Voqalize **Cortex Relay** (no ngrok/tunnel required) powered by **`gemini-3.5-flash-lite`** (~1.2s tool-call latency) or OpenAI, executing **11 typed RTVI `ui-command` tools** live on screen.
- **4,693 Real Central & State Schemes:** Server-cached, paginated (`24/page`) database sourced from `myscheme.gov.in` covering **all 28 States, 8 Union Territories, and Central ministries** (`<5 ms` in-memory search latency).
- **Official Government Scheme Logos & Seals:** Includes verified SVG/PNG seals for **Govt. of Uttar Pradesh**, **National Scholarship Portal (NSP)**, **AICTE**, **Ayushman Bharat PM-JAY**, **PM Awas Yojana**, **PM Mudra Yojana**, **PM Vishwakarma**, and the **State Emblem of India**.
- **Voice-First Guided Application Wizard (`/apply/[id]`):** 4-step form with live green-flash field auto-fill, document readiness checklist, mandatory **NPCI/DBT alert spotlight**, and a **Safety Confirmation Modal** (never submits without explicit user confirmation).
- **Live Voice Control Room (`/voice`):** Animated WebRTC orb, **9 verified Indian language pills**, live **You / JanSetu Brain transcript**, color-coded **RTVI Action Log**, and 11-tool capability matrix.
- **Application Status Tracker (`/status`):** Persisted in `localStorage` with a 4-stage timeline (`Submitted → Document Verification → Institute Approval → DBT Disbursed`) plus voice lookup.
- **Mobile-First Civic-Tech UI:** Ultramarine (`#2B2BD6`), marigold (`#FFB000`), and dark-mode-ready design with frosted-glass slide-in mobile navigation, swipeable category chips, smooth custom scrollbars, and `16px` zoom-safe mobile inputs.

---

## 🏗️ How It Works (Architecture)

```mermaid
flowchart LR
  U["Citizen (Browser / Mobile)"] <-->|"WebRTC Audio + RTVI Data Channel"| V["Voqalize Signal & Runtime"]
  V <-->|"Cortex Relay (wss://)"| B["JanSetu Python Brain<br/>(voqalize-agent-sdk 0.18.0)"]
  B -->|"~1.2s Tool Calls"| L["Gemini 3.5 Flash-Lite / OpenAI"]
  B -->|"<5ms In-Memory Query"| I["4,693 Schemes Index<br/>(public/data/schemes.json)"]
  V -->|"RTVI ui-command Events"| U
  U <-->|"REST API + Caching"| N["Next.js 15 App Router<br/>(/api/schemes, /api/voqalize/session)"]
```

---

## 🛠️ 11 Live Voice Tools

Every tool is an `async def` Pydantic-validated command returning in **`<5 ms`** (well inside Voqalize's `20 ms` budget):

| Capability | Tool Name | What It Does On Screen |
|---|---|---|
| **GO** | `navigate` | Switches smoothly across `/`, `/schemes`, `/schemes/[id]`, `/apply/[id]`, `/status`, `/voice` |
| **GO** | `open_scheme_details` | Opens a scheme's full guide and document checklist at `/schemes/[id]` |
| **GO** | `start_application` | Launches the 4-step guided form wizard at `/apply/[id]` |
| **FIND** | `search_schemes` | Filters all **4,693** schemes by state, category, gender, caste, income, age, residence & query (with Hindi→English term normalization) |
| **POINT** | `point_to_element` | Scrolls to a document card, benefit box, or warning alert with a glowing animated spotlight |
| **EXPLAIN** | `explain_jargon` | Clarifies **NPCI Aadhaar Seeding**, **DBT**, **e-KYC**, **Domicile**, **Income**, **Bonafide**, and **PFMS** in plain Hinglish |
| **FILL** | `fill_form_fields` | Live-populates fields across the active wizard with a green flash highlight |
| **STEP** | `set_form_step` | Moves the application wizard between Steps 1–4 |
| **REVIEW** | `trigger_submit_review` | Opens the Safety Confirmation Modal without submitting automatically |
| **SUBMIT** | `confirm_and_submit` | Submits **only after explicit verbal confirmation**, generating a Reference ID (`JS-UP-2027-XXXXX`) |
| **TRACK** | `check_application_status` | Opens `/status`, highlights the matching tracking card, and reads back its current stage |

---

## 🗂️ Routes & Pages

| Route | Purpose |
|---|---|
| `/` | Custom **JanSetu** landing page (`JanSetu (2).html`) with 3D-tilting preview slip, 4-step scroll story, live matcher, flagship cards with official logos, and instant draft form |
| `/schemes` | Full **4,693-scheme Explorer** with server-side filtering, command search bar, segmented pills, active filter chips, and pagination |
| `/schemes/[id]` | Detailed guide with benefits, eligibility, process steps, mandatory NPCI/DBT alert, and spotlightable document checklist |
| `/apply/[id]` | 4-step conversational application wizard with Safety Confirmation Modal and receipt generator |
| `/status` | 4-stage application tracker hydrated from `localStorage` (pre-seeded with a sample application) |
| `/voice` | Live **Self-Hosted Voice Brain Control Room** with WebRTC orb, 9 Indic languages, Live Chat transcript, and RTVI Action Log |

---

## 🚀 Quick Start

### 1. Clone & Install Frontend Dependencies

```bash
git clone https://github.com/Tarunkush0620/JanSetu.git
cd JanSetu
npm install
```

### 2. Configure Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

```env
# Recommended Hosted Agent widget
NEXT_PUBLIC_VOQALIZE_KEY=pk_live_your_key

# Required for the Self-Hosted Voice Brain Control Room (/voice)
VOQALIZE_AGENT_ID=your_self_hosted_agent_uuid
VOQALIZE_SECRET_KEY=sk_live_your_secret_key
```

### 3. Run the Next.js Web App

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** (and **[http://localhost:3000/voice](http://localhost:3000/voice)** for the live Voice Brain studio).

### 4. (Optional) Start the Self-Hosted Python Voice Brain

```bash
cd brain
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Add your GEMINI_API_KEY (or OPENAI_API_KEY), VOQALIZE_CORTEX_URL, and VOQALIZE_AGENT_SECRET
python run.py
```

No ngrok or public webhook URL is required — `run.py` dials straight out to Voqalize **Cortex Relay** (`wss://cortex.prod.voqalize.com/agent`).

---

## Try Saying These Live

- *"Main 2nd year B.Tech student hoon UP se, mujhe scholarship chahiye"*
- *"Gujarat ke B.Tech scholarships dikhao jinki income limit 5 lakh se kam ho"*
- *"UP Post-Matric Scholarship kholo aur mandatory warning box highlight karo"*
- *"NPCI Aadhaar seeding ka matlab simple Hinglish mein samjhao"*
- *"Application form kholo aur mera naam Aarav Sharma, state Uttar Pradesh, district Lucknow bhar do"*
- *"Mera scholarship status kya hai?"*

---

## 📁 Project Structure

```text
JanSetu/
├── JanSetu (2).html                 # Exact custom Home UI served at /
├── public/
│   ├── favicon.svg                  # Official JanSetu logo & favicon
│   ├── data/
│   │   ├── schemes.json             # 4,693 Central & State schemes
│   │   └── schemes-meta.json        # Jurisdictions & category counts
│   └── logos/                       # Official government SVG/PNG seals
├── brain/                           # Self-hosted Voqalize Python voice brain
│   ├── run.py                       # Cortex Relay entrypoint
│   ├── brain.py                     # Gemini/OpenAI brain + 11 voice tools
│   ├── actions.py                   # Typed RTVI ui-command & ui-event models
│   ├── schemes_index.py             # <5ms in-memory search + Hindi normalizer
│   ├── requirements.txt
│   └── .env.example
├── scripts/
│   └── convert-schemes.py           # Dataset converter to schemes.json
├── src/
│   ├── app/                         # Next.js App Router pages & API routes
│   │   ├── route.ts                 # Serves JanSetu (2).html + Voqalize site.js
│   │   ├── schemes/                 # Explorer & /schemes/[id] detail guide
│   │   ├── apply/[id]/              # 4-step conversational wizard
│   │   ├── status/                  # Application tracker
│   │   ├── voice/                   # Live self-hosted WebRTC control room
│   │   └── api/                     # /api/schemes & /api/voqalize/session
│   ├── components/                  # Navbar, Footer, SchemeSeal, VoiceControl
│   ├── lib/                         # In-memory DB, highlight, storage, jargon
│   ├── data/                        # Curated metadata & fallback Hindi tips
│   └── types/                       # Shared TypeScript interfaces
├── .env.local.example
├── LICENSE                          # MIT License
└── package.json
```

---

## ☁️ Deploy on Vercel

1. Push this repo to GitHub and import **`Tarunkush0620/JanSetu`** into [Vercel](https://vercel.com).
2. Add your environment variables in **Project Settings → Environment Variables** (`NEXT_PUBLIC_VOQALIZE_KEY`, and optionally `VOQALIZE_AGENT_ID` + `VOQALIZE_SECRET_KEY`).
3. Deploy — `next.config.ts` already includes `outputFileTracingIncludes` for `JanSetu (2).html` and `public/data/schemes*.json`.
4. Add your production Vercel URL to your Voqalize Hosted Agent’s **allowed origins**.

---

## Data Attribution & Safety Notice

- **Schemes Dataset:** Aggregated from publicly available `myscheme.gov.in` records (`smartduketech/indian-government-schemes-2025`, 4,693 schemes across 28 States, 8 UTs & Central ministries). Always verify final eligibility, deadlines, and documents on official `.gov.in` portals.
- **Official Seals & Emblems:** Government of India State Emblem, Govt. of Uttar Pradesh Seal, NSP, AICTE, Ayushman Bharat PM-JAY, PMAY, PM Mudra, and PM Vishwakarma logos are used solely for civic identification in this educational hackathon prototype and remain the property of their respective authorities.
- **Local Persistence:** Applications submitted in this prototype are stored locally in your browser's `localStorage` and are never transmitted to any government portal.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

<div align="center">
  <br />
  <sub>Built with ❤️ by <a href="https://github.com/Tarunkush0620">Tarun Kushwaha</a> for the <strong>Voqalize "Developers Assemble"</strong> hackathon.</sub>
</div>
