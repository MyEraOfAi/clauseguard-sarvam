# ClauseGuard — Product Requirements Document (PRD)

## 1. Problem
Indian open-plot real estate buyers (e.g., Vizag/Bhogapuram, Hyderabad, Amaravati) sign English Agreements of Sale after verbal assurances in Telugu/Tenglish over phone calls. Brokers routinely promise zero road deductions, all-inclusive pricing, and 100% penalty-free refunds—while fine print hides 16% area deductions, ₹2.5L+ development fees, and 15% forfeiture clauses.

## 2. Solution
**ClauseGuard** is a Real-Time Spoken-Promise vs. Signed-Contract Audit Engine (Next.js App Router + TypeScript + Tailwind CSS). It ingests:
1. **Agreement of Sale PDF** → extracts markdown, tables, and trap clauses.
2. **Broker Call Audio** → produces speaker-diarized Tenglish/Telugu/English transcript with promise highlights.
3. **Prism Cross-Check Engine** → maps every spoken promise to its exact PDF clause/page, scores risk (`0–100`), classifies `contradiction | omission | compliant`, and outputs bilingual explanations (`en-IN` + `te-IN`) + tamper-evident `certificateHash`.
4. **Voice Alert Summary** → synthesizes Telugu/English audio warning via Sarvam Bulbul (or Web Speech API fallback in `DEMO_MODE=true`).

## 3. Core Architecture & Demo Mode
- **Zero-Credit Local Dev:** `NEXT_PUBLIC_DEMO_MODE=true` & `DEMO_MODE=true` bypass external APIs and serve realistic Vizag/Bhogapuram JSON fixtures from `src/mocks/`.
- **Server-Side Secrets:** `SARVAM_API_KEY` is strictly server-side (`src/lib/env.ts` + `src/lib/sarvam/client.ts`), never exposed to client bundles.

## 4. API Contracts
- `POST /api/parse-doc` → `ParsedDocument`
- `POST /api/transcribe-call` → `CallTranscript`
- `POST /api/audit` → `AuditReport`
- `POST /api/speak-summary` → `SpeakSummaryResponse`

## 5. Success Metrics (MVP)
- 100% offline/local walkthrough on Vizag/Bhogapuram 200 sq yd corner plot scenario with 0 API credits.
- Strict TypeScript (`tsc --noEmit`) with zero `any` types across shared contracts.
- Sub-200ms mock API responses; clean switch to live Sarvam endpoints via `DEMO_MODE=false`.
