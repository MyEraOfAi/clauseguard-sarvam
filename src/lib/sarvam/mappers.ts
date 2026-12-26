import { createHash } from "crypto";
import { z } from "zod";
import type {
  AuditClaim,
  AuditReport,
  CallTranscript,
  ParsedDocument,
  TranscriptSegment,
} from "@/types/audit";

const RawSarvamTableSchema = z.object({
  title: z.string().default("Extracted Table"),
  headers: z.array(z.string()).default([]),
  rows: z.array(z.array(z.string())).default([]),
});

const RawSarvamDocSchema = z.object({
  document_id: z.string().optional(),
  project_title: z.string().optional(),
  location: z.string().optional(),
  pages: z
    .array(
      z.object({
        page_number: z.number().int().positive().default(1),
        markdown: z.string().default(""),
        tables: z.array(RawSarvamTableSchema).default([]),
      })
    )
    .default([]),
});

const RawSarvamDiarizedSegmentSchema = z.object({
  speaker_id: z.string().default("SPEAKER_00"),
  start_time_seconds: z.number().nonnegative().default(0),
  end_time_seconds: z.number().nonnegative().default(0),
  transcript: z.string().default(""),
  language_code: z.string().optional(),
});

const RawSarvamAsrSchema = z.object({
  request_id: z.string().optional(),
  language_code: z.string().optional(),
  transcript: z.string().default(""),
  diarized_transcript: z
    .object({
      entries: z.array(RawSarvamDiarizedSegmentSchema).default([]),
    })
    .optional(),
});

const AuditClaimSchema = z.object({
  id: z.string().min(1),
  claim: z.string().min(1),
  pdfClause: z.string().min(1),
  page: z.number().int().positive(),
  type: z.enum(["contradiction", "omission", "compliant"]),
  prismConfidence: z.number().min(0).max(1),
  explanationEn: z.string().min(1),
  explanationTe: z.string().min(1),
});

const RawAuditJsonSchema = z.object({
  overallRiskScore: z.number().min(0).max(100),
  summaryEn: z.string().min(1),
  summaryTe: z.string().min(1),
  claims: z.array(AuditClaimSchema),
});

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function mapSarvamDocToParsedDocument(
  raw: unknown,
  fileName: string
): ParsedDocument {
  const parsed = RawSarvamDocSchema.parse(raw);
  const pages = parsed.pages.map((p) => ({
    pageNumber: p.page_number,
    markdown: p.markdown,
    tables: p.tables,
  }));

  return {
    documentId: parsed.document_id ?? `doc_${Date.now()}`,
    fileName,
    projectTitle: parsed.project_title ?? fileName.replace(/\.[^.]+$/, ""),
    location: parsed.location ?? "India (Uploaded Agreement)",
    totalPages: pages.length || 1,
    pages,
    extractedTrapClauses: [],
    parsedAt: new Date().toISOString(),
  };
}

export function mapSarvamAsrToCallTranscript(
  raw: unknown,
  audioFileName: string
): CallTranscript {
  const parsed = RawSarvamAsrSchema.parse(raw);
  const entries = parsed.diarized_transcript?.entries ?? [];

  const segments: TranscriptSegment[] =
    entries.length > 0
      ? entries.map((e, idx) => {
          const isBroker =
            e.speaker_id.endsWith("0") ||
            e.speaker_id.toLowerCase().includes("broker");
          return {
            id: `seg_${String(idx + 1).padStart(2, "0")}`,
            speaker: isBroker ? "broker" : "buyer",
            speakerLabel: isBroker ? "Broker / Seller" : "Buyer",
            timestamp: formatSeconds(e.start_time_seconds),
            startSeconds: Math.floor(e.start_time_seconds),
            endSeconds: Math.ceil(e.end_time_seconds),
            text: e.transcript,
            language: "tenglish",
            highlight: isBroker && e.transcript.length > 20,
          };
        })
      : [
          {
            id: "seg_01",
            speaker: "broker",
            speakerLabel: "Broker / Seller",
            timestamp: "00:00",
            startSeconds: 0,
            endSeconds: 30,
            text: parsed.transcript,
            language: "tenglish",
            highlight: true,
          },
        ];

  const lastEnd = segments[segments.length - 1]?.endSeconds ?? 30;

  return {
    callId: parsed.request_id ?? `call_${Date.now()}`,
    audioFileName,
    durationSeconds: Math.max(lastEnd, 1),
    detectedLanguages: [parsed.language_code ?? "te-IN", "en-IN"],
    segments,
    transcribedAt: new Date().toISOString(),
  };
}

export function mapSarvamLlmToAuditReport(
  rawContent: string,
  documentId: string,
  callId: string
): AuditReport {
  const cleaned = rawContent
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const json = JSON.parse(cleaned) as unknown;
  const validated = RawAuditJsonSchema.parse(json);

  const score = Math.round(validated.overallRiskScore);
  const riskVerdict: AuditReport["riskVerdict"] =
    score >= 75
      ? "CRITICAL"
      : score >= 50
        ? "HIGH"
        : score >= 25
          ? "MODERATE"
          : "LOW";

  const timestamp = new Date().toISOString();
  const certificateHash =
    "0x" +
    createHash("sha256")
      .update(`${documentId}:${callId}:${score}:${timestamp}`)
      .digest("hex");

  const claims: AuditClaim[] = validated.claims.map((c) => ({
    ...c,
    prismConfidence: Number(c.prismConfidence.toFixed(2)),
  }));

  return {
    reportId: `audit_${Date.now()}`,
    documentId,
    callId,
    overallRiskScore: score,
    riskVerdict,
    summaryEn: validated.summaryEn,
    summaryTe: validated.summaryTe,
    claims,
    certificateHash,
    timestamp,
  };
}
