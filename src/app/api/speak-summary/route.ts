import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SarvamApiError, speakSummaryWithSarvam } from "@/lib/sarvam/client";

const SpeakRequestSchema = z.object({
  reportId: z.string().min(1),
  language: z.enum(["te-IN", "en-IN"]),
  text: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const parsed = SpeakRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid speak-summary payload",
          code: "BAD_REQUEST",
          retryable: false,
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    // Cap TTS input to ~2 concise sentences (<= 400 chars) for credit safety
    const safeText = parsed.data.text.trim().slice(0, 400);

    const result = await speakSummaryWithSarvam(
      parsed.data.reportId,
      safeText,
      parsed.data.language
    );

    return NextResponse.json(result, {
      status: 200,
      headers: { "X-ClauseGuard-Mode": "live" },
    });
  } catch (error) {
    if (error instanceof SarvamApiError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          retryable: error.retryable,
        },
        { status: error.status }
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to synthesize summary";
    return NextResponse.json(
      { error: message, code: "TTS_ERROR", retryable: true },
      { status: 500 }
    );
  }
}
