# AI CV Builder

Build, tailor, and export **ATS-friendly CVs** with AI assistance. All resume data lives in
**structured JSON** — presentation (templates, PDF/DOCX exporters) is fully separated from data.

![Stack](https://img.shields.io/badge/Next.js-16-black) ![shadcn/ui](https://img.shields.io/badge/UI-shadcn%2Fui-blue)

![CV Builder](.github/assets/banner.webp)

| Builder with live A4 preview | ATS score and job tailoring |
| --- | --- |
| ![Editor panels next to a live A4 preview](.github/assets/builder.webp) | ![ATS format checks and keyword match](.github/assets/ats.webp) |

<sub>Screenshots use the built-in sample CV. The person in it is fictional.</sub>

## Features

| Feature | Where |
| --- | --- |
| **Master Career Profile** — one source of career facts; every new CV version starts from it | `/profile` |
| **CV builder with live preview** — editor panels + A4 preview that updates on every keystroke | `/builder/[id]` |
| **Add / edit / reorder / hide sections** — experience, education, skills, projects, certifications, languages + custom sections | Builder → *Sections* tab |
| **3 templates** — Modern (accent band), Classic (serif), Minimal (airy) | Builder → *Design* tab |
| **AI improvements** — rewrite summary & achievement bullets, strictly from your own data | Builder → *Content* tab |
| **Anti-fabrication guardrails** — prompts forbid inventing employers, dates, numbers, tools or achievements; AI may only rephrase/refocus existing facts | `src/lib/ai/prompts.ts` |
| **Job-description tailoring** — paste a JD, get a tailored summary + honest suggestions | Builder → *ATS & Tailoring* tab |
| **ATS score & keyword matching** — skill-dictionary + n-gram keyword extraction, weighted match %, format checks | Builder → *ATS & Tailoring* tab |
| **Multiple CV versions** — one per job posting: create, duplicate, rename, delete | `/` (dashboard) |
| **Export** — text-based (selectable) PDF, DOCX (real Word content), JSON backup | Builder → *Export* |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Production: `npm run build && npm run start`.

### Configuring AI

Click the **⚙ AI settings** icon (dashboard or builder top bar). The app speaks the
**OpenAI-compatible chat-completions protocol**, so you can use:

| Provider | Base URL | Needs key |
| --- | --- | --- |
| OpenAI | `https://api.openai.com/v1` | yes — [platform.openai.com](https://platform.openai.com/account/api-keys) |
| Groq | `https://api.groq.com/openai/v1` | free tier at [console.groq.com](https://console.groq.com) |
| Ollama (local) | `http://localhost:11434/v1` | no — fully offline |
| Custom | any `/chat/completions` endpoint (vLLM, LM Studio, OpenRouter…) | varies |

Keys are stored **only in your browser** (localStorage) and sent directly to the provider.
Use **Test connection** to verify. Without a key, everything else in the app still works.

## Architecture

```
src/
├─ lib/                        # domain layer — no UI
│  ├─ resume/
│  │  ├─ types.ts              # Resume JSON schema (source of truth)
│  │  ├─ defaults.ts           # factories + defensive normalizer for imports
│  │  ├─ store.ts              # zustand store: master profile + versions (persisted)
│  │  ├─ plain-text.ts         # resume → flat text (ATS + AI context)
│  │  └─ sample.ts             # demo data
│  ├─ ats/
│  │  ├─ keywords.ts           # JD keyword extraction (skill dictionary + n-grams)
│  │  └─ score.ts              # weighted match score + format checks
│  ├─ ai/
│  │  ├─ client.ts             # OpenAI-compatible client + JSON response parsing
│  │  ├─ prompts.ts            # templates with strict anti-fabrication rules
│  │  ├─ actions.ts            # improveSummary / improveBullets / tailorToJob
│  │  └─ settings-store.ts     # provider presets (OpenAI/Groq/Ollama/custom)
│  └─ export/
│     ├─ pdf.ts                # pdfmake doc definition per template (real text PDF)
│     ├─ docx.ts               # docx package (real Word headings/bullets)
│     ├─ json.ts               # structured backup / import
│     └─ download.ts           # blob download helpers
├─ components/
│  ├─ templates/               # pure presentation: classic / modern / minimal + registry
│  ├─ builder/                 # editor panels (content, sections, design, ATS), topbar
│  ├─ ai/                      # AI settings dialog
│  └─ ui/                      # shadcn/ui primitives
├─ hooks/                      # useHydrated, useAiRun (AI error/toast handling)
└─ app/                        # routes: / (dashboard), /builder/[id], /profile
```

### Design principles

- **Structured JSON is the single source of truth.** A CV is one `Resume` object
  (`src/lib/resume/types.ts`) — basics + an ordered array of typed sections. Editors mutate
  drafts; templates and both exporters read the same shape. JSON export gives you the exact
  document; JSON import restores it anywhere.
- **Data ↔ presentation separation.** `components/templates/*` are pure functions of the
  resume JSON. The PDF/DOCX exporters re-express the same template identities (accent colour,
  header style, typography) without touching the DOM.
- **Modular domain libs.** ATS scoring, AI actions, and exporters are dependency-free modules
  you can unit-test or reuse (e.g. in a future server route) independently of React.
- **Honest AI.** Every prompt embeds hard rules: never invent employers, titles, dates,
  metrics, technologies, or achievements; only rephrase/refocus content that exists in the
  resume data; tailor by *emphasising* existing facts.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |
