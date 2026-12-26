# ClauseGuard MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a working local-first ClauseGuard Audit Workbench for Indian real estate plot sales with 0 API credits in `DEMO_MODE=true` and clean Sarvam AI adapters for live mode.

**Architecture:** Next.js 15 App Router frontend + 4 typed Route Handlers (`/api/parse-doc`, `/api/transcribe-call`, `/api/audit`, `/api/speak-summary`) backed by `src/types/audit.ts` and `src/mocks/` fixtures. Server-only `SARVAM_API_KEY` stays isolated in `src/lib/sarvam/client.ts`.

**Tech Stack:** Next.js 15, React 19, TypeScript (strict), Tailwind CSS v4, Zod, Lucide React, Vitest.

**Spec:** `docs/PRD.md`

## Global Constraints
- `NEXT_PUBLIC_DEMO_MODE=true` and `DEMO_MODE=true` must spend 0 external API credits.
- `SARVAM_API_KEY` must NEVER be prefixed with `NEXT_PUBLIC_` or imported in client components.
- All shared data structures must conform strictly to `src/types/audit.ts`.

## Review Focus
- Missing `file` or `audio` in `FormData` when `DEMO_MODE=false` must return HTTP `400`, not `500`.
- Missing/placeholder `SARVAM_API_KEY` when `DEMO_MODE=false` must throw a clear server error without leaking the key.
- `/api/audit` must reject malformed `document` or `transcript` payloads with HTTP `400`.
- `/api/speak-summary` in `DEMO_MODE=true` must return valid `SpeakSummaryResponse` so UI can fall back to `window.speechSynthesis`.
- Telugu (`te-IN`) Unicode strings in `AuditReport` must render cleanly without encoding corruption.

---

### Task 1: Install Dependencies & Verify Phase 1 Scaffold
**Files:**
- Check: `package.json`, `tsconfig.json`, `src/types/audit.ts`, `src/mocks/*.json`

- [ ] **Step 1: Install npm dependencies**
  Run: `npm install`
  Expected: `node_modules` installed cleanly.
- [ ] **Step 2: Run strict TypeScript check**
  Run: `npm run typecheck`
  Expected: Exit 0, zero type errors.

### Task 2: API Route Unit Tests (Vitest)
**Files:**
- Create: `src/app/api/__tests__/routes.test.ts`

- [ ] **Step 1: Write failing tests for all 4 API routes in `DEMO_MODE=true`**
  Assert `POST /api/parse-doc` returns `doc_vizag_bhogapuram_200` with 3 trap clauses; `POST /api/transcribe-call` returns 7 segments; `POST /api/audit` returns `overallRiskScore: 84`; `POST /api/speak-summary` returns `mode: "demo"`.
- [ ] **Step 2: Run `npm test` to verify**
  Expected: PASS for all 4 route handlers.

### Task 3: App Shell & Tailwind v4 Setup
**Files:**
- Create: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`

- [ ] **Step 1: Configure Tailwind v4 in `globals.css` and Noto Sans Telugu + Inter fonts in `layout.tsx`**
- [ ] **Step 2: Build `page.tsx` with "Load Vizag/Bhogapuram Sample" one-click demo trigger and `DEMO MODE` status pill**

### Task 4: 3-Pane Audit Workbench Components
**Files:**
- Create: `src/components/ContractPane.tsx`, `src/components/TranscriptPane.tsx`, `src/components/AuditMatrixPane.tsx`, `src/components/VoiceAlertBar.tsx`

- [ ] **Step 1: `ContractPane.tsx`** — renders `ParsedDocument` pages, markdown tables, and red-highlighted `extractedTrapClauses`.
- [ ] **Step 2: `TranscriptPane.tsx`** — renders diarized `CallTranscript` bubbles (`broker` vs `buyer`), timestamps, and amber highlight badges for `highlight: true`.
- [ ] **Step 3: `AuditMatrixPane.tsx`** — renders `overallRiskScore` gauge (`84/100 CRITICAL`), EN/TE summary toggle, `claims[]` cards (`contradiction` / `omission` / `compliant`) with `prismConfidence`, and `certificateHash`.
- [ ] **Step 4: `VoiceAlertBar.tsx`** — calls `/api/speak-summary`; plays `audioBase64` in live mode or triggers browser `speechSynthesis` in demo mode.

### Task 5: Live Sarvam Response Mappers (Phase 3)
**Files:**
- Modify: `src/lib/sarvam/client.ts`

- [ ] **Step 1: Implement Zod schemas and response mappers for Sarvam Vision, Saaras v3, and Sarvam-M outputs**
- [ ] **Step 2: Run `npm run typecheck && npm run build && npm test`**
  Expected: All checks pass.
