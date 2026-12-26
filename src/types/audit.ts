export type ClaimType = "contradiction" | "omission" | "compliant";

export interface DocumentTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface TrapClause {
  id: string;
  page: number;
  clauseNumber: string;
  title: string;
  rawText: string;
  severity: "high" | "medium" | "low";
  category: "area_mismatch" | "hidden_fee" | "cancellation_penalty" | "approval" | "other";
}

export interface DocumentPage {
  pageNumber: number;
  markdown: string;
  tables: DocumentTable[];
}

export interface ParsedDocument {
  documentId: string;
  fileName: string;
  projectTitle: string;
  location: string;
  totalPages: number;
  pages: DocumentPage[];
  extractedTrapClauses: TrapClause[];
  parsedAt: string;
  fallbackUsed?: boolean;
}

export type SpeakerRole = "broker" | "buyer";

export interface TranscriptSegment {
  id: string;
  speaker: SpeakerRole;
  speakerLabel: string;
  timestamp: string;
  startSeconds: number;
  endSeconds: number;
  text: string;
  language: "te-IN" | "en-IN" | "tenglish";
  highlight: boolean;
  highlightReason?: string;
}

export interface CallTranscript {
  callId: string;
  audioFileName: string;
  durationSeconds: number;
  detectedLanguages: string[];
  segments: TranscriptSegment[];
  transcribedAt: string;
  fallbackUsed?: boolean;
}

export interface AuditClaim {
  id: string;
  claim: string;
  pdfClause: string;
  page: number;
  type: ClaimType;
  prismConfidence: number;
  explanationEn: string;
  explanationTe: string;
}

export interface AuditReport {
  reportId: string;
  documentId: string;
  callId: string;
  overallRiskScore: number;
  riskVerdict: "CRITICAL" | "HIGH" | "MODERATE" | "LOW";
  summaryEn: string;
  summaryTe: string;
  claims: AuditClaim[];
  certificateHash: string;
  timestamp: string;
  fallbackUsed?: boolean;
}

export interface AuditListItem {
  id: string;
  title: string;
  location: string;
  mode: "demo" | "live";
  status: "processing" | "completed" | "failed";
  riskScore: number;
  riskVerdict: "CRITICAL" | "HIGH" | "MODERATE" | "LOW";
  grossArea: string;
  netArea: string;
  hiddenFeesInr: number;
  certificateHash: string;
  createdAt: string;
}

export interface SpeakSummaryRequest {
  reportId: string;
  language: "te-IN" | "en-IN";
  text: string;
}

export interface SpeakSummaryResponse {
  reportId: string;
  language: "te-IN" | "en-IN";
  audioBase64: string;
  mimeType: string;
  durationSeconds: number;
  mode: "demo" | "live";
  fallbackUsed?: boolean;
}
