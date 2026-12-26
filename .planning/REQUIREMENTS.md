# ClauseGuard Requirements

- [x] **REQ-01**: `DEMO_MODE=true` / `NEXT_PUBLIC_DEMO_MODE=true` runs full pipeline locally using `src/mocks/` with 0 API calls.
- [x] **REQ-02**: Strict TypeScript interfaces in `src/types/audit.ts` (`ParsedDocument`, `CallTranscript`, `AuditClaim`, `AuditReport`).
- [x] **REQ-03**: 4 Next.js API Route Handlers (`/api/parse-doc`, `/api/transcribe-call`, `/api/audit`, `/api/speak-summary`) with Sarvam adapter stubs & Zod mappers.
- [x] **REQ-04**: Realistic Vizag/Bhogapuram 200 sq yds corner plot mock dataset (168 sq yds net, ₹2,50,000 hidden fee, 15% cancellation penalty, VMRDA/RERA compliant item).
- [x] **REQ-05**: Interactive 3-pane Audit Workbench UI (PDF Clause Viewer, Diarized Tenglish Transcript, Risk & Claim Matrix + Telugu Audio Alert + Custom Deal Upload Modal).
- [x] **REQ-06**: Downloadable / printable Audit Certificate with `certificateHash` verification.
- [x] **REQ-07**: Sarvam mapper & schema unit tests via Vitest (`4/4` passing).
