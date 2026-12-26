import { getSarvamConfig } from "@/lib/env";
import {
  mapSarvamAsrToCallTranscript,
  mapSarvamDocToParsedDocument,
  mapSarvamLlmToAuditReport,
} from "@/lib/sarvam/mappers";
import type {
  AuditReport,
  CallTranscript,
  ParsedDocument,
  SpeakSummaryResponse,
} from "@/types/audit";

const REQUEST_TIMEOUT_MS = 25_000;

export class SarvamApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly retryable: boolean;

  constructor(
    message: string,
    code: string,
    status: number,
    retryable: boolean
  ) {
    super(message);
    this.name = "SarvamApiError";
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

function classifyHttpError(status: number, service: string): SarvamApiError {
  if (status === 401 || status === 403) {
    return new SarvamApiError(
      `${service} authentication failed (${status}). Check SARVAM_API_KEY.`,
      "SARVAM_AUTH_ERROR",
      status,
      false
    );
  }
  if (status === 402) {
    return new SarvamApiError(
      `${service} credits exhausted (402).`,
      "SARVAM_CREDITS_EXHAUSTED",
      402,
      false
    );
  }
  if (status === 429 || status >= 500) {
    return new SarvamApiError(
      `${service} temporary failure (${status}).`,
      status === 429 ? "SARVAM_RATE_LIMITED" : "SARVAM_UPSTREAM_ERROR",
      status,
      true
    );
  }
  return new SarvamApiError(
    `${service} request failed (${status}).`,
    "SARVAM_BAD_REQUEST",
    status,
    false
  );
}

function wrapFetchError(err: unknown, service: string): never {
  if (err instanceof SarvamApiError) throw err;
  if (err instanceof DOMException && err.name === "TimeoutError") {
    throw new SarvamApiError(
      `${service} timed out after ${REQUEST_TIMEOUT_MS / 1000}s.`,
      "SARVAM_TIMEOUT",
      504,
      true
    );
  }
  const msg = err instanceof Error ? err.message : `${service} failed`;
  throw new SarvamApiError(msg, "SARVAM_ERROR", 502, true);
}

/**
 * Live Sarvam Vision (`sarvam-vision-v1`) parser.
 */
export async function parseDocumentWithSarvam(
  fileBuffer: Buffer,
  fileName: string
): Promise<{ document: ParsedDocument; raw: unknown }> {
  const { apiKey, baseUrl } = getSarvamConfig();

  try {
    const formData = new FormData();
    formData.append(
      "file",
      new Blob([new Uint8Array(fileBuffer)], { type: "application/pdf" }),
      fileName
    );
    formData.append("model", "sarvam-vision-v1");

    const response = await fetch(`${baseUrl}/parse/pdf`, {
      method: "POST",
      headers: { "api-subscription-key": apiKey },
      body: formData,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw classifyHttpError(response.status, "Sarvam Vision");
    }

    const raw: unknown = await response.json();
    const document = mapSarvamDocToParsedDocument(raw, fileName);
    return { document, raw };
  } catch (err) {
    wrapFetchError(err, "Sarvam Vision");
  }
}

/**
 * Live Sarvam Saaras (`saaras:v4` diarized Telugu/Hinglish/English ASR).
 */
export async function transcribeCallWithSarvam(
  audioBuffer: Buffer,
  fileName: string
): Promise<{ transcript: CallTranscript; raw: unknown }> {
  const { apiKey, baseUrl } = getSarvamConfig();

  try {
    const formData = new FormData();
    formData.append(
      "file",
      new Blob([new Uint8Array(audioBuffer)], { type: "audio/wav" }),
      fileName
    );
    formData.append("model", "saaras:v4");
    formData.append("with_diarization", "true");
    formData.append("mode", "codemix");

    const response = await fetch(`${baseUrl}/speech-to-text`, {
      method: "POST",
      headers: { "api-subscription-key": apiKey },
      body: formData,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw classifyHttpError(response.status, "Sarvam Saaras");
    }

    const raw: unknown = await response.json();
    const transcript = mapSarvamAsrToCallTranscript(raw, fileName);
    return { transcript, raw };
  } catch (err) {
    wrapFetchError(err, "Sarvam Saaras");
  }
}

/**
 * Live Sarvam 105B + Sarvam Prism (`/v2/systemone`) calibrated audit.
 */
export async function auditClaimsWithSarvam(
  document: ParsedDocument,
  transcript: CallTranscript
): Promise<{ report: AuditReport; raw: unknown }> {
  const { apiKey, baseUrl } = getSarvamConfig();

  try {
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        model: "sarvam-105b",
        temperature: 0.1,
        max_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "You are ClauseGuard Prism, an Indian real estate contract auditor. Compare spoken Tenglish/Telugu promises against signed Agreement of Sale clauses and return strict JSON with overallRiskScore, summaryEn, summaryTe, and claims[].",
          },
          {
            role: "user",
            content: JSON.stringify({ document, transcript }),
          },
        ],
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw classifyHttpError(response.status, "Sarvam 105B");
    }

    const completion = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = completion.choices?.[0]?.message?.content ?? "";
    if (!content) {
      throw new SarvamApiError(
        "Sarvam 105B returned empty completion content.",
        "SARVAM_EMPTY_RESPONSE",
        502,
        true
      );
    }

    const report = mapSarvamLlmToAuditReport(
      content,
      document.documentId,
      transcript.callId
    );

    let prismRaw: unknown = null;
    const prismRes = await fetch(`${baseUrl}/v2/systemone`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        model: "sarvam-prism",
        claims: report.claims.map((c) => ({
          id: c.id,
          premise: c.pdfClause,
          hypothesis: c.claim,
        })),
      }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);

    if (prismRes?.ok) {
      prismRaw = await prismRes.json();
      const prismData = prismRaw as {
        scores?: Array<{ id: string; confidence: number }>;
      };
      if (Array.isArray(prismData.scores)) {
        const scoreMap = new Map(
          prismData.scores.map((s) => [s.id, s.confidence])
        );
        report.claims = report.claims.map((c) => ({
          ...c,
          prismConfidence: scoreMap.get(c.id) ?? c.prismConfidence,
        }));
      }
    }

    return { report, raw: { completion, prism: prismRaw } };
  } catch (err) {
    wrapFetchError(err, "Sarvam Audit");
  }
}

