# ClauseGuard — Spoken-Promise vs. Signed-Contract Audit Engine

> **Track:** Sarvam AI Year-End Hackathon (Dec 25 – Dec 30, 2026) — **Resolution 03 · Save More Money**  
> **Live Vercel URL:** _[Add Vercel URL after deploy]_  
> **90-Second Demo Video:** _[Add demo video link]_

**ClauseGuard** catches verbal Telugu, Hindi, and Tenglish broker promises that contradict hidden clauses in English Agreements of Sale (e.g., 200 sq yds promised vs. 168 sq yds net area, ₹2,50,000 undisclosed development fees, 15% non-refundable forfeiture penalties) before a buyer signs or pays a token advance.

## 4-Product Sarvam AI Pipeline

```text
[Agreement PDF] ──► sarvam-vision-v1 (/api/parse-doc) ──────┐
                                                              ├──► sarvam-105b + sarvam-prism (/api/audit) ──► Risk Score (0–100) + Bilingual Claims
[Broker Call]   ──► saaras:v4 (/api/transcribe-call) ─────────┘                                                      │
                                                                                                                     ▼
                                                                                                    bulbul:v4-flash (/api/speak-summary)
```

## Key Features
- **3-Pane Audit Workbench (`/audit/sample` & `/audit/[id]`):** Click any flagged claim to sync the exact PDF clause (`ContractPane`) and diarized call quote (`TranscriptPane`).
- **Dual Reading Mode:** Obsidian Dark (`#0A0A0C`) and Notary Ivory (`#FAFAF8`) archival paper mode + `@media print` SHA-256 verification certificate.
- **12 Indian Languages + Mobile PWA:** Full Indic font support (Telugu, Hindi, Marathi, Tamil, Kannada, Malayalam, Bengali, Gujarati, Punjabi, Odia, Urdu RTL) + mobile bottom segmented tab bar.
- **WhatsApp Counter-Messages:** One-click **"Copy for WhatsApp"** negotiation addendums + shareable summary modal.

## Quickstart (`DEMO_MODE=true` — 0 API Credits)

```bash
cp .env.example .env.local
# Set DEMO_MODE=true and NEXT_PUBLIC_DEMO_MODE=true in .env.local
npm install
npm run dev
```

Open `http://localhost:3000/audit/sample` to test the Vizag / Bhogapuram 200 sq yd Corner Plot audit with zero API credits.

## Live Production Setup (`DEMO_MODE=false`)

1. Apply `supabase/migrations/0001_clauseguard.sql` in your Supabase project (`ap-south-1`).
2. Set `SARVAM_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (never prefix server secrets with `NEXT_PUBLIC_`).
3. Run `npm run build && npm run start`.

## Verification

```bash
npm test          # Vitest (mappers, env guards, i18n RTL)
npx tsc --noEmit  # Strict TypeScript check
npm run build     # Next.js 15 production build
```
