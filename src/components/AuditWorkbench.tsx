"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  FileText,
  Loader2,
  Mic,
  Scale,
  Share2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { AuditMatrixPane } from "@/components/AuditMatrixPane";
import { CertificateModal } from "@/components/CertificateModal";
import { ContractPane } from "@/components/ContractPane";
import { CustomDealModal } from "@/components/CustomDealModal";
import { ShareSummaryModal } from "@/components/ShareSummaryModal";
import { TopControls } from "@/components/TopControls";
import { TranscriptPane } from "@/components/TranscriptPane";
import mockAuditReport from "@/mocks/audit-report.json";
import mockCallTranscript from "@/mocks/call-transcript.json";
import mockParsedDocument from "@/mocks/parsed-document.json";
import type {
  AuditClaim,
  AuditReport,
  CallTranscript,
  ParsedDocument,
} from "@/types/audit";

const CLAIM_SYNC_MAP: Record<
  string,
  { trapId: string | null; segmentId: string; page: number }
> = {
  claim_01: { trapId: "trap_area_1", segmentId: "seg_03", page: 1 },
  claim_02: { trapId: "trap_fee_2", segmentId: "seg_05", page: 2 },
  claim_03: { trapId: "trap_cancel_3", segmentId: "seg_07", page: 3 },
  claim_04: { trapId: null, segmentId: "seg_01", page: 1 },
};

const LOADING_STAGES = [
  "Uploading to Private Supabase Storage...",
  "Sarvam Vision v1 → Parsing PDF Agreement & Fee Tables...",
  "Sarvam Saaras v4 → Transcribing Tenglish Call Audio...",
  "Sarvam 105B + Prism → Scoring Spoken Promises & Sealing SHA-256...",
];

interface AuditWorkbenchProps {
  auditId: string;
}

