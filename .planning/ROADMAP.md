# ClauseGuard Roadmap

## Phase 1: Foundation, Contracts & Mock Engine (Done)
- Project setup (`package.json`, `tsconfig.json`, `.env.example`, `next.config.ts`, `postcss.config.mjs`)
- Strict domain contracts (`src/types/audit.ts`)
- Vizag/Bhogapuram 200 sq yd plot mock fixtures (`src/mocks/*.json`)
- 4 API Route Handlers + Sarvam AI adapter stubs (`src/app/api/*`, `src/lib/sarvam/client.ts`)

## Phase 2: Audit Workbench UI & Demo Flow (Done)
- App Router layout & Tailwind v4 theme (`src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`)
- Top bar with `DEMO MODE · 0 Credits` pill, `Audit Custom Deal` modal, and `Run Instant Sample Audit` staged loader
- 3-Pane Split Workbench (`ContractPane`, `AuditMatrixPane`, `TranscriptPane`) with Cross-Pane Sync
- Bilingual (`EN` / `తెలుగు`) Voice Summary player (`/api/speak-summary` + Web Speech API fallback)

## Phase 3: Certificate Export & Live Sarvam Hardening (Done)
- Printable Audit Certificate modal (`CertificateModal.tsx`) with SHA-256 `certificateHash`
- Strict Zod validation & response mappers (`src/lib/sarvam/mappers.ts`) for Sarvam Vision, Saaras v3, Sarvam-M/Prism (`<0.75` confidence → Amber `NEEDS REVIEW`)
- Vitest mapper & schema suite (`src/lib/sarvam/__tests__/mappers.test.ts`) + `README.md`