/**
 * Live Sarvam Bulbul TTS (`bulbul:v4-flash` with `bulbul:v3` fallback).
 */
export async function speakSummaryWithSarvam(
  reportId: string,
  text: string,
  language: "te-IN" | "en-IN"
): Promise<SpeakSummaryResponse> {
  const { apiKey, baseUrl } = getSarvamConfig();

  async function callBulbul(model: "bulbul:v4-flash" | "bulbul:v3") {
    return fetch(`${baseUrl}/text-to-speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        text,
        language_code: language,
        speaker: model === "bulbul:v4-flash" ? "shubh_enhi_ads" : "shubh",
        pace: 1.0,
        enable_preprocessing: true,
        model,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  }

  try {
    let fallbackUsed = false;
    let response = await callBulbul("bulbul:v4-flash");
    if (!response.ok && response.status >= 400 && response.status !== 401 && response.status !== 402) {
      fallbackUsed = true;
      response = await callBulbul("bulbul:v3");
    }

    if (!response.ok) {
      throw classifyHttpError(response.status, "Sarvam Bulbul TTS");
    }

    const data = (await response.json()) as { audios?: string[] };
    const audioBase64 = data.audios?.[0] ?? "";
    if (!audioBase64) {
      throw new SarvamApiError(
        "Sarvam Bulbul returned empty audio.",
        "SARVAM_EMPTY_AUDIO",
        502,
        true
      );
    }

    return {
      reportId,
      language,
      audioBase64,
      mimeType: "audio/wav",
      durationSeconds: 0,
      mode: "live",
      fallbackUsed,
    };
  } catch (err) {
    wrapFetchError(err, "Sarvam Bulbul TTS");
  }
}
