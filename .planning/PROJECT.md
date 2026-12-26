# ClauseGuard

**Goal:** Real-Time Spoken-Promise vs. Signed-Contract Audit Engine for Indian Real Estate Plot Sales.

**Core Value:** Catch verbal Tenglish/Telugu broker lies against dense English Agreement of Sale clauses before the buyer signs or pays token advance.

**Stack:** Next.js 15 (App Router), TypeScript (strict), Tailwind CSS v4, Zod, Vitest, Sarvam AI (Vision, Saaras v3, Sarvam-M, Bulbul v2).

**Operating Modes:**
- `DEMO_MODE=true` (default): 100% local mock JSON pipeline (`src/mocks/`), 0 API credits.
- `DEMO_MODE=false`: Server-side Sarvam AI endpoints using `SARVAM_API_KEY`.
