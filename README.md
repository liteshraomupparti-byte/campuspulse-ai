<div align="center">

<img src="./public/favicon.svg" alt="CampusPulse AI Logo" width="76" height="76" />

# CampusPulse AI

**Your Campus. One Intelligent Hub.**

An AI-powered campus intelligence workspace crafted with Linear-grade dark obsidian precision—unifying circular PDF/TXT extraction, grounded academic Q&A with page citations, interactive deadline analytics, and campus knowledge into one fast, responsive web application.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://campuspulse-ai-sigma.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-7C3AED?style=flat-square)](./LICENSE)
[![CI](https://github.com/liteshraomupparti-byte/campuspulse-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/liteshraomupparti-byte/campuspulse-ai/actions/workflows/ci.yml)
[![React 19](https://img.shields.io/badge/React-19-111216?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-111216?style=flat-square&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-111216?style=flat-square&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com)
[![Vite 6](https://img.shields.io/badge/Vite-6-111216?style=flat-square&logo=vite&logoColor=A78BFA)](https://vite.dev)

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fliteshraomupparti-byte%2Fcampuspulse-ai&env=GROQ_API_KEY,GOOGLE_AI_API_KEY,OPENROUTER_API_KEY&project-name=campuspulse-ai)

</div>

---

## Highlights

| Module | What It Delivers |
| --- | --- |
| **Pulse Overview & Analytics** | Interactive click-to-redirect workload bar chart + semester progress donut ring (`Pending`, `Completed`, `Exams`, `Events`, `Notices`), AI quick-ask bar, structured campus updates, upcoming schedule, and live activity log. |
| **AI Campus Assistant** | Multi-turn conversational intelligence grounded strictly in indexed notices, deadlines, and knowledge guides—complete with clickable **Source Citations**, page references, Markdown formatting, and zero fabricated facts. |
| **Notice Intelligence** | Drag-and-drop **PDF & TXT circular upload** with server-side PDF text extraction (`unpdf`), live embedded PDF preview, and structured extraction of announcements, key dates, submission deadlines (1-click *Add Deadline*), student actions, and eligibility criteria. |
| **Events & Deadlines** | Interactive calendar with color-coded indicators, deep-linkable URL filters (`?tab=tasks&status=pending`), priority-striped deadline cards, event RSVP controls (`Going` / `Save`), and instant search. |
| **Campus Knowledge** | Searchable academic FAQ, circular, and policy reader with category filters, tag navigation, persisted bookmarks, and one-click citation copy. |
| **Command Palette (`⌘K`)** | Keyboard-first navigation across pages, deadlines, notices, knowledge guides, and direct AI prompts—paired with responsive mobile bottom-dock navigation. |

---

## Architecture

All AI inference and PDF text extraction execute strictly **server-side** (Vite server middleware locally; Vercel Serverless Functions in production). Provider API keys never enter browser bundles or client UI.

```mermaid
flowchart LR
  UI["CampusPulse React + Vite UI"] -->|POST /api/assistant| API["Serverless AI Router"]
  UI -->|POST /api/extract-notice| PDF["unpdf PDF Text Extractor"]
  PDF --> API
  API -->|Primary ~630ms| Groq["Groq (gpt-oss-120b / 20b)"]
  API -->|Failover 1| Google["Google AI Studio (gemini-flash-lite)"]
  API -->|Failover 2| OR["OpenRouter (auto)"]
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Radix UI / shadcn primitives, Framer Motion, Lucide Icons, Sonner Toasts
- **Typography & Design System:** Geist, Plus Jakarta Sans, JetBrains Mono — documented in [DESIGN.md](./DESIGN.md)
- **Serverless AI & Document Parsing:** Vercel Functions (`api/assistant.ts`, `api/extract-notice.ts`), `unpdf` PDF extraction, speed-first multi-provider JSON router (`server/aiService.ts`)
- **Quality & Performance:** Route-level `React.lazy()` code splitting (2–7 kB gzipped per page), multi-device CSS `@media` queries, GitHub Actions CI + bundle secret-leak verification

---

## Project Structure

```text
campuspulse-ai/
├── api/                         # Vercel Serverless Functions
│   ├── assistant.ts             # POST /api/assistant
│   └── extract-notice.ts        # POST /api/extract-notice
├── server/
│   └── aiService.ts             # Multi-provider AI router + PDF parser
├── src/
│   ├── components/
│   │   ├── dashboard/           # Interactive CampusOverviewChart
│   │   ├── layout/              # AppShell, mobile dock, ⌘K CommandPalette
│   │   └── ui/                  # Reusable shadcn/ui primitives & BrandLogo
│   ├── context/                 # CampusContext (persisted tasks, events, prefs)
│   ├── data/                    # Structured starter campus dataset
│   ├── pages/                   # 6 lazy-loaded application views
│   ├── services/                # Client API layer
│   └── types/                   # Strict TypeScript domain interfaces
├── .github/workflows/ci.yml     # Automated TypeScript, Vite & secret-leak CI
├── DESIGN.md                    # Obsidian & violet design system spec
├── vercel.json                  # SPA rewrites, function timeouts & security headers
└── LICENSE                      # MIT License
```

---

## Quick Start (Local Development)

```bash
# 1. Clone the repository
git clone https://github.com/liteshraomupparti-byte/campuspulse-ai.git
cd campuspulse-ai

# 2. Install dependencies
npm install

# 3. Configure server-side AI keys
cp .env.example .env
# Add at least one key in .env: GROQ_API_KEY, GOOGLE_AI_API_KEY, or OPENROUTER_API_KEY

# 4. Run development server (serves UI + live /api/* endpoints)
npm run dev
```

Open **http://localhost:5173** and press **`⌘K` / `Ctrl+K`** to explore the command palette.

---

## Deploying to Vercel

1. Click **Deploy with Vercel** above (or import the repository in the Vercel dashboard).
2. Add your environment variables in **Project Settings → Environment Variables**:
   - `GROQ_API_KEY` *(recommended for fastest responses)*
   - `GOOGLE_AI_API_KEY` *(automatic failover)*
   - `OPENROUTER_API_KEY` *(automatic failover)*
3. Vercel automatically builds `dist/` via Vite and deploys `api/assistant.ts` and `api/extract-notice.ts` as Node serverless functions using [vercel.json](./vercel.json).

---

## Contributing & License

Contributions are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).

Released under the **[MIT License](./LICENSE)**.
