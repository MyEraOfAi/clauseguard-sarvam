# ClauseGuard State

- **Current Phase:** Live Production Cutover & Dual-Theme UI/UX Overhaul Complete.
- **Mode:** `DEMO_MODE=false` / `NEXT_PUBLIC_DEMO_MODE=false` (Real Supabase Auth/RLS/Storage + Live Sarvam AI `sarvam-vision-v1`, `saaras:v4`, `sarvam-105b`, `sarvam-prism`, `bulbul:v4-flash`).
- **Verification:** `npm test` (`10/10`), `npx tsc --noEmit` (`0` errors), `npm run build` (`0` errors).
- **Next Action:** Paste `SARVAM_API_KEY` + Supabase keys into `.env.local`, apply `supabase/migrations/0001_clauseguard.sql`, and run live smoke test.