export function AuditWorkbench({ auditId }: AuditWorkbenchProps) {
  const [docData, setDocData] = useState<ParsedDocument | null>(null);
  const [transcript, setTranscript] = useState<CallTranscript | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);

  const [loadingStage, setLoadingStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [activeClaimId, setActiveClaimId] = useState<string | null>(null);
  const [activeTrapId, setActiveTrapId] = useState<string | null>(null);
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<number | null>(null);
  const [certOpen, setCertOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Mobile segmented tab state
  const [mobileTab, setMobileTab] = useState<"contract" | "audit" | "call">(
    "audit"
  );

  // Desktop resizable column widths (%)
  const [colWidths, setColWidths] = useState<[number, number, number]>([
    33.3, 33.4, 33.3,
  ]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  function startResize(dividerIndex: 0 | 1, e: React.MouseEvent) {
    e.preventDefault();
    const startX = e.clientX;
    const startWidths = [...colWidths] as [number, number, number];
    const totalPx = containerRef.current?.offsetWidth ?? 1200;

    function onMove(ev: MouseEvent) {
      const deltaPct = ((ev.clientX - startX) / totalPx) * 100;
      const next = [...startWidths] as [number, number, number];
      const left = Math.max(22, Math.min(50, startWidths[dividerIndex] + deltaPct));
      const diff = left - startWidths[dividerIndex];
      const right = startWidths[dividerIndex + 1] - diff;
      if (right >= 22) {
        next[dividerIndex] = left;
        next[dividerIndex + 1] = right;
        setColWidths(next);
      }
    }

    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  useEffect(() => {
    let cancelled = false;
    if (auditId === "sample") {
      const sampleDoc = mockParsedDocument as ParsedDocument;
      const sampleCall = mockCallTranscript as CallTranscript;
      const sampleReport = mockAuditReport as AuditReport;
      setDocData(sampleDoc);
      setTranscript(sampleCall);
      setReport(sampleReport);
      if (sampleReport.claims.length > 0) {
        const first = sampleReport.claims[0];
        setActiveClaimId(first.id);
        const sync = CLAIM_SYNC_MAP[first.id];
        setActiveTrapId(sync?.trapId ?? null);
        setActiveSegmentId(sync?.segmentId ?? null);
        setActivePage(sync?.page ?? first.page);
      }
      return;
    }

    async function loadPersistedAudit() {
      try {
        const res = await fetch(`/api/audits/${auditId}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          audit?: {
            id: string;
            title: string;
            location: string;
            risk_score: number;
            risk_level: AuditReport["riskVerdict"];
            summary_en: string;
            summary_te: string;
            certificate_hash: string;
            created_at: string;
          };
          claims?: Array<{
            id: string;
            clause_ref: string;
            category: AuditClaim["type"];
            confidence: number;
            title_en: string;
            explanation_en: string;
            explanation_te: string;
            contract_page: number;
          }>;
          segments?: Array<{
            id: string;
            speaker: "broker" | "buyer";
            start_sec: number;
            end_sec: number;
            text_tenglish: string;
            text_en?: string | null;
          }>;
          rawVision?: {
            pages?: ParsedDocument["pages"];
          } | null;
        };

        if (cancelled || !data.audit) return;

        setDocData({
          documentId: data.audit.id,
          fileName: `${data.audit.title}.pdf`,
          projectTitle: data.audit.title,
          location: data.audit.location,
          totalPages: data.rawVision?.pages?.length ?? 1,
          pages: data.rawVision?.pages ?? [],
          extractedTrapClauses: [],
          parsedAt: data.audit.created_at,
        });

        setTranscript({
          callId: data.audit.id,
          audioFileName: "call_recording.wav",
          durationSeconds:
            data.segments?.[data.segments.length - 1]?.end_sec ?? 60,
          detectedLanguages: ["te-IN", "en-IN"],
          segments: (data.segments ?? []).map((s) => ({
            id: s.id,
            speaker: s.speaker,
            speakerLabel: s.speaker === "broker" ? "Broker / Seller" : "Buyer",
            timestamp: `${String(Math.floor(s.start_sec / 60)).padStart(2, "0")}:${String(Math.floor(s.start_sec % 60)).padStart(2, "0")}`,
            startSeconds: s.start_sec,
            endSeconds: s.end_sec,
            text: s.text_tenglish,
            language: "tenglish",
            highlight: Boolean(s.text_en),
            highlightReason: s.text_en ?? undefined,
          })),
          transcribedAt: data.audit.created_at,
        });

        setReport({
          reportId: data.audit.id,
          documentId: data.audit.id,
          callId: data.audit.id,
          overallRiskScore: data.audit.risk_score,
          riskVerdict: data.audit.risk_level,
          summaryEn: data.audit.summary_en,
          summaryTe: data.audit.summary_te,
          certificateHash: data.audit.certificate_hash,
          timestamp: data.audit.created_at,
          claims: (data.claims ?? []).map((c) => ({
            id: c.id,
            claim: c.title_en,
            pdfClause: c.clause_ref,
            page: c.contract_page,
            type: c.category,
            prismConfidence: Number(c.confidence),
            explanationEn: c.explanation_en,
            explanationTe: c.explanation_te,
          })),
        });
      } catch {
        // Handled by user upload
      }
    }

    void loadPersistedAudit();
    return () => {
      cancelled = true;
    };
  }, [auditId]);

  async function handleCustomDealSubmit(docFile: File, audioFile: File) {
    if (loadingStage) return;
    setError(null);

    try {
      setLoadingStage(LOADING_STAGES[0]);
      const uploadForm = new FormData();
      uploadForm.append("file", docFile);
      uploadForm.append("audio", audioFile);
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadForm,
      });
      const uploadData = (await uploadRes.json()) as {
        auditId?: string;
        docStoragePath?: string;
        audioStoragePath?: string;
        error?: string;
      };
      if (!uploadRes.ok || !uploadData.auditId) {
        throw new Error(uploadData.error ?? "Upload failed");
      }

      setLoadingStage(LOADING_STAGES[1]);
      const docForm = new FormData();
      docForm.append("file", docFile);
      docForm.append("auditId", uploadData.auditId);
      const docRes = await fetch("/api/parse-doc", {
        method: "POST",
        body: docForm,
      });
      if (!docRes.ok) {
        const e = (await docRes.json()) as { error?: string };
        throw new Error(e.error ?? "Failed to parse agreement");
      }
      const parsedDoc = (await docRes.json()) as ParsedDocument;

      setLoadingStage(LOADING_STAGES[2]);
      const audioForm = new FormData();
      audioForm.append("audio", audioFile);
      audioForm.append("auditId", uploadData.auditId);
      const callRes = await fetch("/api/transcribe-call", {
        method: "POST",
        body: audioForm,
      });
      if (!callRes.ok) {
        const e = (await callRes.json()) as { error?: string };
        throw new Error(e.error ?? "Failed to transcribe call");
      }
      const parsedCall = (await callRes.json()) as CallTranscript;

      setLoadingStage(LOADING_STAGES[3]);
      const auditRes = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auditId: uploadData.auditId,
          document: parsedDoc,
          transcript: parsedCall,
          docStoragePath: uploadData.docStoragePath,
          audioStoragePath: uploadData.audioStoragePath,
        }),
      });
      if (!auditRes.ok) {
        const e = (await auditRes.json()) as { error?: string };
        throw new Error(e.error ?? "Failed to run Prism audit");
      }
      const auditReport = (await auditRes.json()) as AuditReport;

      setDocData(parsedDoc);
      setTranscript(parsedCall);
      setReport(auditReport);
      if (auditReport.claims.length > 0) {
        handleSelectClaim(auditReport.claims[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Live audit failed");
    } finally {
      setLoadingStage(null);
    }
  }

  function handleSelectClaim(claim: AuditClaim) {
    setActiveClaimId(claim.id);
    const sync = CLAIM_SYNC_MAP[claim.id];
    if (sync) {
      setActiveTrapId(sync.trapId);
      setActiveSegmentId(sync.segmentId);
      setActivePage(sync.page);
    } else {
      setActiveTrapId(null);
      setActiveSegmentId(null);
      setActivePage(claim.page);
    }
  }

  async function handleShare() {
    if (auditId !== "sample") {
      await fetch(`/api/audits/${auditId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: true }),
      }).catch(() => null);
    }
    setShareOpen(true);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex h-[100dvh] flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-1)] text-[var(--accent-seal)]">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="font-display text-xs sm:text-sm font-semibold">
                  ClauseGuard Workbench
                </h1>
                <p className="font-mono text-[10px] text-[var(--text-muted)]">
                  ID: {auditId}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TopControls />

            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[var(--accent-safe)]" />
              ) : (
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
              <span className="hidden sm:inline">
                {copied ? "Copied Link" : "Share"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              disabled={Boolean(loadingStage)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {loadingStage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
              <span>{loadingStage ? "Running..." : "Upload Deal"}</span>
            </button>
          </div>
        </div>

        {loadingStage && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-1.5 text-center font-mono text-xs text-[var(--accent-safe)]">
            {loadingStage}
          </div>
        )}
        {error && (
          <div className="border-t border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] px-4 py-1.5 text-center text-xs text-[var(--accent-trap)]">
            {error}
          </div>
        )}
      </header>

      {/* Desktop Resizable 3-Pane Split (>= 1024px) */}
      <main
        ref={containerRef}
        className="hidden lg:flex flex-1 min-h-0 mx-auto w-full max-w-[1600px] p-4 gap-0"
      >
        <div style={{ width: `${colWidths[0]}%` }} className="h-full min-w-0 pr-1">
          <ContractPane
            document={docData}
            activeTrapId={activeTrapId}
            activePage={activePage}
          />
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={(e) => startResize(0, e)}
          className="w-2 shrink-0 cursor-col-resize flex items-center justify-center group"
        >
          <div className="h-12 w-0.5 rounded-full bg-[var(--border-subtle)] group-hover:bg-[var(--accent-seal)] transition-colors" />
        </div>
        <div style={{ width: `${colWidths[1]}%` }} className="h-full min-w-0 px-1">
          <AuditMatrixPane
            report={report}
            activeClaimId={activeClaimId}
            onSelectClaim={handleSelectClaim}
            onOpenCertificate={() => setCertOpen(true)}
          />
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={(e) => startResize(1, e)}
          className="w-2 shrink-0 cursor-col-resize flex items-center justify-center group"
        >
          <div className="h-12 w-0.5 rounded-full bg-[var(--border-subtle)] group-hover:bg-[var(--accent-seal)] transition-colors" />
        </div>
        <div style={{ width: `${colWidths[2]}%` }} className="h-full min-w-0 pl-1">
          <TranscriptPane
            transcript={transcript}
            activeSegmentId={activeSegmentId}
          />
        </div>
      </main>

      {/* Tablet & Mobile Single/Tab View (< 1024px) */}
      <main className="flex lg:hidden flex-1 min-h-0 flex-col p-3 pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={mobileTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="flex-1 min-h-0"
          >
            {mobileTab === "contract" && (
              <ContractPane
                document={docData}
                activeTrapId={activeTrapId}
                activePage={activePage}
              />
            )}
            {mobileTab === "audit" && (
              <AuditMatrixPane
                report={report}
                activeClaimId={activeClaimId}
                onSelectClaim={handleSelectClaim}
                onOpenCertificate={() => setCertOpen(true)}
              />
            )}
            {mobileTab === "call" && (
              <TranscriptPane
                transcript={transcript}
                activeSegmentId={activeSegmentId}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Segmented Bar with Safe Area */}
        <nav
          aria-label="Workbench panes"
          className="mt-2 grid grid-cols-3 gap-1 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-1)] pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          {(
            [
              { id: "contract", label: "Contract", icon: FileText },
              { id: "audit", label: "Audit", icon: Scale },
              { id: "call", label: "Call", icon: Mic },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--bg-surface-2)] text-[var(--accent-seal)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.5} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </main>

      <CustomDealModal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        onSubmit={(doc, audio) => void handleCustomDealSubmit(doc, audio)}
      />

      {report && docData && (
        <>
          <CertificateModal
            open={certOpen}
            onClose={() => setCertOpen(false)}
            report={report}
            document={docData}
          />
          <ShareSummaryModal
            open={shareOpen}
            onClose={() => setShareOpen(false)}
            report={report}
            document={docData}
            shareUrl={
              typeof window !== "undefined"
                ? window.location.href
                : `https://clauseguard.app/audit/${auditId}`
            }
          />
        </>
      )}
    </div>
  );
}
